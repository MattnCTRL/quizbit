-- ============================================================================
-- Quizbit schema for the shared Nublear Supabase project.
-- Everything is namespaced with `quizbit_` so it never collides with other
-- tables. Profiles are created client-side after sign-up (no triggers are added
-- to the shared auth.users table). Run this in the Supabase SQL editor or via
-- `supabase db push`.
-- ============================================================================

-- ---- Profiles --------------------------------------------------------------
create table if not exists public.quizbit_profiles (
  id         uuid primary key references auth.users (id) on delete cascade,
  username   text not null unique,
  created_at timestamptz not null default now(),
  constraint quizbit_username_format check (username ~ '^[A-Za-z0-9_]{3,20}$')
);

alter table public.quizbit_profiles enable row level security;

drop policy if exists "quizbit_profiles_select_own" on public.quizbit_profiles;
create policy "quizbit_profiles_select_own"
  on public.quizbit_profiles for select
  using (auth.uid() = id);

drop policy if exists "quizbit_profiles_insert_own" on public.quizbit_profiles;
create policy "quizbit_profiles_insert_own"
  on public.quizbit_profiles for insert
  with check (auth.uid() = id);

drop policy if exists "quizbit_profiles_update_own" on public.quizbit_profiles;
create policy "quizbit_profiles_update_own"
  on public.quizbit_profiles for update
  using (auth.uid() = id)
  with check (auth.uid() = id);

-- ---- Runs (one row per completed game) -------------------------------------
create table if not exists public.quizbit_runs (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references auth.users (id) on delete cascade,
  mode        text not null,
  language    text not null,
  score       integer not null default 0,
  correct     integer not null default 0,
  total       integer not null default 0,
  best_streak integer not null default 0,
  accuracy    real    not null default 0,
  duration_ms integer not null default 0,
  rank_title  text,
  created_at  timestamptz not null default now()
);

alter table public.quizbit_runs enable row level security;

create index if not exists quizbit_runs_user_idx  on public.quizbit_runs (user_id);
create index if not exists quizbit_runs_score_idx on public.quizbit_runs (score desc);

drop policy if exists "quizbit_runs_select_own" on public.quizbit_runs;
create policy "quizbit_runs_select_own"
  on public.quizbit_runs for select
  using (auth.uid() = user_id);

drop policy if exists "quizbit_runs_insert_own" on public.quizbit_runs;
create policy "quizbit_runs_insert_own"
  on public.quizbit_runs for insert
  with check (auth.uid() = user_id);

-- ---- Username availability check (callable before sign-up) ------------------
create or replace function public.quizbit_is_username_available(name text)
returns boolean
language sql
security definer
set search_path = public
stable
as $$
  select not exists (
    select 1 from public.quizbit_profiles where lower(username) = lower(name)
  );
$$;

grant execute on function public.quizbit_is_username_available(text)
  to anon, authenticated;

-- ---- Public leaderboard / career-stats view --------------------------------
-- Owner-privileged view: aggregates across all players but exposes ONLY the
-- username and score totals (never email or any auth data).
create or replace view public.quizbit_leaderboard as
  select
    p.username,
    coalesce(sum(r.score), 0)::bigint    as lifetime_score,
    coalesce(max(r.score), 0)::integer   as best_score,
    count(r.id)::integer                 as games_played,
    max(r.created_at)                    as last_played
  from public.quizbit_profiles p
  left join public.quizbit_runs r on r.user_id = p.id
  group by p.username;

grant select on public.quizbit_leaderboard to anon, authenticated;
