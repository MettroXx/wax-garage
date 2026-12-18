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
