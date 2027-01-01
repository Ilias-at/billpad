-- Run once on the live database before publishing v65. schema.sql already contains all of it.
-- The month a document counts for. A date that is missing or written in another way counts for this month.
create or replace function private.doc_month(d jsonb) returns text language sql stable set search_path = '' as $$
  select case when d ->> 'date' ~ '^\d{4}-\d{2}-\d{2}' then left(d ->> 'date', 7) else to_char(now(), 'YYYY-MM') end
$$;
revoke all on function private.doc_month(jsonb) from public, anon, authenticated;
create or replace function private.check_documents() returns trigger
language plpgsql security definer set search_path = '' as $$
declare me uuid := auth.uid(); paid boolean; total int; size bigint; owner_of uuid; cap int; was text[];
begin
  if me is null then return null; end if;
  perform private.start_trial();
  if not exists (select 1 from new_rows where tg_op = 'INSERT' or not deleted or pg_column_size(data) > 2000) then return null; end if;
  paid := private.is_paid();
  if not paid and exists (select 1 from new_rows where not deleted) then raise exception 'the paid period is over' using errcode = 'BP003'; end if;
  if paid and private.is_free() then
    perform pg_advisory_xact_lock(hashtextextended(me::text, 0)); -- two devices at the same moment: one after the other
    select count(*) into total from public.documents d where d.user_id = me;
    if total > 1 then raise exception 'one free document' using errcode = 'BP006'; end if;
    insert into private.free_used (key, uid) values (private.mail_key((select auth.jwt() ->> 'email')), me) on conflict (key) do nothing;
    select f.uid into owner_of from private.free_used f where f.key = private.mail_key((select auth.jwt() ->> 'email'));
    if owner_of <> me then raise exception 'one free document' using errcode = 'BP006'; end if;
    -- one document for one person: once it was sent or downloaded, the name on it stays
    update public.access a set free_to = md5(lower(btrim(n.data ->> 'clientName'))) from new_rows n
      where a.email = lower((select auth.jwt() ->> 'email')) and a.free_to is null and not n.deleted and btrim(n.data ->> 'clientName') <> ''
        and n.data ? 'fto';
    if exists (select 1 from new_rows n join public.access a on a.email = lower((select auth.jwt() ->> 'email'))
        where not n.deleted and a.free_to <> md5(lower(btrim(coalesce(n.data ->> 'clientName', ''))))) then raise exception 'one free document' using errcode = 'BP006'; end if;
    return null;
  end if;
  if paid and not private.is_trial() then
    cap := private.month_cap();
    if cap is null then return null; end if;
    perform pg_advisory_xact_lock(hashtextextended(me::text, 0));
    if tg_op = 'UPDATE' then select array_agg(private.doc_month(o.data) || '|' || lower(btrim(o.data ->> 'clientName'))) into was from old_rows o where not o.deleted and o.data ->> 'type' is distinct from 'po'; end if;
    -- Only a client who is new in that month is refused. Documents already there can always be changed, sent and marked as paid. Purchase orders are for suppliers: not counted.
    if exists (
      select 1 from (select distinct private.doc_month(n.data) as m, lower(btrim(n.data ->> 'clientName')) as c from new_rows n
                     where not n.deleted and n.data ->> 'type' is distinct from 'po' and btrim(n.data ->> 'clientName') <> '') x
      where not exists (select 1 from public.documents d where d.user_id = me and not d.deleted and d.data ->> 'type' is distinct from 'po'
                          and private.doc_month(d.data) is not distinct from x.m and lower(btrim(d.data ->> 'clientName')) = x.c and d.id not in (select n.id from new_rows n))
        and not coalesce(x.m || '|' || x.c = any (was), false)
        and (select count(distinct lower(btrim(d.data ->> 'clientName'))) from public.documents d where d.user_id = me and not d.deleted and d.data ->> 'type' is distinct from 'po'
               and private.doc_month(d.data) is not distinct from x.m and btrim(d.data ->> 'clientName') <> '') > cap
    ) then raise exception 'too many clients this month' using errcode = 'BP007'; end if;
    return null;
  end if;
  perform pg_advisory_xact_lock(hashtextextended(me::text, 0)); -- two devices at the same moment: one after the other
  select count(*), coalesce(sum(pg_column_size(d.data)), 0) into total, size from public.documents d where d.user_id = me;
  if total > 1000 or size > 10000000 then raise exception 'too many documents' using errcode = 'BP004'; end if;
  return null;
end $$;
create or replace function public.delete_me() returns void
language plpgsql security definer set search_path = '' as $$
declare mail text;
begin
  select u.email into mail from auth.users u where u.id = auth.uid();
  if mail is null then raise exception 'not signed in' using errcode = '42501'; end if;
  insert into private.blocked (key, email, why) select private.mail_key(a.email), a.email, 'stopped' from public.access a where a.email = lower(mail) and not a.active on conflict (key) do nothing;
  perform private.erase(mail);
end $$;
alter table private.visits add column if not exists net text; -- the same one-way mark of the connection alone: nobody can fill the table. Erased after one day.
create index if not exists visits_net on private.visits (net) where net is not null;
create or replace function public.visit(v text, tz text default null, phone boolean default null, ask text default null, src text default null, went integer default null, dev text default null, touched boolean default null, mine boolean default null) returns text
language plpgsql volatile security definer set search_path = '' as $$
declare me text := lower((select auth.jwt() ->> 'email')); label text; z text := case when tz ~ '^[A-Za-z_/+-]{2,40}$' then tz end; ph boolean := phone;
  sr text := case when src ~ '^[a-z0-9-]{1,20}$' then src end; wn integer := case when went between 1 and 3 then went end;
  k text := private.mark(dev); nt text := coalesce(private.mark('net'), 'none'); o text; real boolean := coalesce(touched, false) or ask in ('year', 'quarter', 'month', 'half') or went between 1 and 3;
begin
  if v is null or v !~ '^[a-z0-9]{8,24}$' then return null; end if;
  if me is not null and not exists (select 1 from public.access a where a.email = me and not a.admin) then me := null; end if;
  -- the owner's own browser, or another browser on the device where he opened his area in the last 24 hours
  if mine or me is null and k is not null and exists (select 1 from private.owner_marks w where w.fp = k and w.at > now() - interval '24 hours') then
    delete from private.visits x where x.id = v and x.email is null and x.name is null; return null;
  end if;
  if not exists (select 1 from private.visits x where x.id = v) then
    -- the same device in another browser, or after the browser was emptied: the same person
    if k is not null then select x.id into o from private.visits x where x.fp = k and x.name is null and x.last_at > now() - interval '24 hours' order by x.created_at limit 1; end if;
    if o is not null then v := o;
    else
      -- nobody can fill the table: at most 200 new rows a day from one connection (phone networks share one among many people) and 2000 in all. A person with an account is always written.
      if me is null and ((select count(*) from private.visits x where x.net = nt and x.created_at > now() - interval '1 day') >= 200
        or (select count(*) from private.visits x where x.created_at > now() - interval '1 day') >= 2000) then return null; end if;
      insert into private.visits (id, opened_at, net) values (v, now(), nt) on conflict (id) do nothing;
    end if;
  end if;
  if me is not null then
    select x.id into o from private.visits x where x.email = me and x.id <> v order by x.created_at limit 1;
    if o is not null and exists (select 1 from private.visits x where x.id = v and x.email is null) then
      -- a person with an account on a second device: one person, not two
      delete from private.visits x where x.id = v and x.email is null and x.name is null; v := o;
    elsif o is null and exists (select 1 from private.visits x where x.id = v and x.email <> me) then
      -- two people with accounts on one device
      v := left(md5(gen_random_uuid()::text), 20); insert into private.visits (id, opened_at) values (v, now());
    elsif o is not null then v := o;
    end if;
  end if;
  update private.visits x set opened_at = coalesce(x.opened_at, now()), tz = coalesce(x.tz, z), phone = coalesce(x.phone, ph) where x.id = v and (x.opened_at is null or x.tz is null);
  update private.visits x set src = coalesce(x.src, sr), went = greatest(x.went, wn) where x.id = v and (x.src is null and sr is not null or wn > coalesce(x.went, 0));
  update private.visits x set fp = coalesce(k, x.fp), last_at = now() where x.id = v and (x.last_at is null or x.last_at < now() - interval '5 minutes' or x.fp is distinct from coalesce(k, x.fp));
  if real or me is not null then update private.visits x set real_at = now() where x.id = v and x.real_at is null; end if;
  if ask in ('year', 'quarter', 'month', 'half') then update private.visits x set asked = ask, asked_at = now() where x.id = v and x.email is null and x.asked is distinct from ask; end if;
  if me is not null then
    update private.visits x set email = me, entered_at = now() where x.id = v and x.email is null returning x.name into label;
    if label is not null then update private.steps s set name = label where s.email = me and s.name is null; end if;
  end if;
  return v;
end $$;
-- What went wrong in the app, for the owner: one line for each kind of failure, with how many times. No person, no document, no address.
create table if not exists private.faults (
  key text primary key, place text not null, msg text not null, ver text not null, dev text not null,
  hits int not null default 1, first_at timestamptz not null default now(), last_at timestamptz not null default now()
);
revoke all on private.faults from public, anon, authenticated;
alter table private.faults enable row level security;
create or replace function public.fault(place text, msg text, ver text default '', dev text default '') returns void
language plpgsql volatile security definer set search_path = '' as $$
declare w text := left(regexp_replace(coalesce(place, ''), '[^a-z ]', '', 'g'), 20); d text := left(regexp_replace(coalesce(dev, ''), '[^A-Za-z ]', '', 'g'), 20);
  r text := left(regexp_replace(coalesce(ver, ''), '[^a-z0-9-]', '', 'g'), 20);
  m text := left(trim(regexp_replace(regexp_replace(regexp_replace(coalesce(msg, ''), '[^ -~]+', '*', 'g'), '[^ ]+@[^ ]+', '*', 'g'), '[0-9]{3,}', '*', 'g')), 140); k text;
begin
  if w = '' or m = '' then return; end if;
  k := md5(w || m || r || d);
  update private.faults f set hits = least(f.hits + 1, 1000000), last_at = now() where f.key = k;
  -- nobody can fill the table: at most 300 kinds
  if not found and (select count(*) from private.faults) < 300 then
    insert into private.faults (key, place, msg, ver, dev) values (k, w, m, r, d) on conflict (key) do nothing;
  end if;
end $$;
revoke all on function public.fault(text, text, text, text) from public;
grant execute on function public.fault(text, text, text, text) to anon, authenticated;
create or replace function public.admin_faults() returns table (key text, place text, msg text, ver text, dev text, hits int, first_at timestamptz, last_at timestamptz)
language plpgsql stable security definer set search_path = '' as $$
begin
  if not private.is_admin() then raise exception 'owner only' using errcode = '42501'; end if;
  return query select f.key, f.place, f.msg, f.ver, f.dev, f.hits, f.first_at, f.last_at from private.faults f order by f.last_at desc limit 300;
end $$;
revoke all on function public.admin_faults() from public, anon;
grant execute on function public.admin_faults() to authenticated;
-- repaired: the list starts again from nothing
create or replace function public.admin_faults_clear() returns void
language plpgsql volatile security definer set search_path = '' as $$
begin
  if not private.is_admin() then raise exception 'owner only' using errcode = '42501'; end if;
  delete from private.faults where true;
end $$;
revoke all on function public.admin_faults_clear() from public, anon;
grant execute on function public.admin_faults_clear() to authenticated;
-- The codes the owner sent: which one, and when. Only its one-way form is kept, as in auth.users. Written by the function phone-access, right after the code is made.
create table if not exists private.codes (uid uuid primary key references auth.users (id) on delete cascade, was text not null, at timestamptz not null default now());
alter table private.codes enable row level security;
revoke all on private.codes from public, anon, authenticated;
create or replace function public.code_made(mail text) returns void
language sql volatile security definer set search_path = '' as $$
  insert into private.codes (uid, was) select u.id, u.encrypted_password from auth.users u where lower(u.email) = lower(mail) and u.encrypted_password <> ''
  on conflict (uid) do update set was = excluded.was, at = now()
$$;
revoke all on function public.code_made(text) from public, anon, authenticated;
grant execute on function public.code_made(text) to service_role;
create or replace function private.nightly() returns text
language plpgsql security definer set search_path = '' as $$
declare gone int := 0; mail text;
begin
  insert into private.copies (user_id, kind, id, data) select d.user_id, 'document', d.id, d.data from public.documents d where not d.deleted on conflict do nothing;
  insert into private.copies (user_id, kind, id, data) select s.user_id, 'settings', 'settings', s.data from public.settings s on conflict do nothing;
  delete from private.copies c where c.day < current_date - 7;
  delete from private.visits x where x.email is null and x.created_at < now() - interval '90 days';
  update private.visits x set fp = null where x.fp is not null and x.last_at < now() - interval '30 days';
  update private.visits x set net = null where x.net is not null and x.created_at < now() - interval '1 day';
  delete from private.owner_marks w where w.at < now() - interval '30 days';
  -- a code sent on WhatsApp and never changed by the person stops working after 7 days
  update auth.users u set encrypted_password = '' from private.codes c where c.uid = u.id and c.at < now() - interval '7 days' and u.encrypted_password = c.was;
  delete from private.codes c where c.at < now() - interval '7 days';
  delete from private.faults f where f.last_at < now() - interval '30 days';
  -- only trials: a person who chose a plan, or who paid once, is never deleted
  for mail in select a.email from public.access a where a.trial and not a.admin and a.wants is null and a.expires_at < now() - make_interval(days => private.keep_days()) loop
    perform private.erase(mail); gone := gone + 1;
  end loop;
  -- a free account nobody opened for a year, and that never asked for a plan
  for mail in select a.email from public.access a left join private.steps s on s.email = a.email
      where a.free and not a.admin and a.wants is null and greatest(a.created_at, s.seen_at) < now() - interval '1 year' loop
    perform private.erase(mail); gone := gone + 1;
  end loop;
  return 'deleted accounts: ' || gone;
end $$;
alter table private.ai_log add column if not exists key text; -- the fingerprint of the mailbox: the free try does not come back with a new account
alter table private.ai_log alter column uid drop not null;
alter table private.ai_log drop constraint if exists ai_log_uid_fkey;
alter table private.ai_log add constraint ai_log_uid_fkey foreign key (uid) references auth.users(id) on delete set null;
create or replace function public.ai_take() returns json
language plpgsql volatile security definer set search_path = '' as $$
declare me uuid := (select auth.uid()); cap int; used int; n bigint; mk text := private.mail_key((select auth.jwt() ->> 'email'));
begin
  if me is null or not private.has_access() or not (private.is_paid() or private.is_free()) then return json_build_object('code', 'ai_closed'); end if;
  perform pg_advisory_xact_lock(7302102); -- one after the other
  if (select count(*) from private.ai_log x where x.at > now() - interval '1 day') >= 300 then return json_build_object('code', 'ai_busy'); end if;
  if private.is_free() then
    if exists (select 1 from private.ai_log x where x.uid = me or x.key = mk) then return json_build_object('code', 'ai_free'); end if;
    cap := 1; used := 0;
  else
    cap := case private.month_cap() when 20 then 40 when 60 then 60 else 100 end;
    select count(*) into used from private.ai_log x where x.uid = me and x.at > now() - interval '30 days';
    if used >= cap then return json_build_object('code', 'ai_month'); end if;
    if (select count(*) from private.ai_log x where x.uid = me and x.at > now() - interval '1 day') >= 15 then return json_build_object('code', 'ai_day'); end if;
  end if;
  insert into private.ai_log (uid, key) values (me, mk) returning id into n;
  return json_build_object('id', n, 'left', cap - used - 1);
end $$;
