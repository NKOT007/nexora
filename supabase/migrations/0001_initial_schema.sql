-- NEXORA initial schema
-- Apply through Supabase SQL Editor or Supabase CLI after reviewing.
-- RLS is enabled on all user-owned tables. Never expose service-role credentials.

create extension if not exists pgcrypto;
create extension if not exists vector with schema extensions;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text,
  avatar_path text,
  locale text not null default 'fr',
  timezone text not null default 'Africa/Douala',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.tasks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null check (char_length(title) between 1 and 180),
  description text check (description is null or char_length(description) <= 5000),
  status text not null default 'todo' check (status in ('todo','in_progress','done','cancelled')),
  priority text not null default 'normal' check (priority in ('low','normal','high','urgent')),
  due_at timestamptz,
  completed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists tasks_user_due_idx on public.tasks(user_id, due_at);
create index if not exists tasks_user_status_idx on public.tasks(user_id, status);

create table if not exists public.conversations (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null default 'Nouvelle conversation',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.messages (
  id uuid primary key default gen_random_uuid(),
  conversation_id uuid not null references public.conversations(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  role text not null check (role in ('user','assistant','system','tool')),
  content text not null check (char_length(content) <= 50000),
  created_at timestamptz not null default now()
);

create index if not exists messages_conversation_created_idx
  on public.messages(conversation_id, created_at);

create table if not exists public.reminders (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  task_id uuid references public.tasks(id) on delete cascade,
  title text not null check (char_length(title) between 1 and 180),
  remind_at timestamptz not null,
  status text not null default 'scheduled' check (status in ('scheduled','sent','cancelled')),
  created_at timestamptz not null default now()
);

create index if not exists reminders_due_idx on public.reminders(remind_at)
  where status = 'scheduled';

create table if not exists public.notification_preferences (
  user_id uuid primary key references auth.users(id) on delete cascade,
  in_app_enabled boolean not null default true,
  email_enabled boolean not null default false,
  push_enabled boolean not null default false,
  quiet_hours_enabled boolean not null default false,
  quiet_start time,
  quiet_end time,
  updated_at timestamptz not null default now()
);

create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  category text not null,
  title text not null check (char_length(title) between 1 and 180),
  body text not null check (char_length(body) <= 3000),
  action_url text,
  read_at timestamptz,
  created_at timestamptz not null default now()
);

create index if not exists notifications_user_created_idx
  on public.notifications(user_id, created_at desc);

create table if not exists public.user_memories (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  memory_text text not null check (char_length(memory_text) between 1 and 4000),
  source text not null default 'user',
  embedding extensions.vector(1536),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists user_memories_user_idx on public.user_memories(user_id);

-- Profiles are created automatically when a new Auth user is registered.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, display_name)
  values (
    new.id,
    nullif(new.raw_user_meta_data ->> 'display_name', '')
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- RLS policies: users can only access rows they own.
alter table public.profiles enable row level security;
alter table public.tasks enable row level security;
alter table public.conversations enable row level security;
alter table public.messages enable row level security;
alter table public.reminders enable row level security;
alter table public.notification_preferences enable row level security;
alter table public.notifications enable row level security;
alter table public.user_memories enable row level security;

create policy "profiles_select_own" on public.profiles
  for select to authenticated using (auth.uid() = id);
create policy "profiles_update_own" on public.profiles
  for update to authenticated using (auth.uid() = id) with check (auth.uid() = id);

create policy "tasks_select_own" on public.tasks
  for select to authenticated using (auth.uid() = user_id);
create policy "tasks_insert_own" on public.tasks
  for insert to authenticated with check (auth.uid() = user_id);
create policy "tasks_update_own" on public.tasks
  for update to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "tasks_delete_own" on public.tasks
  for delete to authenticated using (auth.uid() = user_id);

create policy "conversations_select_own" on public.conversations
  for select to authenticated using (auth.uid() = user_id);
create policy "conversations_insert_own" on public.conversations
  for insert to authenticated with check (auth.uid() = user_id);
create policy "conversations_update_own" on public.conversations
  for update to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "conversations_delete_own" on public.conversations
  for delete to authenticated using (auth.uid() = user_id);

create policy "messages_select_own" on public.messages
  for select to authenticated using (auth.uid() = user_id);
create policy "messages_insert_own" on public.messages
  for insert to authenticated with check (
    auth.uid() = user_id and exists (
      select 1 from public.conversations c
      where c.id = conversation_id and c.user_id = auth.uid()
    )
  );
create policy "messages_delete_own" on public.messages
  for delete to authenticated using (auth.uid() = user_id);

create policy "reminders_select_own" on public.reminders
  for select to authenticated using (auth.uid() = user_id);
create policy "reminders_insert_own" on public.reminders
  for insert to authenticated with check (auth.uid() = user_id);
create policy "reminders_update_own" on public.reminders
  for update to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "reminders_delete_own" on public.reminders
  for delete to authenticated using (auth.uid() = user_id);

create policy "notification_preferences_select_own" on public.notification_preferences
  for select to authenticated using (auth.uid() = user_id);
create policy "notification_preferences_insert_own" on public.notification_preferences
  for insert to authenticated with check (auth.uid() = user_id);
create policy "notification_preferences_update_own" on public.notification_preferences
  for update to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "notifications_select_own" on public.notifications
  for select to authenticated using (auth.uid() = user_id);
create policy "notifications_update_own" on public.notifications
  for update to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "notifications_delete_own" on public.notifications
  for delete to authenticated using (auth.uid() = user_id);

create policy "user_memories_select_own" on public.user_memories
  for select to authenticated using (auth.uid() = user_id);
create policy "user_memories_insert_own" on public.user_memories
  for insert to authenticated with check (auth.uid() = user_id);
create policy "user_memories_update_own" on public.user_memories
  for update to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "user_memories_delete_own" on public.user_memories
  for delete to authenticated using (auth.uid() = user_id);

-- Storage bucket setup is intentionally separate. Create a PRIVATE bucket named
-- "nexora-private-files" in Supabase Storage, then add owner-folder policies.
