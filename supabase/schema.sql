-- Billpad cloud: run once in Supabase > SQL Editor.
-- Safe to run again: it does not delete data.

create schema if not exists private;
grant usage on schema private to authenticated;

-- 1) Who has access: a paid period, an old trial, or stopped (active = false). No row = no access. The app can only read its own row.
create table if not exists public.access (
  email      text primary key check (email = lower(trim(email)) and position('@' in email) > 1),
  active     boolean not null default true,
  note       text,
  created_at timestamptz not null default now()
);

-- End of the paid period. Empty date = no end (the owner). After it, the account is read only: everything can be opened and downloaded, nothing can be created or changed.
-- The owner opens and renews from admin.html, after the money arrived.
alter table public.access add column if not exists expires_at timestamptz;
alter table public.access alter column expires_at set default (now() + interval '1 year');

-- What was paid last (month, quarter or year) and when. 'half' (6 months) is not sold any more, kept for old rows.
alter table public.access add column if not exists plan text;
alter table public.access drop constraint if exists access_plan_check;
alter table public.access add constraint access_plan_check check (plan in ('year','quarter','month','half'));
alter table public.access add column if not exists paid_at timestamptz;
-- A person who renews with a shorter plan before the end keeps the features he already paid for until the old end.
alter table public.access add column if not exists keep_plan text;
alter table public.access drop constraint if exists access_keep_check;
alter table public.access add constraint access_keep_check check (keep_plan in ('year','quarter','month','half'));
alter table public.access add column if not exists keep_until timestamptz;

-- Trial: closed for new people since the paid plans opened. People who had it keep it until its end.
-- One person only, by hand: select private.invite('name@example.com', true); the days start when the person first opens the app.
alter table public.access add column if not exists trial boolean not null default false;
alter table public.access add column if not exists wants text;
alter table public.access drop constraint if exists access_wants_check;
alter table public.access add constraint access_wants_check check (wants in ('year','quarter','half','month'));
alter table public.access add column if not exists wants_at timestamptz;
-- The owner's own account in the app: every feature, no limits. Set it by hand, never from the app. The owner's area has its own list: private.admins.
alter table public.access add column if not exists admin boolean not null default false;

-- A new person who did not pay: one quote or invoice in all, without an end date. Paying sets it back to false.
alter table public.access add column if not exists free boolean not null default false;
alter table public.access add column if not exists free_to text; -- free document already sent: fingerprint of the name it went to

-- 2) Invoices, quotes, orders, receipts. One row per document.
create table if not exists public.documents (
  user_id    uuid not null default auth.uid() references auth.users (id) on delete cascade,
  id         text not null check (id ~ '^[A-Za-z0-9_-]{1,64}$'),
  data       jsonb not null default '{}' check (pg_column_size(data) < 200000),
  deleted    boolean not null default false,
  updated_at timestamptz not null default clock_timestamp(),
  primary key (user_id, id)
);
create index if not exists documents_changes on public.documents (user_id, updated_at);

-- 3) Company settings. One row per account.
create table if not exists public.settings (
  user_id    uuid primary key default auth.uid() references auth.users (id) on delete cascade,
  data       jsonb not null default '{}' check (pg_column_size(data) < 2000000),
  updated_at timestamptz not null default clock_timestamp()
);

-- 4) Signatures and stamps, stored once and shared by many documents.
create table if not exists public.images (
  user_id    uuid not null default auth.uid() references auth.users (id) on delete cascade,
  id         text not null check (id ~ '^[a-z0-9]{1,40}$'),
  data       text not null check (length(data) < 1500000 and data ~ '^data:image/(png|jpeg|webp|gif);base64,'),
  primary key (user_id, id)
);

-- The server decides the time, never the device.
create or replace function private.touch() returns trigger
language plpgsql set search_path = '' as $$
begin new.updated_at := clock_timestamp(); return new; end $$;
drop trigger if exists touch on public.documents;
create trigger touch before insert or update on public.documents for each row execute function private.touch();
drop trigger if exists touch on public.settings;
create trigger touch before insert or update on public.settings for each row execute function private.touch();

-- The three numbers of the trial. Change them here only.
create or replace function private.trial_days() returns int language sql immutable set search_path = '' as $$ select 14 $$;
create or replace function private.trial_places() returns int language sql immutable set search_path = '' as $$ select 30 $$;
-- After the end, the documents wait this many days, then the account is deleted.
create or replace function private.keep_days() returns int language sql immutable set search_path = '' as $$ select 30 $$;
-- true = only people in the access table can use the app, the others are on the waiting list. false = the free plan is open to everyone.
create or replace function private.invite_only() returns boolean language sql immutable set search_path = '' as $$ select true $$;

-- true = anyone who proves an email gets the trial at once. false = nobody enters before the owner opened the account (after the payment).
create or replace function private.open_signup() returns boolean language sql immutable set search_path = '' as $$ select false $$;
revoke all on function private.open_signup() from public, anon, authenticated;

-- true = anyone who proves an email enters at once and makes one document. false = nobody enters before the owner opened the account.
create or replace function private.free_try() returns boolean language sql immutable set search_path = '' as $$ select true $$;
-- The free document is given once to a person, also after the account was deleted: only a fingerprint of the email is kept, never the email.
create table if not exists private.free_used (key text primary key, uid uuid not null, at timestamptz not null default now());
alter table private.free_used enable row level security;
revoke all on private.free_used from public, anon, authenticated;
-- one mailbox = one fingerprint: name+1@ is the same mailbox as name@, and Gmail ignores the dots
create or replace function private.mail_key(mail text) returns text language sql immutable set search_path = '' as $$
  select encode(sha256(convert_to(case when d in ('gmail.com', 'googlemail.com') then replace(n, '.', '') || '@gmail.com' else n || '@' || d end || '|billpad', 'UTF8')), 'hex')
  from (select split_part(split_part(lower(trim(mail)), '@', 1), '+', 1) as n, split_part(lower(trim(mail)), '@', 2) as d) x
$$;
revoke all on function private.free_try(), private.mail_key(text) from public, anon, authenticated;

-- ── The owner's area ──
-- Who may open it. Written by hand here, never from a page. It is not the same as access.admin, which only opens every feature of the app for the owner's own account.
create table if not exists private.admins (email text primary key check (email = lower(trim(email)) and position('@' in email) > 1), added_at timestamptz not null default now());
-- Who is not allowed in. The key is the fingerprint of the mailbox, so name+1@ and the dots of Gmail do not help. It stays after the account is deleted.
create table if not exists private.blocked (key text primary key, email text not null, why text check (length(why) <= 200), at timestamptz not null default now());
-- What was done in the owner's area, and every sign-in to it. Payments are read from here.
create table if not exists private.admin_log (
  id bigint generated always as identity primary key, at timestamptz not null default now(), who text not null, act text not null,
  mail text, name text, amount int, info text, sid uuid
);
create unique index if not exists admin_log_sid on private.admin_log (sid) where act = 'sign_in';
alter table private.admins enable row level security;
alter table private.blocked enable row level security;
alter table private.admin_log enable row level security;
revoke all on private.admins, private.blocked, private.admin_log from public, anon, authenticated;

create or replace function private.is_blocked(mail text) returns boolean
language sql stable security definer set search_path = '' as $$ select exists (select 1 from private.blocked b where b.key = private.mail_key(mail)) $$;
-- The owner himself, under any writing of his address: he can be neither blocked, stopped nor deleted.
create or replace function private.is_owner(mail text) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from private.admins a where private.mail_key(a.email) = private.mail_key(mail))
      or exists (select 1 from public.access a where a.admin and private.mail_key(a.email) = private.mail_key(mail))
$$;
revoke all on function private.is_blocked(text), private.is_owner(text) from public, anon, authenticated;

-- open, wait (no invitation), ended (trial over), stopped (closed by you)
create or replace function private.my_state() returns text
language sql stable security definer set search_path = '' as $$
  select case when private.is_blocked(me.email) then 'stopped'
              when a.email is null then case when private.invite_only() then 'wait' else 'open' end
              when not a.active then 'stopped'
              when a.trial and a.expires_at <= now() then 'ended'
              else 'open' end
  from (select lower((select auth.jwt() ->> 'email')) as email) me left join public.access a on a.email = me.email
$$;
create or replace function private.has_access() returns boolean
language sql stable security definer set search_path = '' as $$ select coalesce(private.my_state() = 'open', false) $$;
revoke all on function private.trial_days(), private.trial_places(), private.keep_days(), private.invite_only(), private.my_state(), private.has_access() from public, anon, authenticated;
grant execute on function private.has_access() to authenticated;

-- A new trial: no end date yet.
create or replace function private.check_trial() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if new.trial and (tg_op = 'INSERT' or not old.trial) then
    new.expires_at := null;
  end if;
  return new;
end $$;
drop trigger if exists check_trial on public.access;
create trigger check_trial before insert or update on public.access for each row execute function private.check_trial();

-- The owner adds a person himself (a phone number, mostly). The places are counted only when the sign-up is closed.
drop function if exists private.invite(text);
create or replace function private.invite(mail text, extra boolean default false) returns text
language plpgsql set search_path = '' as $$
begin
  perform pg_advisory_xact_lock(7311);
  if not extra and not private.open_signup() and (select count(*) from public.access where trial) >= private.trial_places() then
    raise exception 'all % trial places are taken', private.trial_places() using errcode = 'BP010'; end if;
  insert into public.access (email, trial, note) values (lower(trim(mail)), true, 'trial');
  return 'invited: ' || (select count(*) from public.access where trial) || ' of ' || private.trial_places();
end $$;

-- The days start at the first real use, not on the day of the invitation.
create or replace function private.start_trial() returns void
language sql volatile security definer set search_path = '' as $$
  update public.access a set expires_at = now() + make_interval(days => private.trial_days())
  where a.trial and a.active and a.expires_at is null and a.email = lower((select auth.jwt() ->> 'email'))
$$;
revoke all on function private.check_trial(), private.invite(text, boolean), private.start_trial() from public, anon, authenticated;

-- Open sign-up: the first time a proven email opens the app, it gets a trial. The email is read from the account, never from the page.
-- Somebody already in the list (stopped, ended, paid) keeps his own row: nothing changes for him.
create or replace function private.join_trial() returns void
language plpgsql volatile security definer set search_path = '' as $$
begin
  if not private.open_signup() then return; end if;
  insert into public.access (email, trial, note)
    select lower(u.email), true, 'self' from auth.users u
    where u.id = (select auth.uid()) and u.email_confirmed_at is not null and u.email like '%@%' and u.email not like '%@phone.billpad.invalid'
  on conflict (email) do nothing;
end $$;
revoke all on function private.join_trial() from public, anon, authenticated;

-- The first time a proven email opens the app: one free document. Somebody already in the list keeps his own row.
create or replace function private.join_free() returns void
language plpgsql volatile security definer set search_path = '' as $$
begin
  if not private.free_try() or private.is_blocked((select auth.jwt() ->> 'email')) then return; end if;
  insert into public.access (email, free, note, expires_at)
    select lower(u.email), true, 'free', null from auth.users u
    where u.id = (select auth.uid()) and u.email_confirmed_at is not null and u.email like '%@%' and u.email not like '%@phone.billpad.invalid'
      and not exists (select 1 from private.free_used f where f.key = private.mail_key(u.email) and f.uid <> u.id)
  on conflict (email) do nothing;
end $$;
-- No more free days: a person who had 14 of them, or who never came in, gets the one free document instead. Somebody with documents keeps his days.
update public.access a set trial = false, free = true, note = 'free', expires_at = null
  where a.trial and not a.admin and a.wants is null and not exists (select 1 from public.documents d join auth.users u on u.id = d.user_id where lower(u.email) = a.email and not d.deleted);

create or replace function private.is_free() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.access a where a.free and a.email = lower((select auth.jwt() ->> 'email')))
$$;
revoke all on function private.join_free(), private.is_free() from public, anon, authenticated;

-- There is no free plan any more. Kept for pages opened before the change.
create or replace function private.free_clients() returns int language sql immutable set search_path = '' as $$ select 0 $$;
grant execute on function private.free_clients() to authenticated;

create or replace function private.is_paid() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.access a
                 where a.active and (a.expires_at is null or a.expires_at > now()) and a.email = lower((select auth.jwt() ->> 'email')))
$$;
revoke all on function private.is_paid() from public, anon, authenticated;

create or replace function private.is_trial() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.access a where a.trial and a.email = lower((select auth.jwt() ->> 'email')))
$$;
revoke all on function private.is_trial() from public, anon, authenticated;

-- How many different clients a person can write for in one month (the month of the document's date). Null = no limit: 12 months, old trials, the owner. The free try has its own rule.
-- The same numbers as CAP in index.html.
create or replace function private.month_cap() returns int
language sql stable security definer set search_path = '' as $$
  select case when a.admin or a.trial or a.free then null else
    case case when a.keep_until > now() then a.keep_plan else a.plan end when 'month' then 20 when 'quarter' then 60 when 'half' then 60 end end
  from public.access a where a.email = lower((select auth.jwt() ->> 'email'))
$$;
-- How long each plan lasts, and its place from the smallest to the biggest
create or replace function private.plan_time(p text) returns interval
language sql immutable set search_path = '' as $$ select case p when 'year' then interval '1 year' when 'half' then interval '6 months' when 'quarter' then interval '3 months' when 'month' then interval '1 month' end $$;
create or replace function private.plan_rank(p text) returns int
language sql immutable set search_path = '' as $$ select array_position(array['month', 'quarter', 'half', 'year'], p) $$;
revoke all on function private.month_cap(), private.plan_time(text), private.plan_rank(text) from public, anon, authenticated;

-- Applies the limits after every write, whatever the app sends. Deleting a document always works.
-- After the paid period: nothing can be created or changed. Trial: 1000 documents and 10 MB, so that one account cannot fill the database for everybody. Paid: a number of clients each month (month_cap), no limit with 12 months.
-- Free: one document in all. A deleted one still counts, because its row stays.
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
drop trigger if exists free_plan_add on public.documents;
create trigger free_plan_add after insert on public.documents referencing new table as new_rows for each statement execute function private.check_documents();
drop trigger if exists free_plan_edit on public.documents;
create trigger free_plan_edit after update on public.documents referencing old table as old_rows new table as new_rows for each statement execute function private.check_documents();

create or replace function private.check_images() returns trigger
language plpgsql security definer set search_path = '' as $$
declare me uuid := auth.uid(); full_plan boolean;
begin
  if me is null then return null; end if;
  perform pg_advisory_xact_lock(hashtextextended(me::text, 0));
  full_plan := private.is_paid() and not private.is_trial() and not private.is_free();
  if (select count(*) > case when full_plan then 2000 else 100 end or (not full_plan and coalesce(sum(length(i.data)), 0) > 15000000) from public.images i where i.user_id = me) then
    raise exception 'too many images' using errcode = 'BP005'; end if;
  return null;
end $$;
drop trigger if exists image_cap on public.images;
create trigger image_cap after insert on public.images for each statement execute function private.check_images();
revoke all on function private.check_documents(), private.check_images() from public, anon, authenticated;

-- Row Level Security: every account sees its own rows and nothing else.
alter table public.access    enable row level security;
alter table public.documents enable row level security;
alter table public.settings  enable row level security;
alter table public.images    enable row level security;

revoke all on public.access, public.documents, public.settings, public.images from anon, authenticated;
grant select on public.access to authenticated;
grant select, insert, update on public.documents, public.settings to authenticated;
grant select, insert on public.images to authenticated;

drop policy if exists "own access" on public.access;
create policy "own access" on public.access for select to authenticated
  using (email = lower((select auth.jwt() ->> 'email')));

-- Where each accepted person is: link opened, lesson watched, first and last entry. Only the owner reads it, through admin_list.
-- old = accepted before this table existed: nobody knows if the link was opened. name = what the owner writes to recognise the person.
do $$ begin
  if to_regclass('private.steps') is null then
    create table private.steps (
      email text primary key references public.access (email) on update cascade on delete cascade,
      name text check (length(name) <= 60), old boolean not null default false,
      opened_at timestamptz, lesson int not null default 0 check (lesson between 0 and 100), lesson_at timestamptz,
      first_at timestamptz, seen_at timestamptz
    );
    insert into private.steps (email, old) select a.email, true from public.access a;
  end if;
end $$;
alter table private.steps enable row level security;
revoke all on private.steps from public, anon, authenticated;
create or replace function private.new_steps() returns trigger
language plpgsql security definer set search_path = '' as $$
begin insert into private.steps (email) values (new.email) on conflict do nothing; return null; end $$;
revoke all on function private.new_steps() from public, anon, authenticated;
drop trigger if exists new_steps on public.access;
create trigger new_steps after insert on public.access for each row execute function private.new_steps();

-- The lesson page says: this link was opened, this much was watched. The person has no account yet, so anyone may call it:
-- it only moves a number forward for somebody already accepted, and always answers nothing (it never tells who is accepted).
create or replace function public.lesson_seen(who text, pct int) returns void
language plpgsql volatile security definer set search_path = '' as $$
declare m text := lower(trim(who)); p int := least(greatest(coalesce(pct, 0), 0), 100);
begin
  if m is null or length(m) > 254 then return; end if;
  if m ~ '^[1-9][0-9]{7,14}$' then m := m || '@phone.billpad.invalid'; end if;
  update private.steps s set opened_at = coalesce(s.opened_at, now()), lesson = greatest(s.lesson, p),
    lesson_at = case when p = 100 then coalesce(s.lesson_at, now()) else s.lesson_at end
  where s.email = m and (s.opened_at is null or s.lesson < p);
end $$;
revoke all on function public.lesson_seen(text, int) from public;
grant execute on function public.lesson_seen(text, int) to anon, authenticated;

-- What the app asks when it opens. One row for every signed-in account.
drop function if exists public.my_plan();
create function public.my_plan() returns table (stopped boolean, paid boolean, until timestamptz, client_limit int, state text, trial boolean, places int, days int, wants text, admin boolean, keep_days int, plan text, free boolean, used boolean)
language plpgsql volatile security definer set search_path = '' as $$
begin
  -- the owner's own address is not a customer: it gets the page where it works, and nothing is written for it
  if public.admin_door() then return query select false, false, null::timestamptz, 0, '/admin'::text, false, 0, 0, null::text, false, 0, null::text, false, false; return; end if;
  perform private.join_trial();
  perform private.join_free();
  perform private.start_trial();
  update private.steps s set first_at = coalesce(s.first_at, now()), seen_at = now()
    where s.email = lower((select auth.jwt() ->> 'email')) and (s.seen_at is null or s.seen_at < now() - interval '5 minutes');
  return query select private.my_state() = 'stopped', private.is_paid(), a.expires_at, coalesce(private.month_cap(), 0), private.my_state(),
      coalesce(a.trial, false), greatest(private.trial_places(), (select count(*)::int from public.access x where x.trial)), private.trial_days(), a.wants,
      coalesce(a.admin and a.active, false), private.keep_days(), case when a.keep_until > now() then a.keep_plan else a.plan end,
      coalesce(a.free, false), exists (select 1 from public.documents d where d.user_id = (select auth.uid()))
    from (select lower((select auth.jwt() ->> 'email')) as email) me left join public.access a on a.email = me.email;
end $$;
revoke all on function public.my_plan() from public, anon;
grant execute on function public.my_plan() to authenticated;

-- A person with an account says which plan he wants. It gives no access and takes no payment.
create or replace function public.want_plan(plan text) returns void
language sql volatile security definer set search_path = '' as $$
  update public.access a set wants = $1, wants_at = now() where not a.admin and a.email = lower((select auth.jwt() ->> 'email'))
$$;
revoke all on function public.want_plan(text) from public, anon;
grant execute on function public.want_plan(text) to authenticated;

-- Deletes one account with everything in it: documents, settings, images, copies, invitation. The owner cannot be deleted from here.
create or replace function private.erase(mail text) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if private.is_owner(mail) then raise exception 'the owner cannot be deleted' using errcode = '42501'; end if;
  delete from public.access a where a.email = lower(mail);
  delete from auth.users u where lower(u.email) = lower(mail);
end $$;
revoke all on function private.erase(text) from public, anon, authenticated;

create or replace function public.delete_me() returns void
language plpgsql security definer set search_path = '' as $$
declare mail text;
begin
  select u.email into mail from auth.users u where u.id = auth.uid();
  if mail is null then raise exception 'not signed in' using errcode = '42501'; end if;
  insert into private.blocked (key, email, why) select private.mail_key(a.email), a.email, 'stopped' from public.access a where a.email = lower(mail) and not a.active on conflict (key) do nothing;
  perform private.erase(mail);
end $$;
revoke all on function public.delete_me() from public, anon;
grant execute on function public.delete_me() to authenticated;

-- The owner's area. Checked here on every call, all of it together: the address is in private.admins, the password was given, the 6 digits of the phone
-- were given less than 30 days ago, and the session was not signed out. It shows counts and dates, never the content of a document.
create or replace function private.is_admin() returns boolean
language sql stable security definer set search_path = '' as $$
  select coalesce((select auth.jwt() ->> 'aal') = 'aal2', false)
    and exists (select 1 from jsonb_array_elements(coalesce((select auth.jwt() -> 'amr'), '[]'::jsonb)) e
                where e ->> 'method' = 'totp' and (e ->> 'timestamp')::numeric > extract(epoch from now() - interval '30 days'))
    and exists (select 1 from auth.sessions x where x.id::text = (select auth.jwt() ->> 'session_id') and x.user_id = (select auth.uid()))
    and exists (select 1 from private.admins a join auth.users u on lower(u.email) = a.email where u.id = (select auth.uid()) and u.email_confirmed_at is not null)
$$;
revoke all on function private.is_admin() from public, anon, authenticated;

drop function if exists public.admin_list();
create function public.admin_list() returns table (email text, state text, trial boolean, until timestamptz, docs int, last_at timestamptz, wants text,
  name text, old boolean, accepted_at timestamptz, opened_at timestamptz, lesson int, lesson_at timestamptz, entered boolean, seen_at timestamptz, plan text, paid_at timestamptz)
language plpgsql stable security definer set search_path = '' as $$
begin
  if not private.is_admin() then raise exception 'owner only' using errcode = '42501'; end if;
  return query
    select coalesce(a.email, lower(u.email)::text),
      case when a.email is null then case when private.is_blocked(u.email) then 'stopped' when u.email_confirmed_at is null then 'code' else 'wait' end
           when not a.active then 'stopped'
           when a.free then 'free'
           when a.trial and a.expires_at is null then 'invited'
           when a.trial and a.expires_at <= now() then 'ended'
           when a.trial then 'trial' when a.expires_at <= now() then 'late' else 'paid' end,
      coalesce(a.trial, false), a.expires_at,
      (select count(*)::int from public.documents d where d.user_id = u.id and (not d.deleted or a.free)),
      (select max(d.updated_at) from public.documents d where d.user_id = u.id), a.wants,
      s.name, coalesce(s.old, false), a.created_at, s.opened_at, coalesce(s.lesson, 0), s.lesson_at,
      s.first_at is not null or (a.email is not null and u.id is not null and a.expires_at is not null and (a.trial or coalesce(s.old, false))), s.seen_at, a.plan, a.paid_at
    from public.access a full join auth.users u on lower(u.email) = a.email left join private.steps s on s.email = a.email
    where not coalesce(a.admin, false) and not exists (select 1 from private.admins o where o.email = coalesce(a.email, lower(u.email)))
    order by coalesce(a.trial, false) desc, coalesce(a.created_at, u.created_at);
end $$;
revoke all on function public.admin_list() from public, anon;
grant execute on function public.admin_list() to authenticated;

-- The same prices as PRICE in index.html and adm/adm.js. Written in the log with each payment, so an old payment keeps its old price.
create or replace function private.plan_price(p text) returns int language sql immutable set search_path = '' as $$ select case p when 'month' then 99 when 'quarter' then 199 when 'year' then 399 end $$;
create or replace function private.note_admin(act text, mail text default null, label text default null, amount int default null, info text default null) returns void
language sql volatile security definer set search_path = '' as $$
  insert into private.admin_log (who, act, mail, name, amount, info) values (lower((select auth.jwt() ->> 'email')), $1, $2, $3, $4, left($5, 200))
$$;
revoke all on function private.plan_price(text), private.note_admin(text, text, text, int, text) from public, anon, authenticated;

create or replace function public.admin_set(mail text, act text) returns void
language plpgsql security definer set search_path = '' as $$
declare m text := lower(trim(mail)); n int := 1; label text;
begin
  if not private.is_admin() then raise exception 'owner only' using errcode = '42501'; end if;
  if private.is_owner(m) then raise exception 'not on the owner' using errcode = 'BP021'; end if;
  if act not in ('stop', 'remove') and private.is_blocked(m) then raise exception 'blocked: open it first' using errcode = 'BP020'; end if;
  select s.name into label from private.steps s where s.email = m;
  -- somebody who used the free document pays: his account is already there, so it is opened like a renewal
  if act in ('add_month', 'add_quarter', 'add_half', 'add_year') and exists (select 1 from public.access a where a.email = m and a.free) then act := substr(act, 5); end if;
  if act = 'invite' then perform private.invite(m, false);
  elsif act = 'invite_extra' then perform private.invite(m, true);
  elsif act = 'more' then update public.access a set expires_at = greatest(a.expires_at, now()) + interval '7 days' where a.email = m and a.trial and a.expires_at is not null; get diagnostics n = row_count;
  elsif act in ('stop', 'start') then update public.access a set active = (act = 'start') where a.email = m; get diagnostics n = row_count;
  elsif act in ('add_month', 'add_quarter', 'add_half', 'add_year') then -- a new person who paid. Already in the list = error 23505, nothing changes
    insert into public.access (email, trial, note, plan, paid_at, expires_at) values (m, false, 'paid', substr(act, 5), now(), now() + private.plan_time(substr(act, 5)));
  elsif act = 'add_free' then -- one free document, for a person without email
    insert into public.access (email, free, note, expires_at) values (m, true, 'free', null);
  elsif act in ('month', 'quarter', 'half', 'year') then -- somebody already in the list paid: the days left are kept, the new period is added after them
    -- what he has now (a free day has everything) and until when, before the new period is written
    update public.access a set keep_plan = o.p, keep_until = o.u
      from (select x.email, case when x.trial or x.plan is null then 'year' when x.keep_until > now() then x.keep_plan else x.plan end as p,
                   case when not x.trial and x.keep_until > now() then x.keep_until else x.expires_at end as u from public.access x where x.email = m) o where a.email = o.email;
    update public.access a set keep_plan = null, keep_until = null where a.email = m
      and (a.keep_until is null or a.keep_until <= now() or private.plan_rank(act) >= private.plan_rank(a.keep_plan));
    update public.access a set trial = false, free = false, plan = act, paid_at = now(), wants = null, wants_at = null,
      expires_at = greatest(coalesce(a.expires_at, now()), now()) + private.plan_time(act) where a.email = m; get diagnostics n = row_count;
  elsif act = 'remove' then -- cannot be undone: the 6 digits again, given less than 10 minutes ago
    if not exists (select 1 from jsonb_array_elements(coalesce((select auth.jwt() -> 'amr'), '[]'::jsonb)) e
                   where e ->> 'method' = 'totp' and (e ->> 'timestamp')::numeric > extract(epoch from now() - interval '10 minutes')) then raise exception 'the 6 digits first' using errcode = 'BP022'; end if;
    perform private.erase(m);
  else raise exception 'unknown action'; end if;
  if n = 0 then raise exception 'not found'; end if;
  perform private.note_admin(act, m, label, private.plan_price(replace(act, 'add_', '')));
end $$;
revoke all on function public.admin_set(text, text) from public, anon;
grant execute on function public.admin_set(text, text) to authenticated;

-- Blocks a person, with or without an account: every device is signed out, the sign-in is closed, nothing can be written any more. The documents stay.
create or replace function public.admin_block(mail text, why text default null) returns void
language plpgsql volatile security definer set search_path = '' as $$
declare m text := lower(trim(mail)); k text := private.mail_key(mail); r text := nullif(left(trim(regexp_replace(why, '[[:cntrl:]]', ' ', 'g')), 200), '');
begin
  if not private.is_admin() then raise exception 'owner only' using errcode = '42501'; end if;
  if m is null or length(m) > 254 or m !~ '^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]+$' then raise exception 'not an address' using errcode = '22023'; end if;
  if private.is_owner(m) then raise exception 'not on the owner' using errcode = 'BP021'; end if;
  insert into private.blocked (key, email, why) values (k, m, r) on conflict (key) do update set why = coalesce(excluded.why, private.blocked.why);
  update public.access a set active = false where private.mail_key(a.email) = k;
  update auth.users u set banned_until = now() + interval '100 years' where private.mail_key(u.email) = k;
  delete from auth.sessions x using auth.users u where u.id = x.user_id and private.mail_key(u.email) = k;
  perform private.note_admin('block', m, (select s.name from private.steps s where s.email = m), null, r);
end $$;
create or replace function public.admin_unblock(mail text) returns void
language plpgsql volatile security definer set search_path = '' as $$
declare m text := lower(trim(mail)); k text := private.mail_key(mail);
begin
  if not private.is_admin() then raise exception 'owner only' using errcode = '42501'; end if;
  delete from private.blocked b where b.key = k;
  update public.access a set active = true where private.mail_key(a.email) = k;
  update auth.users u set banned_until = null where private.mail_key(u.email) = k;
  perform private.note_admin('unblock', m, (select s.name from private.steps s where s.email = m));
end $$;
drop function if exists public.admin_blocked();
create function public.admin_blocked() returns table (email text, why text, at timestamptz, name text, known boolean)
language plpgsql stable security definer set search_path = '' as $$
begin
  if not private.is_admin() then raise exception 'owner only' using errcode = '42501'; end if;
  return query select b.email, b.why, b.at, s.name, a.email is not null from private.blocked b left join public.access a on a.email = b.email left join private.steps s on s.email = b.email order by b.at desc;
end $$;
-- Asked right after the password, before the phone: is the caller himself on the list? It opens nothing and says nothing about anybody else.
create or replace function public.admin_door() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from private.admins a join auth.users u on lower(u.email) = a.email where u.id = (select auth.uid()) and u.email_confirmed_at is not null)
$$;
-- The first call after the 6 digits: writes the sign-in once for each session, with the device.
create or replace function public.admin_hello(device text default null) returns void
language plpgsql volatile security definer set search_path = '' as $$
begin
  if not private.is_admin() then raise exception 'owner only' using errcode = '42501'; end if;
  insert into private.admin_log (who, act, info, sid) values (lower((select auth.jwt() ->> 'email')), 'sign_in', left(regexp_replace(device, '[[:cntrl:]]', ' ', 'g'), 80), (select auth.jwt() ->> 'session_id')::uuid)
    on conflict (sid) where act = 'sign_in' do nothing;
end $$;
create or replace function public.admin_note(act text) returns void
language plpgsql volatile security definer set search_path = '' as $$
begin
  if not private.is_admin() then raise exception 'owner only' using errcode = '42501'; end if;
  if act not in ('phone_add', 'phone_remove', 'password', 'sign_out', 'sign_out_all') then raise exception 'unknown action'; end if;
  perform private.note_admin(act);
end $$;
drop function if exists public.admin_history();
create function public.admin_history() returns table (id bigint, at timestamptz, who text, act text, mail text, name text, amount int, info text)
language plpgsql stable security definer set search_path = '' as $$
begin
  if not private.is_admin() then raise exception 'owner only' using errcode = '42501'; end if;
  return query select l.id, l.at, l.who, l.act, l.mail, coalesce(s.name, l.name), l.amount, l.info from private.admin_log l left join private.steps s on s.email = l.mail order by l.id desc limit 2000;
end $$;
-- One person: how many documents of each kind, how he signs in and since when. Counts only, never a name, an amount or a line of a document.
create or replace function public.admin_person(mail text) returns json
language plpgsql stable security definer set search_path = '' as $$
declare m text := lower(trim(mail)); u uuid;
begin
  if not private.is_admin() then raise exception 'owner only' using errcode = '42501'; end if;
  select x.id into u from auth.users x where lower(x.email) = m;
  return json_build_object(
    'docs', (select coalesce(json_object_agg(t.k, t.n), '{}'::json) from (select coalesce(d.data ->> 'type', 'other') as k, count(*) as n from public.documents d where d.user_id = u and not d.deleted group by 1) t),
    'made', (select x.created_at from auth.users x where x.id = u), 'last_in', (select x.last_sign_in_at from auth.users x where x.id = u),
    'by', (select x.raw_app_meta_data ->> 'provider' from auth.users x where x.id = u),
    'open', (select count(*) from auth.sessions x where x.user_id = u));
end $$;
revoke all on function public.admin_block(text, text), public.admin_unblock(text), public.admin_blocked(), public.admin_door(), public.admin_hello(text), public.admin_note(text), public.admin_history(), public.admin_person(text) from public, anon;
grant execute on function public.admin_block(text, text), public.admin_unblock(text), public.admin_blocked(), public.admin_door(), public.admin_hello(text), public.admin_note(text), public.admin_history(), public.admin_person(text) to authenticated;

-- The owner writes a name next to an email or a number. The person never sees it. Empty = no name.
create or replace function public.admin_name(mail text, label text) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if not private.is_admin() then raise exception 'owner only' using errcode = '42501'; end if;
  update private.steps s set name = nullif(left(trim(regexp_replace(label, '[[:cntrl:]]', ' ', 'g')), 60), '') where s.email = lower(trim(mail));
  if not found then raise exception 'not found'; end if;
end $$;
revoke all on function public.admin_name(text, text) from public, anon;
grant execute on function public.admin_name(text, text) to authenticated;

-- ── Who opened the link ──
-- One row for each person who opened Billpad without an account, or for each link the owner made with a name.
-- The id is random. No email, number or IP address is written before the person signs up.
create table if not exists private.visits (
  id text primary key check (id ~ '^[a-z0-9]{8,24}$'),
  name text check (length(name) <= 60),
  created_at timestamptz not null default now(),
  opened_at timestamptz, entered_at timestamptz,
  tz text check (length(tz) <= 40), phone boolean, -- time zone of the device and phone or computer: tells the country, never the address
  email text references public.access (email) on update cascade on delete cascade
);
-- the plan the person chose before opening WhatsApp
alter table private.visits add column if not exists asked text;
alter table private.visits drop constraint if exists visits_asked_check;
alter table private.visits add constraint visits_asked_check check (asked in ('year','quarter','month','half'));
alter table private.visits add column if not exists asked_at timestamptz;
-- which ad brought the visitor (?a= in the link), and how far they went before an account: 1 started, 2 finished the first questions, 3 wanted to send
alter table private.visits add column if not exists src text;
alter table private.visits drop constraint if exists visits_src_check;
alter table private.visits add constraint visits_src_check check (src ~ '^[a-z0-9-]{1,20}$');
alter table private.visits add column if not exists went smallint;
alter table private.visits drop constraint if exists visits_went_check;
alter table private.visits add constraint visits_went_check check (went between 1 and 3);
create index if not exists visits_email on private.visits (email);
create index if not exists visits_created on private.visits (created_at);
alter table private.visits enable row level security;
revoke all on private.visits from public, anon, authenticated;

-- One person, counted once. fp: a one-way mark made from the connection, the kind of device and a secret that never leaves the database.
-- It recognises the same device in another browser during 24 hours. The address itself is never written, and the mark is erased after 30 days.
-- real_at: the moment somebody touched the page. Robots open pages and touch nothing.
alter table private.visits add column if not exists fp text;
alter table private.visits add column if not exists last_at timestamptz;
alter table private.visits add column if not exists real_at timestamptz;
update private.visits x set real_at = coalesce(x.entered_at, x.asked_at, x.opened_at) where x.real_at is null and x.opened_at is not null and (x.email is not null or x.asked is not null or x.went is not null);
create index if not exists visits_fp on private.visits (fp) where fp is not null;
create table if not exists private.visit_salt (one boolean primary key default true check (one), salt text not null default gen_random_uuid()::text || gen_random_uuid()::text);
alter table private.visit_salt enable row level security;
revoke all on private.visit_salt from public, anon, authenticated;
insert into private.visit_salt default values on conflict do nothing;
create table if not exists private.owner_marks (fp text primary key, at timestamptz not null default now());
alter table private.owner_marks enable row level security;
revoke all on private.owner_marks from public, anon, authenticated;
alter table private.visits add column if not exists net text; -- the same one-way mark of the connection alone: nobody can fill the table. Erased after one day.
create index if not exists visits_net on private.visits (net) where net is not null;
create or replace function private.mark(dev text) returns text
language plpgsql stable security definer set search_path = '' as $$
declare h json; a inet;
begin
  if dev is null or dev !~ '^[A-Za-z0-9]{3,40}$' then return null; end if;
  begin
    h := nullif(current_setting('request.headers', true), '')::json;
    a := trim(coalesce(h ->> 'cf-connecting-ip', split_part(h ->> 'x-forwarded-for', ',', 1)))::inet;
  exception when others then return null; end;
  if a is null then return null; end if;
  if family(a) = 6 then a := network(set_masklen(a, 64)); end if;
  return left(encode(sha256(convert_to((select s.salt from private.visit_salt s) || '|' || a::text || '|' || dev, 'UTF8')), 'hex'), 32);
end $$;
revoke all on function private.mark(text) from public, anon, authenticated;

-- called when the first page opens, when the page is touched, when a plan is chosen, and once more after the person entered (the email comes from the session, never from the page)
-- gives back the number to keep on the device: the old one when the same person is already counted
drop function if exists public.visit(text, text, boolean);
drop function if exists public.visit(text, text, boolean, text);
drop function if exists public.visit(text, text, boolean, text, text, integer);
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
revoke all on function public.visit(text, text, boolean, text, text, integer, text, boolean, boolean) from public;
grant execute on function public.visit(text, text, boolean, text, text, integer, text, boolean, boolean) to anon, authenticated;

-- the owner is in his area: this device is his, its other browsers are not visitors
create or replace function public.admin_here(dev text) returns void
language plpgsql volatile security definer set search_path = '' as $$
declare k text := private.mark(dev);
begin
  if not private.is_admin() then raise exception 'owner only' using errcode = '42501'; end if;
  if k is null then return; end if;
  insert into private.owner_marks (fp) values (k) on conflict (fp) do update set at = now();
  delete from private.visits x where x.fp = k and x.email is null and x.name is null;
end $$;
revoke all on function public.admin_here(text) from public, anon;
grant execute on function public.admin_here(text) to authenticated;

-- the owner writes a name on a link, or removes it
create or replace function public.admin_link(v text, label text) returns void
language plpgsql volatile security definer set search_path = '' as $$
declare n text := nullif(left(trim(regexp_replace(label, '[[:cntrl:]]', ' ', 'g')), 60), '');
begin
  if not private.is_admin() then raise exception 'owner only' using errcode = '42501'; end if;
  if label is null then delete from private.visits x where x.id = v; return; end if;
  if n is null then return; end if;
  insert into private.visits (id, name) values (v, n) on conflict (id) do update set name = excluded.name;
  update private.steps s set name = n from private.visits x where x.id = v and s.email = x.email and s.name is null;
end $$;
revoke all on function public.admin_link(text, text) from public, anon;
grant execute on function public.admin_link(text, text) to authenticated;

drop function if exists public.admin_visits();
create function public.admin_visits() returns table (id text, name text, created_at timestamptz, opened_at timestamptz, email text, tz text, phone boolean, asked text, asked_at timestamptz, src text, went smallint, real_at timestamptz)
language plpgsql stable security definer set search_path = '' as $$
begin
  if not private.is_admin() then raise exception 'owner only' using errcode = '42501'; end if;
  return query select x.id, x.name, x.created_at, x.opened_at, x.email, x.tz, x.phone, x.asked, x.asked_at, x.src, x.went, x.real_at from private.visits x order by x.created_at desc limit 5000;
end $$;
revoke all on function public.admin_visits() from public, anon;
grant execute on function public.admin_visits() to authenticated;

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

-- Every night: a copy of all documents and settings (kept 7 days), and the end of trials nobody continued.
create table if not exists private.copies (
  day date not null default current_date, user_id uuid not null references auth.users (id) on delete cascade,
  kind text not null, id text not null, data jsonb not null, primary key (day, user_id, kind, id)
);
revoke all on private.copies from public, anon, authenticated;
alter table private.copies enable row level security;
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
revoke all on function private.nightly() from public, anon, authenticated;
do $$ begin
  if exists (select 1 from pg_available_extensions where name = 'pg_cron') then
    create extension if not exists pg_cron;
    perform cron.schedule('billpad-nightly', '17 3 * * *', 'select private.nightly()');
  end if;
end $$;

-- The same question from pages opened before the free plan existed.
create or replace function public.my_access() returns table (active boolean, until timestamptz, over boolean)
language sql stable security invoker set search_path = '' as $$
  select a.active, a.expires_at, coalesce(a.expires_at <= now(), false) from public.access a
  where a.email = lower((select auth.jwt() ->> 'email'))
$$;
revoke all on function public.my_access() from public, anon;
grant execute on function public.my_access() to authenticated;

-- Reading your own data always works. Writing: only while the account is open.
do $$ declare t text; begin
  foreach t in array array['documents','settings','images'] loop
    execute format('drop policy if exists "read own" on public.%I', t);
    execute format('drop policy if exists "add own" on public.%I', t);
    execute format('drop policy if exists "edit own" on public.%I', t);
    execute format('create policy "read own" on public.%I for select to authenticated using ((select auth.uid()) = user_id)', t);
    execute format('create policy "add own" on public.%I for insert to authenticated with check ((select auth.uid()) = user_id and (select private.has_access()))', t);
    if t <> 'images' then
      execute format('create policy "edit own" on public.%I for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id and (select private.has_access()))', t);
    end if;
  end loop;
end $$;

-- ── Codes by SMS or WhatsApp: every message costs money, so the server counts before it sends ──
create table if not exists private.sms_log (id bigint generated always as identity primary key, phone text not null, ip text not null, at timestamptz not null default now());
create index if not exists sms_log_at on private.sms_log (at);
revoke all on private.sms_log from public, anon, authenticated;
alter table private.sms_log enable row level security;
-- true = this message may be sent, and it is counted. 3 an hour and 6 a day for one number, 10 an hour for one address, 60 a day for everybody.
create or replace function public.sms_take(p text, ip text) returns boolean
language plpgsql volatile security definer set search_path = '' as $$
declare h text := encode(sha256(convert_to(ip || '|billpad', 'UTF8')), 'hex');
begin
  perform pg_advisory_xact_lock(7302101); -- one after the other: two requests at the same moment cannot both take the last place
  delete from private.sms_log x where x.at < now() - interval '2 days';
  if (select count(*) from private.sms_log x where x.at > now() - interval '1 day') >= 60
    or (select count(*) from private.sms_log x where x.phone = p and x.at > now() - interval '1 hour') >= 3
    or (select count(*) from private.sms_log x where x.phone = p and x.at > now() - interval '1 day') >= 6
    or (select count(*) from private.sms_log x where x.ip = h and x.at > now() - interval '1 hour') >= 10 then return false; end if;
  insert into private.sms_log (phone, ip) values (p, h);
  return true;
end $$;
revoke all on function public.sms_take(text, text) from public, anon, authenticated;
grant execute on function public.sms_take(text, text) to service_role;

-- ── A quote prepared by AI: every request costs money, so the database counts before it is sent ──
create table if not exists private.ai_log (id bigint generated always as identity primary key, uid uuid references auth.users(id) on delete set null, at timestamptz not null default now());
alter table private.ai_log add column if not exists key text; -- the fingerprint of the mailbox: the free try does not come back with a new account
alter table private.ai_log alter column uid drop not null;
alter table private.ai_log drop constraint if exists ai_log_uid_fkey;
alter table private.ai_log add constraint ai_log_uid_fkey foreign key (uid) references auth.users(id) on delete set null;
create index if not exists ai_log_uid on private.ai_log (uid, at);
create index if not exists ai_log_at on private.ai_log (at);
revoke all on private.ai_log from public, anon, authenticated;
alter table private.ai_log enable row level security;
-- {id, left} = go, and it is counted. {code} = no. One for the free try, then 40, 60 or 100 in 30 days, 15 a day for one account, 300 a day for everybody.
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
-- a request that failed is given back, only by the server
create or replace function public.ai_back(n bigint) returns void
language sql volatile security definer set search_path = '' as $$ delete from private.ai_log where id = n $$;
revoke all on function public.ai_take(), public.ai_back(bigint) from public, anon, authenticated;
grant execute on function public.ai_take() to authenticated;
grant execute on function public.ai_back(bigint) to service_role;
