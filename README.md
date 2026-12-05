# FITPLAN — Full-Stack Personal Fitness & Nutrition PWA

FITPLAN transforms the single-file **FITPLAN V4.0** web app (preserved in `legacy/v4/`) into a production-ready, mobile-first Next.js, TypeScript, Tailwind CSS, and Supabase Progressive Web App with offline IndexedDB persistence, automatic cloud synchronization, and private progress photo storage.

---

## Key Features Preserved & Upgraded

- **Today Dashboard (`/`)**: Date navigation, daily calorie/protein/carb/fat progress, today's scheduled workout, water/sleep/steps tracking, grounded rule-based recommendations, chronological activity timeline, weight goal progress, and customizable daily habit checklists.
- **Floating `+` Quick-Action Button**: Expandable menu for `+ Meal`, `+ Workout`, `+ Water`, `+ Weight`, `+ Sleep`, `+ Progress Photo`, and `+ Body Measurement` with edit, duplicate, and delete actions.
- **Nutrition & Ethiopian Food Database (`/nutrition`)**:
  - Multi-item meal builder supporting `g`, `ml`, and `serving` units, meal categories, reusable presets, and recent/frequent foods.
  - Expanded Ethiopian & staple food catalog clearly distinguishing **raw/dry vs. cooked/prepared** weights (`Teff injera`, `Shiro wot`, `Misir wot`, `Kik alicha`, `Gomen`, `Atkilt`, `Firfir`, `Tibs`, `Doro wot`, `Kitfo`, `Ful`, `Boiled eggs`, `Chickpeas`, `Lentils`, `Beans`, `Chicken breast`, `Lean beef`, `Tuna`, `Milk`, `Yogurt`, `Oats`, `Avocado`, `Bananas`, and `Soraa soya powder`), plus custom user foods.
  - **Soraa Soya Powder Calculator**: Uses the laboratory-reported values per 100 g (`485.92 kcal`, `48.04 g` protein, `23.04 g` fat, `21.60 g` carbs) with preparation verification notes.
  - **Meal Planner**: Supports 2-meal + shake, 2-meal, 3-meal, 4-meal (V4 original), and custom schedules with portion scaling and 1-click weekly grocery list generation.
- **Workout Management (`/workout` & `/workout/active`)**:
  - Editable, reorderable, and duplicable 5-day training split (`Upper Body A`, `Lower Body A`, `Cardio & Core`, `Upper Body B`, `Lower Body B`, `Active Recovery`, `Rest`).
  - **Active Workout Mode**: Start/pause/finish controls, persistent elapsed timer & rest countdown across page refreshes (stored in IndexedDB), warm-up vs. working sets, kg/lb conversion, previous performance lookup, add/replace exercises mid-session, and automatic workout summary.
  - **Exercise Library & Strength Analytics**: Search/filter by muscle group and equipment, technique instructions, common mistakes, alternatives, personal records, total volume, and muscle distribution charts.
- **Body Transformation & Private Photos (`/progress`)**: Interactive Recharts trend charts (`7D`, `30D`, `90D`, `All`), body measurements (waist, chest, arms, shoulders, hips, thighs, optional body fat %), and side-by-side Front/Side/Back progress photo comparison backed by private Supabase Storage.
- **Calendar, Reports & Shopping (`/calendar`, `/reports`, `/shopping`)**: Full historical activity calendar, Daily/Weekly/Monthly consistency & strength reports, and category-grouped weekly grocery lists with Ethiopian Birr (ETB) budget tracking.
- **Offline Sync & V3/V4 Compatibility**: IndexedDB local store + deduplicated sync outbox, timestamp conflict resolution, FITPLAN V3/V4 JSON backup import, JSON & CSV export, Light/Dark/System appearance themes, and installable PWA manifest + service worker.

---

## Tech Stack

- **Frontend:** Next.js 16 (App Router), React 19, TypeScript
- **Styling & UI:** Tailwind CSS v4, Radix UI / shadcn-style accessible primitives, Lucide icons
- **Charts:** Recharts
- **Backend & Storage:** Supabase (PostgreSQL, Row Level Security, Supabase Auth, private Storage bucket)
- **Offline:** IndexedDB (`idb`) + Service Worker (`public/sw.js`)
- **Testing:** Vitest + `fake-indexeddb` + Playwright E2E

---

## Local Development Setup

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure Environment Variables

Copy `.env.example` to `.env.local`:

```bash
cp .env.example .env.local
```

Fill in your Supabase credentials (see Supabase Setup below):

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project-ref.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=sb_publishable_your-publishable-key
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

> **Note:** FITPLAN supports the latest Supabase `sb_publishable_...` key format (via `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_DEFAULT_KEY`, or `NEXT_PUBLIC_SUPABASE_ANON_KEY`) as well as legacy JWT `anon` keys. Secret keys (`sb_secret_...` / `service_role`) are strictly rejected from client config and must never be prefixed with `NEXT_PUBLIC_`. When Supabase environment variables are not configured, FITPLAN runs locally in IndexedDB Offline Mode.

### 3. Run Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

---

## Supabase Setup Instructions

1. Create a new project in [Supabase](https://supabase.com).
2. Open the **SQL Editor** in your Supabase Dashboard and run all migration files in order:
   - `supabase/migrations/20261126000001_initial_schema.sql` — creates all 26 relational tables, indexes, `updated_at` triggers, auto-profile signup trigger (`handle_new_user`), strict Row Level Security policies (`auth.uid()`), and the private `progress-photos` Storage bucket + folder-scoped Storage policies.
   - `supabase/migrations/20261126000002_seed_catalog.sql` — seeds the Ethiopian & staple food database and exercise library.
   - `supabase/migrations/20261126000003_harden_handle_new_user.sql` — revokes direct `PUBLIC`/`anon`/`authenticated` Data API `EXECUTE` access on the `handle_new_user()` trigger function.
   - `supabase/migrations/20261206000001_expand_exercise_library.sql` — expands the system exercise library to 122 exercises (10+ per muscle group) with demonstration image paths and verified short video links.
3. Under **Authentication → URL Configuration**:
   - Set **Site URL** to your production Vercel URL (`https://your-app.vercel.app`) or `http://localhost:3000` for local testing.
   - Add Redirect URLs:
     - `http://localhost:3000/auth/callback`
     - `https://your-app.vercel.app/auth/callback`
4. Under **Authentication → Providers**:
   - Enable **Email** (and confirm email verification settings).
   - Optionally enable **Google** OAuth if you want Google sign-in.
5. (Optional, for permanent server-side account deletion via `/api/account/delete`) Add server-only `SUPABASE_SECRET_KEY` (or `SUPABASE_SERVICE_ROLE_KEY`) exclusively in server environment variables.
6. Run `npm run verify:cloud` after setting `.env.local` to verify catalog seeds, 2-account RLS isolation, and private Storage isolation against your live Supabase project.

---

## Vercel Deployment Instructions

1. Push this repository to a **private GitHub repository** (see `DEPLOYMENT.md`).
2. Import the private repository in [Vercel](https://vercel.com).
3. Configure **Environment Variables** in Vercel Project Settings:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` (or `NEXT_PUBLIC_SUPABASE_ANON_KEY`)
   - `NEXT_PUBLIC_APP_URL` (e.g. `https://your-app.vercel.app`)
   - Optional server-only: `SUPABASE_SECRET_KEY` (for `/api/account/delete`)
4. Build settings:
   - Framework Preset: **Next.js**
   - Build Command: `npm run build`
5. Deploy and update Supabase **Site URL** & **Redirect URLs** to your live `https://...vercel.app` domain.

---

## Migrating Data from FITPLAN V3 / V4

1. Open your previous FITPLAN V3 or V4 file and export a JSON backup (**Profile / Settings → Export JSON**).
2. In the new FITPLAN app, open **Profile → Backup, Import & Privacy → Import V3/V4 JSON** and select your exported file.
3. FITPLAN validates the backup, migrates your targets, meals, workouts (including set details), weight & body measurements, water/sleep logs, habits, presets, and progress photos into IndexedDB (and queues them for Supabase sync if signed in).

---

## Testing & Verification

```bash
# Typecheck
npm run typecheck

# Unit & integration tests (nutrition math, sleep cross-midnight, V3/V4 migration, IndexedDB sync, RLS schema checks)
npm run test

# Production build
npm run build

# End-to-end Playwright suite (starts production server and verifies critical journeys + 320px–1440px layouts)
npm run test:e2e
```
