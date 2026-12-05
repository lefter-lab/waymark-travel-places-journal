create table public.places (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  name text not null check (char_length(btrim(name)) >= 2),
  country text not null check (char_length(btrim(country)) > 0),
  city text not null default '',
  status text not null check (status in ('visited', 'planned', 'dream')),
  date date,
  notes text not null default '',
  latitude double precision check (latitude between -90 and 90),
  longitude double precision check (longitude between -180 and 180),
  created_at timestamptz not null default now(),
  check ((latitude is null) = (longitude is null))
);
alter table public.places enable row level security;
grant select, insert, update, delete on public.places to authenticated;
create policy places_select on public.places for select to authenticated using ((select auth.uid()) = owner_id);
create policy places_insert on public.places for insert to authenticated with check ((select auth.uid()) = owner_id);
create policy places_update on public.places for update to authenticated using ((select auth.uid()) = owner_id) with check ((select auth.uid()) = owner_id);
create policy places_delete on public.places for delete to authenticated using ((select auth.uid()) = owner_id);
