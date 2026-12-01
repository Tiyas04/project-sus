-- Run this migration in Supabase SQL Editor to add missing tables (leadership_messages, stories)
-- and grant full REST/PostgreSQL access to service_role and read access to anon/authenticated.

create table if not exists public.leadership_messages (
  id uuid primary key default gen_random_uuid(),
  stamp text not null unique,
  role_title text not null,
  person_name text not null,
  designation text not null,
  initials text not null,
  accent_color text not null default '#1E6F68',
  headline text not null,
  message text not null,
  signoff text not null,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.stories (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  issue_slug text not null,
  title text not null,
  dek text not null,
  section text not null,
  topic_slug text not null,
  author_name text not null,
  author_role text not null,
  published_date text not null,
  reading_time text not null default '5 min read',
  hero_image text not null default '/images/story-breadboard.svg',
  hero_credit text not null default 'ECE-RNC',
  hero_alt text not null default 'ECE story illustration',
  pull_quote text,
  tags text[] not null default '{}',
  featured boolean not null default false,
  is_lab_research boolean not null default false,
  lab_id text,
  body text[] not null default '{}',
  status text not null default 'Published',
  created_at timestamptz not null default now()
);

alter table public.editorial_users
  alter column password_salt set default 'bcrypt';

alter table public.leadership_messages enable row level security;
alter table public.stories enable row level security;

-- Ensure Supabase REST keys (service_role & anon) can query all tables
grant usage on schema public to postgres, anon, authenticated, service_role;
grant all privileges on all tables in schema public to postgres, service_role;
grant all privileges on all sequences in schema public to postgres, service_role;

grant select on
  public.issues,
  public.campus_stories,
  public.department_news,
  public.events,
  public.people,
  public.labs,
  public.achievements,
  public.gallery_items,
  public.leadership_messages,
  public.stories
to anon, authenticated;

drop policy if exists "Public read leadership_messages" on public.leadership_messages;
create policy "Public read leadership_messages" on public.leadership_messages for select using (true);
drop policy if exists "Public read stories" on public.stories;
create policy "Public read stories" on public.stories for select using (true);
