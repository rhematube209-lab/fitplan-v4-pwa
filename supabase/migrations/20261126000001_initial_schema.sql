-- FITPLAN Full-Stack Database Schema & Row Level Security
-- Compatible with Supabase PostgreSQL 15+

create extension if not exists "pgcrypto";

-- Shared updated_at trigger
create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- 1. Profiles
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text,
  full_name text not null default '',
  age integer check (age between 13 and 120),
  sex text check (sex in ('male', 'female', 'other')),
  height_cm numeric(5,2) check (height_cm between 80 and 260),
  starting_weight_kg numeric(5,2) check (starting_weight_kg between 25 and 350),
  current_weight_kg numeric(5,2) check (current_weight_kg between 25 and 350),
  onboarding_completed boolean not null default false,
  timezone text not null default 'UTC',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 2. Fitness Goals
create table if not exists public.fitness_goals (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references auth.users(id) on delete cascade,
  objective text not null default 'recomposition' check (objective in ('lose_fat', 'build_muscle', 'recomposition', 'maintain', 'endurance')),
  experience text not null default 'beginner' check (experience in ('beginner', 'intermediate', 'advanced')),
  activity_level text not null default 'sedentary' check (activity_level in ('sedentary', 'lightly_active', 'moderately_active', 'very_active')),
  target_weight_kg numeric(5,2) not null default 95 check (target_weight_kg between 25 and 350),
  gym_days_per_week integer not null default 5 check (gym_days_per_week between 1 and 7),
  available_days integer[] not null default '{1,2,3,4,5}',
  program_weeks integer not null default 16 check (program_weeks between 1 and 104),
  daily_calories integer not null default 2450 check (daily_calories between 1000 and 8000),
  daily_protein_g integer not null default 185 check (daily_protein_g between 20 and 500),
  daily_carbs_g integer not null default 259 check (daily_carbs_g between 0 and 1200),
  daily_fat_g integer not null default 75 check (daily_fat_g between 10 and 400),
  daily_water_ml integer not null default 3000 check (daily_water_ml between 500 and 10000),
  sleep_target_hours numeric(3,1) not null default 8.0 check (sleep_target_hours between 4 and 14),
  daily_steps_target integer not null default 6000 check (daily_steps_target between 1000 and 50000),
  manual_macro_override boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 3. User Preferences
create table if not exists public.user_preferences (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references auth.users(id) on delete cascade,
  theme text not null default 'system' check (theme in ('light', 'dark', 'system')),
  weight_unit text not null default 'kg' check (weight_unit in ('kg', 'lb')),
  length_unit text not null default 'cm' check (length_unit in ('cm', 'in')),
  volume_unit text not null default 'ml' check (volume_unit in ('ml', 'oz')),
  meal_schedule_type text not null default 'two_meals_shake' check (meal_schedule_type in ('two_meals', 'two_meals_shake', 'three_meals', 'four_meals', 'custom')),
  preferred_workout_time text not null default '18:00',
  meal_times jsonb not null default '["12:00","20:00"]'::jsonb,
  bed_time text not null default '01:00',
  wake_time text not null default '09:00',
  dietary_preferences text[] not null default '{}',
  notification_settings jsonb not null default '{"enabled":false,"workoutReminder":false,"mealReminder":false,"waterReminder":false,"sleepReminder":false,"weeklyReport":false}'::jsonb,
  privacy_settings jsonb not null default '{"includePhotosInBackups":false,"localEncryptionNote":true}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 4. Foods (Global catalog)
create table if not exists public.foods (
  id text primary key,
  name text not null,
  category text not null,
  is_ethiopian boolean not null default false,
  prep_state text not null default 'cooked' check (prep_state in ('raw', 'dry', 'cooked', 'prepared', 'ready')),
  unit_basis text not null default '100g' check (unit_basis in ('100g', '100ml')),
  serving_label text not null default '100 g',
  serving_grams numeric(7,2) not null default 100,
  calories_per_100 numeric(8,2) not null,
  protein_per_100 numeric(8,2) not null,
  carbs_per_100 numeric(8,2) not null,
  fat_per_100 numeric(8,2) not null,
  fiber_per_100 numeric(8,2),
  is_estimate boolean not null default true,
  is_lab_verified boolean not null default false,
  notes text,
  estimated_etb_per_kg numeric(8,2),
  created_at timestamptz not null default now()
);

-- 5. Custom Foods (User-owned)
create table if not exists public.custom_foods (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  category text not null default 'Custom',
  is_ethiopian boolean not null default false,
  prep_state text not null default 'prepared' check (prep_state in ('raw', 'dry', 'cooked', 'prepared', 'ready')),
  unit_basis text not null default '100g' check (unit_basis in ('100g', '100ml')),
  serving_label text not null default '100 g',
  serving_grams numeric(7,2) not null default 100,
  calories_per_100 numeric(8,2) not null,
  protein_per_100 numeric(8,2) not null,
  carbs_per_100 numeric(8,2) not null,
  fat_per_100 numeric(8,2) not null,
  fiber_per_100 numeric(8,2),
  is_estimate boolean not null default false,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 6. Meals
create table if not exists public.meals (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  category text not null default 'meal' check (category in ('breakfast', 'lunch', 'dinner', 'snack', 'shake', 'meal')),
  logged_date date not null,
  logged_time text not null,
  total_calories numeric(8,2),
  total_protein_g numeric(8,2),
  total_carbs_g numeric(8,2),
  total_fat_g numeric(8,2),
  total_fiber_g numeric(8,2),
  notes text,
  client_id text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 7. Meal Items
create table if not exists public.meal_items (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  meal_id uuid not null references public.meals(id) on delete cascade,
  food_id text,
  food_name text not null,
  quantity numeric(8,2) not null,
  unit text not null default 'g' check (unit in ('g', 'ml', 'serving')),
  grams_equivalent numeric(8,2) not null,
  calories numeric(8,2),
  protein_g numeric(8,2),
  carbs_g numeric(8,2),
  fat_g numeric(8,2),
  fiber_g numeric(8,2),
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

-- 8. Meal Presets
create table if not exists public.meal_presets (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  category text not null default 'meal',
  items jsonb not null default '[]'::jsonb,
  calories numeric(8,2),
  protein_g numeric(8,2),
  carbs_g numeric(8,2),
  fat_g numeric(8,2),
  fiber_g numeric(8,2),
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 9. Meal Plans
create table if not exists public.meal_plans (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  schedule_type text not null default 'two_meals_shake',
  is_active boolean not null default true,
  weekly_plan jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 10. Exercises (Global library + optional user custom exercises)
create table if not exists public.exercises (
  id text primary key,
  user_id uuid references auth.users(id) on delete cascade,
  is_system boolean not null default true,
  name text not null,
  muscle_group text not null,
  secondary_muscles text[] not null default '{}',
  equipment text not null,
  difficulty text not null default 'beginner' check (difficulty in ('beginner', 'intermediate', 'advanced')),
  instructions text not null,
  common_mistakes text[] not null default '{}',
  alternatives text[] not null default '{}',
  video_search_query text,
  created_at timestamptz not null default now()
);

-- 11. Workout Programs
create table if not exists public.workout_programs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  description text,
  weeks integer not null default 16,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 12. Workout Days
create table if not exists public.workout_days (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  program_id uuid not null references public.workout_programs(id) on delete cascade,
  day_index integer not null check (day_index between 0 and 6),
  short_label text not null,
  day_name text not null,
  title text not null,
  focus text not null default '',
  estimated_duration text not null default '45–65 min',
  is_rest_day boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 13. Workout Exercises
create table if not exists public.workout_exercises (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  workout_day_id uuid not null references public.workout_days(id) on delete cascade,
  exercise_id text,
  exercise_name text not null,
  target_sets integer not null default 3,
  target_reps text not null default '10',
  rest_seconds integer not null default 90,
  notes text,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 14. Workout Sessions
create table if not exists public.workout_sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  workout_day_id uuid references public.workout_days(id) on delete set null,
  name text not null,
  session_date date not null,
  session_time text not null,
  duration_minutes numeric(6,1),
  status text not null default 'completed' check (status in ('in_progress', 'paused', 'completed')),
  total_volume_kg numeric(10,2) not null default 0,
  notes text,
  started_at timestamptz,
  completed_at timestamptz,
  client_id text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 15. Workout Sets
create table if not exists public.workout_sets (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  session_id uuid not null references public.workout_sessions(id) on delete cascade,
  exercise_id text,
  exercise_name text not null,
  set_number integer not null default 1,
  set_type text not null default 'working' check (set_type in ('warmup', 'working')),
  reps integer,
  weight_kg numeric(7,2),
  duration_seconds integer,
  completed boolean not null default true,
  notes text,
  created_at timestamptz not null default now()
);

-- 16. Weight Logs
create table if not exists public.weight_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  logged_date date not null,
  weight_kg numeric(5,2) not null check (weight_kg between 25 and 350),
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique(user_id, logged_date)
);

-- 17. Body Measurements
create table if not exists public.body_measurements (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  logged_date date not null,
  waist_cm numeric(5,2),
  chest_cm numeric(5,2),
  arm_cm numeric(5,2),
  shoulders_cm numeric(5,2),
  hips_cm numeric(5,2),
  thigh_cm numeric(5,2),
  body_fat_pct numeric(4,1),
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique(user_id, logged_date)
);

-- 18. Progress Photos
create table if not exists public.progress_photos (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  photo_date date not null,
  angle text not null check (angle in ('Front', 'Side', 'Back')),
  storage_path text not null,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique(user_id, photo_date, angle)
);

-- 19. Water Logs
create table if not exists public.water_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  logged_date date not null,
  amount_ml integer not null check (amount_ml between 0 and 15000),
  logged_time text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 20. Sleep Logs
create table if not exists public.sleep_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  logged_date date not null,
  bed_time text,
  wake_time text,
  duration_hours numeric(4,2) not null check (duration_hours between 0 and 24),
  quality integer check (quality between 1 and 5),
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique(user_id, logged_date)
);

-- 21. Step Logs
create table if not exists public.step_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  logged_date date not null,
  steps integer not null check (steps between 0 and 200000),
  is_recovery_day boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique(user_id, logged_date)
);

-- 22. Habits
create table if not exists public.habits (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  sort_order integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 23. Habit Logs
create table if not exists public.habit_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  habit_id uuid not null references public.habits(id) on delete cascade,
  logged_date date not null,
  completed boolean not null default true,
  created_at timestamptz not null default now(),
  unique(habit_id, logged_date)
);

-- 24. Shopping Lists
create table if not exists public.shopping_lists (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  week_start date not null,
  title text not null default 'Weekly Grocery List',
  budget_etb numeric(10,2),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique(user_id, week_start)
);

-- 25. Shopping Items
create table if not exists public.shopping_items (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  shopping_list_id uuid not null references public.shopping_lists(id) on delete cascade,
  name text not null,
  quantity text not null,
  category text not null default 'Other',
  purchased boolean not null default false,
  estimated_price_etb numeric(10,2),
  is_custom boolean not null default false,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 26. Notifications
create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  kind text not null check (kind in ('workout', 'meal', 'water', 'sleep', 'weekly_report', 'system')),
  title text not null,
  body text not null,
  read boolean not null default false,
  scheduled_for timestamptz,
  created_at timestamptz not null default now()
);

-- Indexes for fast per-user date queries & foreign keys
create index if not exists idx_custom_foods_user on public.custom_foods(user_id);
create index if not exists idx_meals_user_date on public.meals(user_id, logged_date);
create index if not exists idx_meal_items_meal on public.meal_items(meal_id);
create index if not exists idx_meal_items_user on public.meal_items(user_id);
create index if not exists idx_meal_presets_user on public.meal_presets(user_id);
create index if not exists idx_meal_plans_user on public.meal_plans(user_id);
create index if not exists idx_exercises_user on public.exercises(user_id);
create index if not exists idx_workout_programs_user on public.workout_programs(user_id);
create index if not exists idx_workout_days_program on public.workout_days(program_id);
create index if not exists idx_workout_days_user on public.workout_days(user_id);
create index if not exists idx_workout_exercises_day on public.workout_exercises(workout_day_id);
create index if not exists idx_workout_exercises_user on public.workout_exercises(user_id);
create index if not exists idx_sessions_user_date on public.workout_sessions(user_id, session_date);
create index if not exists idx_sessions_day on public.workout_sessions(workout_day_id);
create index if not exists idx_sets_session on public.workout_sets(session_id);
create index if not exists idx_sets_user_exercise on public.workout_sets(user_id, exercise_name);
create index if not exists idx_weight_user_date on public.weight_logs(user_id, logged_date);
create index if not exists idx_meas_user_date on public.body_measurements(user_id, logged_date);
create index if not exists idx_water_user_date on public.water_logs(user_id, logged_date);
create index if not exists idx_sleep_user_date on public.sleep_logs(user_id, logged_date);
create index if not exists idx_steps_user_date on public.step_logs(user_id, logged_date);
create index if not exists idx_habits_user on public.habits(user_id);
create index if not exists idx_habit_logs_user_date on public.habit_logs(user_id, logged_date);
create index if not exists idx_shopping_items_list on public.shopping_items(shopping_list_id);
create index if not exists idx_shopping_items_user on public.shopping_items(user_id);
create index if not exists idx_notifications_user on public.notifications(user_id);

-- Updated_at triggers
do $$
declare
  t text;
  trg_name text;
begin
  foreach t in array array[
    'profiles','fitness_goals','user_preferences','custom_foods','meals',
    'meal_presets','meal_plans','workout_programs','workout_days',
    'workout_exercises','workout_sessions','weight_logs','body_measurements',
    'progress_photos','water_logs','sleep_logs','step_logs','habits',
    'shopping_lists','shopping_items'
  ]
  loop
    trg_name := format('trg_%s_updated_at', t);
    if not exists (
      select 1 from pg_trigger
      where tgname = trg_name
        and tgrelid = format('public.%I', t)::regclass
    ) then
      execute format('create trigger %I before update on public.%I for each row execute function public.set_updated_at()', trg_name, t);
    end if;
  end loop;
end $$;

-- Auto-create profile, fitness_goals, and preferences when a new auth user signs up
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, email, full_name)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data ->> 'full_name', '')
  )
  on conflict (id) do nothing;

  insert into public.fitness_goals (user_id)
  values (new.id)
  on conflict (user_id) do nothing;

  insert into public.user_preferences (user_id)
  values (new.id)
  on conflict (user_id) do nothing;

  return new;
end;
$$;

do $$
begin
  if not exists (
    select 1 from pg_trigger
    where tgname = 'on_auth_user_created'
      and tgrelid = 'auth.users'::regclass
  ) then
    create trigger on_auth_user_created
      after insert on auth.users
      for each row execute function public.handle_new_user();
  end if;
end $$;

-- Enable Row Level Security on all tables
alter table public.profiles enable row level security;
alter table public.fitness_goals enable row level security;
alter table public.user_preferences enable row level security;
alter table public.foods enable row level security;
alter table public.custom_foods enable row level security;
alter table public.meals enable row level security;
alter table public.meal_items enable row level security;
alter table public.meal_presets enable row level security;
alter table public.meal_plans enable row level security;
alter table public.exercises enable row level security;
alter table public.workout_programs enable row level security;
alter table public.workout_days enable row level security;
alter table public.workout_exercises enable row level security;
alter table public.workout_sessions enable row level security;
alter table public.workout_sets enable row level security;
alter table public.weight_logs enable row level security;
alter table public.body_measurements enable row level security;
alter table public.progress_photos enable row level security;
alter table public.water_logs enable row level security;
alter table public.sleep_logs enable row level security;
alter table public.step_logs enable row level security;
alter table public.habits enable row level security;
alter table public.habit_logs enable row level security;
alter table public.shopping_lists enable row level security;
alter table public.shopping_items enable row level security;
alter table public.notifications enable row level security;

-- Explicit Data API grants
grant select on public.foods, public.exercises to anon, authenticated;
grant insert, update, delete on public.exercises to authenticated;
grant select, insert, update, delete on
  public.profiles,
  public.fitness_goals,
  public.user_preferences,
  public.custom_foods,
  public.meals,
  public.meal_items,
  public.meal_presets,
  public.meal_plans,
  public.workout_programs,
  public.workout_days,
  public.workout_exercises,
  public.workout_sessions,
  public.workout_sets,
  public.weight_logs,
  public.body_measurements,
  public.progress_photos,
  public.water_logs,
  public.sleep_logs,
  public.step_logs,
  public.habits,
  public.habit_logs,
  public.shopping_lists,
  public.shopping_items,
  public.notifications
to authenticated;

-- Policies for profiles (id = (select auth.uid()))
create policy "Users select own profile" on public.profiles for select to authenticated using ((select auth.uid()) = id);
create policy "Users insert own profile" on public.profiles for insert to authenticated with check ((select auth.uid()) = id);
create policy "Users update own profile" on public.profiles for update to authenticated using ((select auth.uid()) = id) with check ((select auth.uid()) = id);
create policy "Users delete own profile" on public.profiles for delete to authenticated using ((select auth.uid()) = id);

-- Policies for shared food catalog (read-only for users)
create policy "Authenticated users read food catalog" on public.foods for select to authenticated, anon using (true);

-- Policies for exercises (system exercises readable by all; custom exercises owned by user)
create policy "Users read system or own exercises" on public.exercises for select to authenticated, anon using (is_system = true or (select auth.uid()) = user_id);
create policy "Users insert own exercises" on public.exercises for insert to authenticated with check ((select auth.uid()) = user_id and is_system = false);
create policy "Users update own exercises" on public.exercises for update to authenticated using ((select auth.uid()) = user_id and is_system = false) with check ((select auth.uid()) = user_id and is_system = false);
create policy "Users delete own exercises" on public.exercises for delete to authenticated using ((select auth.uid()) = user_id and is_system = false);

-- Policies for all user_id owned tables
do $$
declare
  t text;
begin
  foreach t in array array[
    'fitness_goals','user_preferences','custom_foods','meals','meal_items',
    'meal_presets','meal_plans','workout_programs','workout_days',
    'workout_exercises','workout_sessions','workout_sets','weight_logs',
    'body_measurements','progress_photos','water_logs','sleep_logs',
    'step_logs','habits','habit_logs','shopping_lists','shopping_items',
    'notifications'
  ]
  loop
    execute format('create policy "Users select own %1$s" on public.%1$I for select to authenticated using ((select auth.uid()) = user_id)', t);
    execute format('create policy "Users insert own %1$s" on public.%1$I for insert to authenticated with check ((select auth.uid()) = user_id)', t);
    execute format('create policy "Users update own %1$s" on public.%1$I for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id)', t);
    execute format('create policy "Users delete own %1$s" on public.%1$I for delete to authenticated using ((select auth.uid()) = user_id)', t);
  end loop;
end $$;

-- Private Supabase Storage bucket for personal progress photos
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'progress-photos',
  'progress-photos',
  false,
  5242880,
  array['image/jpeg', 'image/png', 'image/webp']
)
on conflict (id) do update set public = false;

-- Storage RLS: users may only access files under <auth.uid()>/...
create policy "Users read own progress photos"
  on storage.objects for select to authenticated
  using (bucket_id = 'progress-photos' and (storage.foldername(name))[1] = (select auth.uid())::text);

create policy "Users upload own progress photos"
  on storage.objects for insert to authenticated
  with check (bucket_id = 'progress-photos' and (storage.foldername(name))[1] = (select auth.uid())::text);

create policy "Users update own progress photos"
  on storage.objects for update to authenticated
  using (bucket_id = 'progress-photos' and (storage.foldername(name))[1] = (select auth.uid())::text)
  with check (bucket_id = 'progress-photos' and (storage.foldername(name))[1] = (select auth.uid())::text);

create policy "Users delete own progress photos"
  on storage.objects for delete to authenticated
  using (bucket_id = 'progress-photos' and (storage.foldername(name))[1] = (select auth.uid())::text);
