-- Optional starting schema for per-user AURA cloud persistence.
-- Run in Supabase SQL Editor. Enable Supabase Auth before using this table.
create table if not exists public.aura_user_data (
  user_id uuid primary key references auth.users(id) on delete cascade,
  data jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);
alter table public.aura_user_data enable row level security;
drop policy if exists "Users can read own AURA data" on public.aura_user_data;
create policy "Users can read own AURA data" on public.aura_user_data for select using (auth.uid() = user_id);
drop policy if exists "Users can insert own AURA data" on public.aura_user_data;
create policy "Users can insert own AURA data" on public.aura_user_data for insert with check (auth.uid() = user_id);
drop policy if exists "Users can update own AURA data" on public.aura_user_data;
create policy "Users can update own AURA data" on public.aura_user_data for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
