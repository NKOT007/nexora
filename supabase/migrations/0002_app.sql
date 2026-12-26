create table if not exists public.events (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null check (char_length(title) between 1 and 180),
  starts_at timestamptz not null,
  place text check (place is null or char_length(place) <= 200),
  created_at timestamptz not null default now()
);
alter table public.events enable row level security;
create policy "events_own" on public.events for all to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);
alter table public.reminders add column if not exists event_id uuid references public.events(id) on delete cascade;
create table if not exists public.push_subscriptions (
  endpoint text primary key check (char_length(endpoint) <= 1000),
  user_id uuid not null references auth.users(id) on delete cascade,
  p256dh text not null,
  auth text not null,
  created_at timestamptz not null default now()
);
alter table public.push_subscriptions enable row level security;
create table if not exists public.nx_attempts (key text not null, at timestamptz not null default now());
create table if not exists public.nx_visits (day date not null, page text not null, n int not null default 0, primary key (day, page));
alter table public.nx_attempts enable row level security;
alter table public.nx_visits enable row level security;
create or replace function public.nx_visit(p text) returns void language sql security definer set search_path = '' as $$
  insert into public.nx_visits (day, page, n) values (current_date, p, 1) on conflict (day, page) do update set n = public.nx_visits.n + 1;
$$;
revoke all on function public.nx_visit(text) from public, anon, authenticated;
grant execute on function public.nx_visit(text) to service_role;
