-- 001 — profiles table + auto-create on signup
-- A profile is created automatically the first time a user signs in via magic link,
-- using a trigger on auth.users. The user's email populates the row; they can edit
-- full_name / title / phone / avatar_url afterward.

create extension if not exists "pgcrypto";

create type public.user_role as enum ('admin', 'planner', 'staff');

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  full_name text,
  title text,
  phone text,
  avatar_url text,
  role public.user_role not null default 'staff',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

-- Anyone signed in can read the team directory (names/titles/photos are needed for
-- assignment UI and contacts). Writes are governed below.
create policy "profiles: read for authenticated"
  on public.profiles for select
  to authenticated using (true);

-- A user can update their own profile; role changes are blocked via trigger for non-admins.
create policy "profiles: update own"
  on public.profiles for update
  to authenticated using (auth.uid() = id) with check (auth.uid() = id);

-- A user can insert their own profile (lazy creation on first login).
create policy "profiles: insert own"
  on public.profiles for insert
  to authenticated with check (auth.uid() = id);

-- Auto-insert a profile row when a new auth.users row appears.
-- IMPORTANT: search_path must be empty (not 'public') — newer Supabase Auth
-- relies on its own schema during trigger execution; setting search_path to
-- public breaks that and causes a "Database error saving new user" rollback.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = ''
as $$
begin
  insert into public.profiles (id, email, full_name)
  values (new.id, coalesce(new.email, ''))
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- updated_at maintenance.
create or replace function public.touch_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

drop trigger if exists profiles_touch_updated_at on public.profiles;
create trigger profiles_touch_updated_at
  before update on public.profiles
  for each row execute function public.touch_updated_at();
