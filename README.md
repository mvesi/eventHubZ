# EventHubZ

Mobile-first event operations command center for fast-moving on-site teams. Real-time run of show, glanceable status, and passwordless access — built for clarity under pressure.

> **Status:** v1 ships the **Show Flow Schedule** (primary dashboard) end-to-end. The other 11 modules are scaffolded with navigation + typed registry slots, ready to build out next.

## What's in v1

- 🟢 **Show Flow Schedule** — primary dashboard, fully wired
  - Real-time sync via Supabase (Postgres Changes)
  - Filters: Mine (default) · All · Upcoming · Completed
  - Tap to mark complete, edit team notes
  - Urgency indicators: live now, starting soon, completed
  - Optimistic mutations with rollback
  - Foreground push notifications for tasks starting within 15 min
  - Offline-tolerant reads (TanStack Query cache)
- 🟡 **11 scaffolded modules** — Agenda, Shipping, Floor Plans, Contacts, Breakouts, Activities, VIPs, BEOs, Lost & Found, Gratuities, Suggestions (nav + placeholder views + DB tables created)
- 📱 **PWA** — installable, offline app shell, standalone display
- 🔐 **Auth** — passwordless email magic link

## Tech stack

| Layer | Choice |
|---|---|
| Frontend | React 18 + Vite + TypeScript |
| Styling | Tailwind CSS (dark, mobile-first) |
| Data / Realtime / Auth / Storage | Supabase |
| Server state | TanStack Query |
| UI state | Zustand |
| Routing | react-router-dom |
| PWA | vite-plugin-pwa |
| AI (later) | OpenAI `gpt-4o-mini` via Supabase Edge Function |

## Quick start

### 1. Install
```bash
npm install
```

### 2. Create a Supabase project
1. Go to [supabase.com](https://supabase.com/dashboard) and create a project.
2. **Project Settings → API** → copy the **Project URL** and **anon public** key.
3. **Authentication → Providers → Email** → enable, and turn on **magic link**.

### 3. Configure env
```bash
cp .env.example .env
# Then fill in VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY
```

### 4. Apply the database schema
The migrations in `supabase/migrations/` create all tables, RLS policies, triggers, and realtime publications. Run them against your project:

```bash
# Option A — Supabase CLI (recommended)
npm i -g supabase
supabase link --project-ref <your-project-ref>
supabase db push

# Option B — paste each file into the Supabase Dashboard SQL editor, in order:
#   001_profiles → 002_schedule → 003_remaining_modules
```

### 5. Make yourself an admin
Profiles default to the `staff` role. After your first magic-link login, run this in the SQL editor:
```sql
update profiles set role = 'admin' where email = 'you@company.com';
```

### 6. (Optional) Import your Google Sheet
Share the sheet (Viewer) with your service-account email, then:
```bash
# fill in GOOGLE_SHEET_ID, GOOGLE_SERVICE_ACCOUNT_JSON_PATH,
# SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY in .env
npm run import:sheets
```
Re-running it upserts (rows are keyed by `date + start_time + location`), so it's safe to run multiple times. Assignees are matched to profiles by **email** — make sure team members have signed in at least once so their profile rows exist.

### 7. Run
```bash
npm run dev          # http://localhost:5173
npm run build        # type-check + production build
npm run typecheck    # type-check only
```

## Architecture notes

### Data model (source of truth = Supabase)
Per the v1 decision, Supabase Postgres owns the live data; the Google Sheet is only a **seed source** via the one-time import script. Realtime reads come from the `schedule_with_assignees` view (one row per item with assignees aggregated — avoids N+1 joins in React Query).

### Realtime
`useScheduleRealtime` subscribes to `postgres_changes` on both `schedule_items` and `schedule_assignments`. Any write — from this client, another tab, or a teammate — invalidates the TanStack Query cache so fresh data re-fetches automatically.

### RLS
- **Profiles:** all authenticated users read; users update their own.
- **Schedule:** all authenticated users read; assigned users can update their items; admins can insert/update/delete.
- **Remaining modules:** authenticated read; admin write (tighten per module as you build them).

### Notifications (v1 = foreground)
`useNotifications` runs a 60s foreground poll that fires local Notifications for any task assigned to me starting within 15 min. This covers ~90% of on-site value. To upgrade to true background push:
1. Generate VAPID keys, set them as Supabase secrets.
2. Create a `push_subscriptions` table; capture `registration.pushManager.subscribe()` on login.
3. Add a `pg_cron` job every minute that calls an Edge Function which queries soon-starting tasks and POSTs web-push payloads to each assignee's subscriptions.

### BEO extraction (stubbed)
`supabase/functions/extract-beo` ships with a mock that returns the correct structured shape. To go live, set `OPENAI_API_KEY` as a secret and uncomment the live body — the request/response contract is fixed so the UI can be built against it now.

## Project structure
```
src/
├─ App.tsx                      # routes
├─ main.tsx                     # providers (QueryClient + Router)
├─ lib/                         # supabase client, types, utils, module registry
├─ store/                       # zustand stores (auth, schedule filters)
├─ hooks/                       # useAuth, useNotifications
├─ components/
│  ├─ ui/                       # Button, Chip, Avatar, Sheet, Toast, …
│  ├─ layout/                   # AppShell, Header, BottomNav
│  ├─ auth/                     # RequireAuth
│  └─ schedule/                 # StatusBadge, FilterBar, ScheduleCard, …
├─ features/schedule/           # data layer (queries, mutations, realtime)
└─ pages/                       # Login, Dashboard, ModulePage
supabase/
├─ migrations/                  # 001..003 (profiles, schedule, remaining)
└─ functions/extract-beo/       # OpenAI edge function (stubbed)
scripts/import-sheets.ts        # one-time Google Sheets → Postgres seed
```

## What's next (v2 and beyond)
- Wire the remaining 11 modules to their tables (each has DDL + RLS ready).
- AI BEO extraction (flip the edge-function stub live).
- PDF viewer + storage for floor plans and BEOs.
- Photo uploads (Lost & Found, Suggestions, VIP photos).
- VAPID background push + `pg_cron` scheduler.
- Offline write queue beyond optimistic updates.
