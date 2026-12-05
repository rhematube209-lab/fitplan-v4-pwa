# FITPLAN Cloud Integration, Deployment & Production Verification Guide

## 1. Push to a Private GitHub Repository

The local Git repository is initialized on branch `main` with `.env*`, `.next`, and `node_modules` excluded via `.gitignore`.

1. Create a **Private** repository on GitHub (e.g., `fitplan-v4-pwa`).
2. Add the remote and push from your project directory:
   ```bash
   git remote add origin https://github.com/<your-username>/fitplan-v4-pwa.git
   git push -u origin main
   ```

---

## 2. Configure Supabase (Database, Auth & Private Storage)

1. Sign in to [Supabase](https://supabase.com/dashboard) and create a new project.
2. Open **SQL Editor → New Query** and run in order:
   1. `supabase/migrations/20261126000001_initial_schema.sql`
   2. `supabase/migrations/20261126000002_seed_catalog.sql`
   3. `supabase/migrations/20261126000003_harden_handle_new_user.sql`
   4. `supabase/migrations/20261206000001_expand_exercise_library.sql`
3. Verify in **Database → Tables** that all 26 tables exist with **RLS enabled**, and in **Storage → Buckets** that `progress-photos` is **Private** (`Public: false`).
4. Open **Project Settings → API Keys** and copy:
   - **Project URL** (`https://<project-ref>.supabase.co`)
   - **Publishable key** (`sb_publishable_...`)
5. For local testing (optional), create `.env.local` (never committed to git) with:
   ```env
   NEXT_PUBLIC_SUPABASE_URL=https://<project-ref>.supabase.co
   NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=sb_publishable_...
   NEXT_PUBLIC_APP_URL=http://localhost:3000
   ```
   Verify locally with `npm run verify:cloud`.

---

## 3. Deploy to Vercel

1. Sign in to [Vercel](https://vercel.com) and click **Add New → Project**.
2. Connect your GitHub account and import your private `fitplan-v4-pwa` repository.
3. Under **Environment Variables**, add:
   - `NEXT_PUBLIC_SUPABASE_URL` = `https://<project-ref>.supabase.co`
   - `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` = `sb_publishable_...`
   - `NEXT_PUBLIC_APP_URL` = `https://<your-project>.vercel.app` (update after first deploy if domain changes)
   - *(Optional, server-only — do NOT add `NEXT_PUBLIC_`)* `SUPABASE_SECRET_KEY` = `sb_secret_...` (enables permanent user deletion via `/api/account/delete`)
4. Click **Deploy**.
5. Verify `/api/health` returns `{"status":"ok","supabaseConfigured":true,"supabaseKeyFormat":"publishable"}`.

---

## 4. Configure Production Auth Redirect URLs

In **Supabase Dashboard → Authentication → URL Configuration**:
- **Site URL**: `https://<your-project>.vercel.app`
- **Redirect URLs**:
  - `https://<your-project>.vercel.app/auth/callback`
  - `https://<your-project>.vercel.app/**`
  - `http://localhost:3000/auth/callback` (if testing locally)

Under **Authentication → Providers**:
- Ensure **Email** sign-up & email confirmations are enabled.
- *(Optional)* Enable **Google** OAuth with your Google Cloud OAuth Client ID/Secret and Supabase callback URL.

---

## 5. Production Verification Checklist

After deployment, verify:
- [ ] **Account Lifecycle**: Sign up Test Account A, verify confirmation email, sign out, test Forgot Password recovery flow (`/auth/forgot-password` → `/auth/reset-password`).
- [ ] **Data Isolation**: Sign up Test Account B; confirm Account B cannot view Account A's meals, workouts, measurements, or photos.
- [ ] **Cross-Device Sync**: Log a meal & workout on desktop, refresh on mobile signed into the same account, and confirm records match without duplicates.
- [ ] **Offline-to-Online Sync**: Turn on Airplane Mode / Chrome Offline, log a meal and workout, restore network connectivity, and confirm queued records sync automatically without duplicates.
- [ ] **Private Progress Photos**: Upload a progress photo in `/progress`, confirm it loads via a time-limited signed URL for the owner and returns unauthorized if accessed without the owner's session.
- [ ] **V4 Backup Migration**: In **Profile → Import V3/V4 JSON**, import an existing FITPLAN V4 backup into the authenticated account and verify records appear and sync.
- [ ] **PWA Install**: Install on Android Chrome (*Install app*) and iOS Safari (*Share → Add to Home Screen*).
- [ ] **Security Audit**: Check `/api/health` and browser DevTools Network/Sources to verify only `sb_publishable_...` is sent to the client and no `sb_secret_` / `service_role` key is exposed.
