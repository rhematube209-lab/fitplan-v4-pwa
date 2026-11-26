-- Run once in the SQL editor of YOUR project. No public read access.
create table if not exists public.fitplan_backups (
  user_id uuid primary key references auth.users(id) on delete cascade,
  payload jsonb not null,
  includes_photos boolean not null default false,
  updated_at timestamptz not null default now()
);
alter table public.fitplan_backups enable row level security;
revoke all on public.fitplan_backups from anon, authenticated;
grant select, insert, update on public.fitplan_backups to authenticated;
create policy "Read own backup" on public.fitplan_backups for select to authenticated using ((select auth.uid())=user_id);
create policy "Insert own backup" on public.fitplan_backups for insert to authenticated with check ((select auth.uid())=user_id);
create policy "Update own backup" on public.fitplan_backups for update to authenticated using ((select auth.uid())=user_id) with check ((select auth.uid())=user_id);
