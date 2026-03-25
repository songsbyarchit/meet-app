-- Meet App — Supabase Database Schema
-- Run this in the Supabase SQL editor to set up the database.

-- Enable RLS
alter table if exists public.profiles enable row level security;
alter table if exists public.friends enable row level security;
alter table if exists public.event_interests enable row level security;

-- ─── Profiles ────────────────────────────────────────────────────────────────
create table if not exists public.profiles (
  id uuid references auth.users on delete cascade primary key,
  email text not null,
  full_name text not null default '',
  avatar_url text,
  city text,
  google_calendar_connected boolean not null default false,
  created_at timestamptz not null default now()
);

-- Auto-create profile on sign-up
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, email, full_name, avatar_url)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data->>'full_name', ''),
    new.raw_user_meta_data->>'avatar_url'
  );
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- RLS Policies for profiles
create policy "Users can view all profiles" on public.profiles
  for select using (true);

create policy "Users can update own profile" on public.profiles
  for update using (auth.uid() = id);

-- ─── Friends ─────────────────────────────────────────────────────────────────
create table if not exists public.friends (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.profiles(id) on delete cascade not null,
  friend_id uuid references public.profiles(id) on delete cascade not null,
  status text not null default 'pending' check (status in ('pending', 'accepted')),
  created_at timestamptz not null default now(),
  unique(user_id, friend_id)
);

-- RLS Policies for friends
create policy "Users can view their own friend rows" on public.friends
  for select using (auth.uid() = user_id or auth.uid() = friend_id);

create policy "Users can insert friend requests" on public.friends
  for insert with check (auth.uid() = user_id);

create policy "Users can update friend requests they received" on public.friends
  for update using (auth.uid() = friend_id);

-- ─── Event Interests ─────────────────────────────────────────────────────────
create table if not exists public.event_interests (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.profiles(id) on delete cascade not null,
  event_id text not null,
  status text not null check (status in ('interested', 'skipped')),
  created_at timestamptz not null default now(),
  unique(user_id, event_id)
);

-- RLS Policies for event_interests
create policy "Users can view their own interests" on public.event_interests
  for select using (auth.uid() = user_id);

create policy "Users can insert their own interests" on public.event_interests
  for insert with check (auth.uid() = user_id);

create policy "Users can update their own interests" on public.event_interests
  for update using (auth.uid() = user_id);

-- Friends can see whether peers are interested in events (for availability matching)
create policy "Friends can view each other interests" on public.event_interests
  for select using (
    auth.uid() = user_id or
    exists (
      select 1 from public.friends
      where status = 'accepted'
        and ((user_id = auth.uid() and friend_id = event_interests.user_id)
          or (friend_id = auth.uid() and user_id = event_interests.user_id))
    )
  );
