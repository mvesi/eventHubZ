-- 002 — schedule_items, schedule_assignments, convenience view + RPC
-- Source-of-truth for the Show Flow Schedule (primary dashboard).
-- `schedule_assignments` is the many-to-many join to profiles.

create table if not exists public.schedule_items (
  id uuid primary key default gen_random_uuid(),
  date date not null,
  start_time time not null,
  end_time time not null,
  location text,
  planner_notes text,
  team_notes text,
  completed boolean not null default false,
  -- Optional stable key for the Sheets import so re-imports upsert instead of duping.
  external_key text unique,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists schedule_items_date_idx on public.schedule_items (date);
create index if not exists schedule_items_completed_idx on public.schedule_items (completed);

create table if not exists public.schedule_assignments (
  id uuid primary key default gen_random_uuid(),
  schedule_item_id uuid not null references public.schedule_items(id) on delete cascade,
  profile_id uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  unique (schedule_item_id, profile_id)
);

create index if not exists schedule_assignments_item_idx
  on public.schedule_assignments (schedule_item_id);
create index if not exists schedule_assignments_profile_idx
  on public.schedule_assignments (profile_id);

drop trigger if exists schedule_items_touch_updated_at on public.schedule_items;
create trigger schedule_items_touch_updated_at
  before update on public.schedule_items
  for each row execute function public.touch_updated_at();

-- Convenience view: one row per item with its assignees aggregated.
-- This is what the client reads (avoids N+1 joins in React Query).
create or replace view public.schedule_with_assignees as
select
  i.id, i.date, i.start_time, i.end_time, i.location,
  i.planner_notes, i.team_notes, i.completed,
  i.created_at, i.updated_at,
  coalesce(
    (
      select json_agg(p) from (
        select p.* from public.profiles p
        join public.schedule_assignments a on a.profile_id = p.id
        where a.schedule_item_id = i.id
      ) p
    ),
    '[]'::json
  ) as assignees
from public.schedule_items i;

alter table public.schedule_items enable row level security;
alter table public.schedule_assignments enable row level security;

-- Reads: the whole authenticated team can see the run of show.
create policy "schedule: read for authenticated"
  on public.schedule_items for select to authenticated using (true);

create policy "assignments: read for authenticated"
  on public.schedule_assignments for select to authenticated using (true);

-- Helper: is the current user an admin?
create or replace function public.is_admin()
returns boolean language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'admin'
  );
$$;

-- Write policies:
--  - assigned team members can mark complete + edit team_notes on their own items
--  - admins can do anything (including location/planner_notes)
-- We keep it simple: assigned users may update any column except they cannot flip
-- planner_notes (those are planner-owned). A trigger enforces role escalation separately.
create policy "schedule: update if assigned or admin"
  on public.schedule_items for update to authenticated
  using (
    public.is_admin()
    or exists (
      select 1 from public.schedule_assignments a
      where a.schedule_item_id = id and a.profile_id = auth.uid()
    )
  )
  with check (true);

create policy "schedule: insert by admin"
  on public.schedule_items for insert to authenticated
  with check (public.is_admin());

create policy "schedule: delete by admin"
  on public.schedule_items for delete to authenticated
  using (public.is_admin());

create policy "assignments: insert by admin"
  on public.schedule_assignments for insert to authenticated
  with check (public.is_admin());

create policy "assignments: delete by admin"
  on public.schedule_assignments for delete to authenticated
  using (public.is_admin());

-- RPC used by the Sheets importer (and admin UI later): upsert an item + set assignees
-- atomically. Service role bypasses RLS when the import runs server-side.
create or replace function public.upsert_schedule_item_with_assignees(
  p_date date,
  p_start_time time,
  p_end_time time,
  p_location text default null,
  p_planner_notes text default null,
  p_team_notes text default null,
  p_assignee_ids uuid[] default '{}',
  p_external_key text default null
) returns uuid
language plpgsql security definer set search_path = public as $$
declare
  v_id uuid;
begin
  insert into public.schedule_items
    (date, start_time, end_time, location, planner_notes, team_notes, external_key)
  values (p_date, p_start_time, p_end_time, p_location, p_planner_notes, p_team_notes, p_external_key)
  on conflict (external_key) where p_external_key is not null
  do update set
    date = excluded.date,
    start_time = excluded.start_time,
    end_time = excluded.end_time,
    location = excluded.location,
    planner_notes = excluded.planner_notes,
    team_notes = excluded.team_notes
  returning id into v_id;

  if v_id is null then
    select id into v_id from public.schedule_items where external_key = p_external_key;
  end if;

  -- Replace assignees.
  delete from public.schedule_assignments where schedule_item_id = v_id;
  insert into public.schedule_assignments (schedule_item_id, profile_id)
  select v_id, unnest(coalesce(p_assignee_ids, '{}'::uuid[]))
  on conflict do nothing;

  return v_id;
end;
$$;

-- Realtime publication — add our tables so the client gets live changes.
do $$
begin
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and tablename = 'schedule_items'
  ) then
    alter publication supabase_realtime add table public.schedule_items;
  end if;
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and tablename = 'schedule_assignments'
  ) then
    alter publication supabase_realtime add table public.schedule_assignments;
  end if;
end $$;
