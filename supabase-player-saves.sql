create table if not exists public.player_saves (
  user_id uuid primary key references auth.users(id) on delete cascade,
  username text,
  avatar_url text,
  collection jsonb not null default '{}'::jsonb,
  drops_count integer not null default 1 check (drops_count >= 0 and drops_count <= 10),
  last_drop_timestamp bigint not null default 0,
  missions_state jsonb not null default '{}'::jsonb,
  pity_counter integer not null default 0,
  updated_at timestamptz not null default timezone('utc', now())
);

-- Colonnes envoyées par app.js (migration sûre pour une table déjà créée)
alter table public.player_saves add column if not exists username text;
alter table public.player_saves add column if not exists avatar_url text;
alter table public.player_saves add column if not exists collection jsonb not null default '{}'::jsonb;
alter table public.player_saves add column if not exists drops_count integer not null default 1;
alter table public.player_saves add column if not exists last_drop_timestamp bigint not null default 0;
alter table public.player_saves add column if not exists missions_state jsonb not null default '{}'::jsonb;
alter table public.player_saves add column if not exists pity_counter integer not null default 0;
alter table public.player_saves add column if not exists updated_at timestamptz not null default timezone('utc', now());

alter table public.player_saves
  add column if not exists credits integer not null default 0;
alter table public.player_saves
  add column if not exists daily_streak integer not null default 0;
alter table public.player_saves
  add column if not exists last_daily_claim date;
alter table public.player_saves
  add column if not exists daily_state jsonb not null default '{}'::jsonb;
alter table public.player_saves
  add column if not exists extra_missions jsonb not null default '{}'::jsonb;
alter table public.player_saves
  add column if not exists albums_claimed jsonb not null default '[]'::jsonb;
alter table public.player_saves
  add column if not exists duel_state jsonb not null default '{}'::jsonb;
alter table public.player_saves
  add column if not exists sold_count integer not null default 0;
alter table public.player_saves
  add column if not exists fused_count integer not null default 0;
alter table public.player_saves
  add column if not exists booster_inventory jsonb not null default '{}'::jsonb;

-- Autorisations PostgREST : RLS reste la sécurité finale.
grant usage on schema public to anon, authenticated;
grant select, insert, update, delete on table public.player_saves to authenticated;
grant select on table public.player_saves to anon;
grant usage, select on all sequences in schema public to authenticated;

alter table public.player_saves enable row level security;

drop policy if exists "Players can read their own save" on public.player_saves;
create policy "Players can read their own save"
  on public.player_saves
  for select
  using (auth.uid() = user_id);

drop policy if exists "Players can insert their own save" on public.player_saves;
create policy "Players can insert their own save"
  on public.player_saves
  for insert
  with check (auth.uid() = user_id);

drop policy if exists "Players can update their own save" on public.player_saves;
create policy "Players can update their own save"
  on public.player_saves
  for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "Players can delete their own save" on public.player_saves;
create policy "Players can delete their own save"
  on public.player_saves
  for delete
  using (auth.uid() = user_id);

create table if not exists public.activity_feed (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  username text not null,
  avatar_url text,
  car_id text,
  car_name text,
  rarity text,
  holo boolean not null default false,
  created_at timestamptz not null default timezone('utc', now())
);
alter table public.activity_feed enable row level security;
grant select, insert on table public.activity_feed to authenticated;
drop policy if exists "Activity readable by authenticated users" on public.activity_feed;
create policy "Activity readable by authenticated users"
  on public.activity_feed for select to authenticated using (true);
drop policy if exists "Players insert own activity" on public.activity_feed;
create policy "Players insert own activity"
  on public.activity_feed for insert to authenticated with check (auth.uid() = user_id);

create table if not exists public.trades (
  id bigint generated always as identity primary key,
  from_user_id uuid not null references auth.users(id) on delete cascade,
  to_user_id uuid not null references auth.users(id) on delete cascade,
  offered_card_id text not null,
  requested_card_id text not null,
  status text not null default 'pending' check (status in ('pending','accepted','declined')),
  created_at timestamptz not null default timezone('utc', now())
);
alter table public.trades enable row level security;
grant select, insert, update on table public.trades to authenticated;
drop policy if exists "Trade participants read" on public.trades;
create policy "Trade participants read"
  on public.trades for select to authenticated
  using (auth.uid() = from_user_id or auth.uid() = to_user_id);
drop policy if exists "Players create trade" on public.trades;
create policy "Players create trade"
  on public.trades for insert to authenticated
  with check (auth.uid() = from_user_id);
drop policy if exists "Recipients update trade" on public.trades;
create policy "Recipients update trade"
  on public.trades for update to authenticated
  using (auth.uid() = to_user_id)
  with check (auth.uid() = to_user_id);

create or replace view public.leaderboard as
select
  ps.user_id,
  ps.username,
  ps.avatar_url,
  ps.collection,
  ps.credits
from public.player_saves ps;

grant select on public.leaderboard to authenticated;
