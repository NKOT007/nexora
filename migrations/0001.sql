create table nx_users (id uuid primary key default gen_random_uuid(), email text not null unique, name text not null, password_hash text not null,
  role text not null default 'user' check (role in ('user','admin')), blocked boolean not null default false, created_at timestamptz not null default now());
create table nx_sessions (token text primary key, user_id uuid not null references nx_users(id) on delete cascade, expires_at timestamptz not null);
create table tasks (id uuid primary key default gen_random_uuid(), user_id uuid not null references nx_users(id) on delete cascade,
  title text not null check (char_length(title) between 1 and 180), status text not null default 'todo' check (status in ('todo','done')),
  priority text not null default 'normal' check (priority in ('low','normal','high','urgent')), due_at timestamptz, created_at timestamptz not null default now());
create table events (id uuid primary key default gen_random_uuid(), user_id uuid not null references nx_users(id) on delete cascade,
  title text not null check (char_length(title) between 1 and 180), starts_at timestamptz not null, place text check (char_length(place) <= 200));
create table reminders (id uuid primary key default gen_random_uuid(), user_id uuid not null references nx_users(id) on delete cascade,
  task_id uuid references tasks(id) on delete cascade, event_id uuid references events(id) on delete cascade,
  title text not null, remind_at timestamptz not null, status text not null default 'scheduled' check (status in ('scheduled','sent','cancelled')));
create index on reminders(remind_at) where status = 'scheduled';
create table notifications (id uuid primary key default gen_random_uuid(), user_id uuid not null references nx_users(id) on delete cascade,
  title text not null, body text not null, created_at timestamptz not null default now(), read_at timestamptz);
create table push_subscriptions (endpoint text primary key, user_id uuid not null references nx_users(id) on delete cascade, p256dh text not null, auth text not null);
create table nx_attempts (key text not null, at timestamptz not null default now());
create index on nx_attempts(key, at);
create table nx_visits (day date not null, page text not null, n int not null default 0, primary key (day, page));
