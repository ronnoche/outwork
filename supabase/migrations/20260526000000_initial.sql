-- Outwork: profiles + fitness data (per authenticated user)

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  height_cm numeric,
  age integer,
  sex text check (sex in ('male', 'female')),
  activity_level text check (
    activity_level in ('sedentary', 'light', 'moderate', 'active', 'very_active')
  ),
  calorie_target integer,
  weight_unit text not null default 'lbs' check (weight_unit in ('kg', 'lbs')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.weight_entries (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  weight numeric not null,
  note text,
  recorded_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);

create table public.workout_sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  started_at timestamptz not null default now(),
  duration integer,
  notes text,
  created_at timestamptz not null default now()
);

create table public.exercise_entries (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  workout_session_id uuid not null references public.workout_sessions (id) on delete cascade,
  exercise_name text not null,
  sets integer not null,
  reps integer not null,
  weight numeric not null,
  notes text,
  created_at timestamptz not null default now()
);

create index weight_entries_user_recorded_idx on public.weight_entries (user_id, recorded_at desc);
create index workout_sessions_user_started_idx on public.workout_sessions (user_id, started_at desc);
create index exercise_entries_session_idx on public.exercise_entries (workout_session_id);

alter table public.profiles enable row level security;
alter table public.weight_entries enable row level security;
alter table public.workout_sessions enable row level security;
alter table public.exercise_entries enable row level security;

create policy "profiles_select_own" on public.profiles for select using (auth.uid() = id);
create policy "profiles_insert_own" on public.profiles for insert with check (auth.uid() = id);
create policy "profiles_update_own" on public.profiles for update using (auth.uid() = id);

create policy "weight_entries_all_own" on public.weight_entries for all using (auth.uid() = user_id);
create policy "workout_sessions_all_own" on public.workout_sessions for all using (auth.uid() = user_id);
create policy "exercise_entries_all_own" on public.exercise_entries for all using (auth.uid() = user_id);

-- Auto-create profile row on signup
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = ''
as $$
begin
  insert into public.profiles (id, weight_unit)
  values (new.id, 'lbs');
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger profiles_updated_at
  before update on public.profiles
  for each row execute procedure public.set_updated_at();
