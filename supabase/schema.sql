-- Billpad cloud: run once in Supabase > SQL Editor.
-- Safe to run again: it does not delete data.

create schema if not exists private;
grant usage on schema private to authenticated;

-- 1) Who has a paid plan (or is stopped: active = false). No row = free plan. The app can only read its own row.
create table if not exists public.access (
  email      text primary key check (email = lower(trim(email)) and position('@' in email) > 1),
  active     boolean not null default true,
  note       text,
  created_at timestamptz not null default now()
);

-- End of the paid period. Empty date = no end (the owner). After it, the account goes back to the free plan.
-- To renew: update public.access set expires_at = greatest(expires_at, now()) + interval '1 year' where email = '...';
alter table public.access add column if not exists expires_at timestamptz;
alter table public.access alter column expires_at set default (now() + interval '1 year');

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

-- False only for an account that you stopped.
create or replace function private.has_access() returns boolean
language sql stable security definer set search_path = '' as $$
  select not exists (select 1 from public.access a
                     where not a.active and a.email = lower((select auth.jwt() ->> 'email')))
$$;
revoke all on function private.has_access() from public, anon;
grant execute on function private.has_access() to authenticated;

-- The free plan: how many clients it includes. Change the number here only.
create or replace function private.free_clients() returns int language sql immutable set search_path = '' as $$ select 3 $$;
grant execute on function private.free_clients() to authenticated;

create or replace function private.is_paid() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.access a
                 where a.active and (a.expires_at is null or a.expires_at > now()) and a.email = lower((select auth.jwt() ->> 'email')))
$$;
revoke all on function private.is_paid() from public, anon, authenticated;

-- Applies the free plan after every write, whatever the app sends. Deleting always works.
create or replace function private.check_documents() returns trigger
language plpgsql security definer set search_path = '' as $$
declare me uuid := auth.uid(); clients int; total int;
begin
  if me is null or not exists (select 1 from new_rows where not deleted) or private.is_paid() then return null; end if;
  perform pg_advisory_xact_lock(hashtextextended(me::text, 0)); -- two devices at the same moment: one after the other
  select count(distinct lower(regexp_replace(d.data ->> 'clientName', '^\s+|\s+$', '', 'g')))
           filter (where not d.deleted and d.data ->> 'clientName' ~ '\S'), count(*)
    into clients, total from public.documents d where d.user_id = me;
  if clients > private.free_clients() then raise exception 'free plan: client limit' using errcode = 'BP003'; end if;
  if total > 1000 then raise exception 'free plan: too many documents' using errcode = 'BP004'; end if;
  return null;
end $$;
drop trigger if exists free_plan_add on public.documents;
create trigger free_plan_add after insert on public.documents referencing new table as new_rows for each statement execute function private.check_documents();
drop trigger if exists free_plan_edit on public.documents;
create trigger free_plan_edit after update on public.documents referencing new table as new_rows for each statement execute function private.check_documents();

create or replace function private.check_images() returns trigger
language plpgsql security definer set search_path = '' as $$
declare me uuid := auth.uid();
begin
  if me is null then return null; end if;
  perform pg_advisory_xact_lock(hashtextextended(me::text, 0));
  if (select count(*) from public.images i where i.user_id = me) > (case when private.is_paid() then 2000 else 100 end) then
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

-- What the app asks when it opens. One row for every signed-in account, also without a paid plan.
create or replace function public.my_plan() returns table (stopped boolean, paid boolean, until timestamptz, client_limit int)
language sql stable security invoker set search_path = '' as $$
  select coalesce(not a.active, false), coalesce(a.active and (a.expires_at is null or a.expires_at > now()), false),
         a.expires_at, private.free_clients()
  from (select lower((select auth.jwt() ->> 'email')) as email) me left join public.access a on a.email = me.email
$$;
revoke all on function public.my_plan() from public, anon;
grant execute on function public.my_plan() to authenticated;

-- The same question from pages opened before the free plan existed.
create or replace function public.my_access() returns table (active boolean, until timestamptz, over boolean)
language sql stable security invoker set search_path = '' as $$
  select a.active, a.expires_at, coalesce(a.expires_at <= now(), false) from public.access a
  where a.email = lower((select auth.jwt() ->> 'email'))
$$;
revoke all on function public.my_access() from public, anon;
grant execute on function public.my_access() to authenticated;

-- Reading your own data always works. Writing: unless the account is stopped.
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
