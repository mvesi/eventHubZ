-- 003 — Foundation schema for the remaining modules
-- These tables are CREATED here so the data model exists, but they are NOT wired
-- into the v1 UI (each module has a scaffolded placeholder view). When you build
-- a module out, add its RLS policies, realtime publication, and the React data layer.
--
-- All tables follow the same conventions as profiles/schedule:
--   - uuid PK, created_at/updated_at with touch_updated_at trigger
--   - RLS enabled with authenticated-read policies

-- shared helper: created_at is already defaulted via `default now()`. We reuse
-- touch_updated_at() from migration 001 for updated_at on each table.

-- ── 2. AGENDA (client-facing program schedule) ──────────────────────────────
create table if not exists public.agenda_items (
  id uuid primary key default gen_random_uuid(),
  date date not null,
  time time not null,
  end_time time,
  location text,
  description text,
  is_public boolean not null default false, -- shown in client-friendly view
  sort_order int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
drop trigger if exists agenda_items_touch_updated_at on public.agenda_items;
create trigger agenda_items_touch_updated_at before update on public.agenda_items
  for each row execute function public.touch_updated_at();

-- ── 3. SHIPPING TRACKER ─────────────────────────────────────────────────────
create type public.shipping_status as enum ('in_transit', 'delivered', 'delayed');
create table if not exists public.shipments (
  id uuid primary key default gen_random_uuid(),
  vendor text not null,
  description text,
  num_boxes int default 1,
  tracking_number text,
  carrier text,
  estimated_arrival timestamptz,
  delivery_date timestamptz,
  status public.shipping_status not null default 'in_transit',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
drop trigger if exists shipments_touch_updated_at on public.shipments;
create trigger shipments_touch_updated_at before update on public.shipments
  for each row execute function public.touch_updated_at();

-- ── 4. FLOOR PLANS (PDF metadata; file lives in Supabase Storage) ───────────
create table if not exists public.floor_plans (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  storage_path text not null,
  room text,
  notes text,
  sort_order int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
drop trigger if exists floor_plans_touch_updated_at on public.floor_plans;
create trigger floor_plans_touch_updated_at before update on public.floor_plans
  for each row execute function public.touch_updated_at();

-- ── 5. HOTEL CONTACTS ───────────────────────────────────────────────────────
create table if not exists public.contacts (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  title text,
  phone text,
  email text,
  avatar_url text,
  department text,
  is_favorite boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
drop trigger if exists contacts_touch_updated_at on public.contacts;
create trigger contacts_touch_updated_at before update on public.contacts
  for each row execute function public.touch_updated_at();

-- ── 6. BREAKOUT SESSIONS ────────────────────────────────────────────────────
-- Created without the beos FK (beos table doesn't exist yet); FK added below.
create table if not exists public.breakouts (
  id uuid primary key default gen_random_uuid(),
  date date not null,
  start_time time not null,
  end_time time,
  location text,
  topic text not null,
  track text,
  beo_id uuid,
  sort_order int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ── 7. ACTIVITIES (operational + guest) ────────────────────────────────────
create table if not exists public.activities (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  date date,
  start_time time,
  end_time time,
  meeting_location text,
  assigned_profile_id uuid references public.profiles(id) on delete set null,
  external_contact_name text,
  external_contact_phone text,
  external_contact_email text,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
drop trigger if exists activities_touch_updated_at on public.activities;
create trigger activities_touch_updated_at before update on public.activities
  for each row execute function public.touch_updated_at();

-- ── 8. VIP TRACKING ────────────────────────────────────────────────────────
create table if not exists public.vips (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  title text,
  photo_url text,
  notes text,
  arrival_date timestamptz,
  present boolean not null default false,
  sort_order int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
drop trigger if exists vips_touch_updated_at on public.vips;
create trigger vips_touch_updated_at before update on public.vips
  for each row execute function public.touch_updated_at();

-- ── 9. BEOs (Banquet Event Orders) ──────────────────────────────────────────
create table if not exists public.beos (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  storage_path text not null,
  beo_date date,
  start_time time,
  end_time time,
  location text,
  setup_details text,            -- extracted by AI later
  fn_notes text,                 -- food & beverage extracted by AI later
  raw_extraction jsonb,          -- full AI output
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
drop trigger if exists beos_touch_updated_at on public.beos;
create trigger beos_touch_updated_at before update on public.beos
  for each row execute function public.touch_updated_at();

-- breakouts.beo_id FK target (beos) now exists; add constraint + trigger.
alter table public.breakouts
  add constraint breakouts_beo_id_fkey foreign key (beo_id)
    references public.beos(id) on delete set null;
drop trigger if exists breakouts_touch_updated_at on public.breakouts;
create trigger breakouts_touch_updated_at before update on public.breakouts
  for each row execute function public.touch_updated_at();

-- ── 10. LOST & FOUND ────────────────────────────────────────────────────────
create type public.lost_status as enum ('unclaimed', 'claimed', 'returned');
create table if not exists public.lost_found (
  id uuid primary key default gen_random_uuid(),
  description text not null,
  photo_path text,
  where_found text,
  found_by_profile_id uuid references public.profiles(id) on delete set null,
  found_by_name text,
  storage_location text,
  status public.lost_status not null default 'unclaimed',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
drop trigger if exists lost_found_touch_updated_at on public.lost_found;
create trigger lost_found_touch_updated_at before update on public.lost_found
  for each row execute function public.touch_updated_at();

-- ── 11. GRATUITIES / STAFF SHOUTOUTS ───────────────────────────────────────
create table if not exists public.gratuities (
  id uuid primary key default gen_random_uuid(),
  staff_name text not null,
  role text,
  notes text not null,
  suggested_amount numeric(10,2),
  created_by_profile_id uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
drop trigger if exists gratuities_touch_updated_at on public.gratuities;
create trigger gratuities_touch_updated_at before update on public.gratuities
  for each row execute function public.touch_updated_at();

-- ── 12. SUGGESTIONS / FEEDBACK ──────────────────────────────────────────────
create type public.suggestion_category as enum
  ('logistics', 'venue', 'food', 'av', 'staffing', 'other');
create table if not exists public.suggestions (
  id uuid primary key default gen_random_uuid(),
  content text not null,
  photo_path text,
  category public.suggestion_category not null default 'other',
  created_by_profile_id uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
drop trigger if exists suggestions_touch_updated_at on public.suggestions;
create trigger suggestions_touch_updated_at before update on public.suggestions
  for each row execute function public.touch_updated_at();

-- ── RLS: authenticated-read for all the above (foundational) ────────────────
-- Writes are admin-only by default; tighten per module when you build them out.
alter table public.agenda_items enable row level security;
alter table public.shipments enable row level security;
alter table public.floor_plans enable row level security;
alter table public.contacts enable row level security;
alter table public.breakouts enable row level security;
alter table public.activities enable row level security;
alter table public.vips enable row level security;
alter table public.beos enable row level security;
alter table public.lost_found enable row level security;
alter table public.gratuities enable row level security;
alter table public.suggestions enable row level security;

do $$
declare
  t text;
begin
  foreach t in array array[
    'agenda_items','shipments','floor_plans','contacts','breakouts',
    'activities','vips','beos','lost_found','gratuities','suggestions'
  ]
  loop
    -- Foundational policies: any signed-in user can read; admins can write.
    -- When you build a module out, drop the matching "<t>_admin_write" policy
    -- and replace it with finer-grained rules.
    execute format(
      'create policy %1$s_read_all on public.%2$I for select to authenticated using (true)',
      t, t
    );
    execute format(
      'create policy %1$s_admin_write on public.%2$I for all to authenticated '
        'using (public.is_admin()) with check (public.is_admin())',
      t, t
    );
  end loop;
end $$;
