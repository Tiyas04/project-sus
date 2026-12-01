-- ECE-RNC & Ec-ho Pulse Supabase PostgreSQL + Storage Schema
-- Note: The 'admin' role in editorial_users is managed strictly in the database
-- and cannot be assigned or altered via public or API endpoints.

create extension if not exists pgcrypto;

-- 1. Editorial Users (Admin & Student Body only — no public user login)
create table if not exists public.editorial_users (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text not null unique,
  affiliation text not null,
  password_hash text not null,
  password_salt text not null default 'bcrypt',
  role text not null default 'student_body' check (role in ('admin', 'student_body')),
  auth_provider text not null default 'password',
  approval_status text not null default 'approved' check (approval_status in ('pending', 'approved', 'rejected')),
  request_note text,
  approved_by uuid references public.editorial_users(id) on delete set null,
  approved_at timestamptz,
  is_active boolean not null default true,
  created_by uuid references public.editorial_users(id) on delete set null,
  created_at timestamptz not null default now()
);

-- 2. JWT Refresh Tokens (hashed, rotatable, revocable)
create table if not exists public.refresh_tokens (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.editorial_users(id) on delete cascade,
  token_hash text not null unique,
  expires_at timestamptz not null,
  revoked_at timestamptz,
  created_at timestamptz not null default now()
);

-- 3. Ec-ho Pulse Newsletter PDF Editions
create table if not exists public.issues (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  issue_number text not null,
  volume text not null default 'Vol. 01',
  title text not null,
  subtitle text not null,
  theme text not null,
  published_date text not null,
  season_label text not null,
  page_count integer not null default 8,
  pdf_url text not null,
  pdf_file_size text not null default 'PDF Magazine Newsletter',
  cover_image text not null,
  cover_accent text not null default '#1E6F68',
  editors_note text not null,
  editor_name text not null,
  highlights text[] not null default '{}',
  created_at timestamptz not null default now()
);

-- 4. Standalone Campus Life Stories (independent from newsletter issues)
create table if not exists public.campus_stories (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  dek text not null,
  zone_id text not null default 'department' check (zone_id in ('floor2', 'whiteboard', 'canteen', 'department')),
  category text not null default 'Campus Life' check (category in ('Campus Life', 'Department', 'Hostel & Labs', 'Culture')),
  author_name text not null,
  author_role text not null,
  published_date text not null,
  reading_time text not null default '4 min read',
  hero_image text not null default '/images/gallery-campus-dawn.svg',
  hero_credit text not null default 'ECE-RNC',
  hero_alt text not null default 'Campus life illustration',
  pull_quote text,
  tags text[] not null default '{}',
  body text[] not null default '{}',
  created_at timestamptz not null default now()
);

-- 5. Department News & Dispatches
create table if not exists public.department_news (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  code text not null,
  title text not null,
  category text not null check (category in ('Department', 'Research', 'Academic', 'Alumni & Careers', 'Lab Notice')),
  news_type text not null default 'General Dispatch',
  date_label text not null,
  author_or_source text not null,
  read_time text not null default '3 min read',
  summary text not null,
  body text[] not null default '{}',
  tags text[] not null default '{}',
  created_at timestamptz not null default now()
);

-- 6. Events Schedule
create table if not exists public.events (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  event_date text not null,
  location text not null,
  category text not null check (category in ('Workshop', 'Talk', 'Hackathon', 'Community')),
  description text not null,
  highlights text[] not null default '{}',
  image text not null default '/images/story-hardware-hack.svg',
  status text not null default 'Upcoming' check (status in ('Upcoming', 'Recap')),
  created_at timestamptz not null default now()
);

-- 7. People (Faculty, Alumni, ECE-RNC Members, Students)
create table if not exists public.people (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  role text not null,
  category text not null check (category in ('Faculty', 'Alumni', 'ECE-RNC Member', 'Student')),
  batch_or_lab text not null,
  bio text not null,
  works text[] not null default '{}',
  quote text not null,
  photo_url text,
  initials text not null,
  avatar_color text not null default '#1E6F68',
  consent_verified boolean not null default true,
  created_at timestamptz not null default now()
);

-- 8. Department Labs & Faculty Research Links
create table if not exists public.labs (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  name text not null,
  lead_faculty text not null,
  focus_areas text[] not null default '{}',
  equipment text[] not null default '{}',
  summary text not null,
  recent_work text not null,
  created_at timestamptz not null default now()
);

-- 9. Achievements
create table if not exists public.achievements (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  recipient text not null,
  category text not null check (category in ('Research', 'Competition', 'Hardware', 'Community')),
  date_label text not null,
  summary text not null,
  tag text not null,
  created_at timestamptz not null default now()
);

-- 10. Gallery Photos
create table if not exists public.gallery_items (
  id uuid primary key default gen_random_uuid(),
  frame_code text not null,
  title text not null,
  caption text not null,
  photographer text not null,
  date_label text not null,
  location text not null,
  exposure text not null default '35mm Film Scan',
  category text not null,
  image_url text not null,
  alt text not null,
  aspect text not null default 'wide' check (aspect in ('wide', 'tall', 'square')),
  created_at timestamptz not null default now()
);

-- 11. Public Unverified Submissions (Nominations, Campus Drafts, Reports, News)
-- Public users submit directly without login; stored as 'Unverified' until Admin/Student Body approves.
create table if not exists public.unverified_submissions (
  id uuid primary key default gen_random_uuid(),
  submission_type text not null check (submission_type in ('achievement_nomination', 'campus_story', 'department_news', 'report')),
  category text not null,
  news_type text,
  title text not null,
  dek text not null,
  body text not null,
  pull_quote text,
  recipient_or_subject text,
  submitter_name text not null,
  submitter_contact text not null,
  submitter_affiliation text not null,
  attachment_url text,
  status text not null default 'Unverified' check (status in ('Unverified', 'Approved', 'Rejected')),
  reviewer_note text,
  reviewed_by uuid references public.editorial_users(id) on delete set null,
  created_at timestamptz not null default now(),
  reviewed_at timestamptz
);

-- 12. Leadership Messages (HoD, Faculty Advisor, Editorial Desk)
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

-- 13. Newsletter Feature & Lab Research Stories  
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

-- Enable RLS across all tables
alter table public.editorial_users enable row level security;
alter table public.refresh_tokens enable row level security;
alter table public.issues enable row level security;
alter table public.campus_stories enable row level security;
alter table public.department_news enable row level security;
alter table public.events enable row level security;
alter table public.people enable row level security;
alter table public.labs enable row level security;
alter table public.achievements enable row level security;
alter table public.gallery_items enable row level security;
alter table public.unverified_submissions enable row level security;
alter table public.leadership_messages enable row level security;
alter table public.stories enable row level security;

-- Explicit schema & role privileges required for Supabase REST (sb_secret / service_role & anon)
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

-- Public read policies for published tables (editorial_users, refresh_tokens, unverified_submissions remain private)
drop policy if exists "Public read issues" on public.issues;
create policy "Public read issues" on public.issues for select using (true);
drop policy if exists "Public read campus_stories" on public.campus_stories;
create policy "Public read campus_stories" on public.campus_stories for select using (true);
drop policy if exists "Public read department_news" on public.department_news;
create policy "Public read department_news" on public.department_news for select using (true);
drop policy if exists "Public read events" on public.events;
create policy "Public read events" on public.events for select using (true);
drop policy if exists "Public read people" on public.people;
create policy "Public read people" on public.people for select using (true);
drop policy if exists "Public read labs" on public.labs;
create policy "Public read labs" on public.labs for select using (true);
drop policy if exists "Public read achievements" on public.achievements;
create policy "Public read achievements" on public.achievements for select using (true);
drop policy if exists "Public read gallery_items" on public.gallery_items;
create policy "Public read gallery_items" on public.gallery_items for select using (true);
drop policy if exists "Public read leadership_messages" on public.leadership_messages;
create policy "Public read leadership_messages" on public.leadership_messages for select using (true);
drop policy if exists "Public read stories" on public.stories;
create policy "Public read stories" on public.stories for select using (true);

-- Storage Buckets (ece-rnc-media for photos, ece-rnc-issues for newsletter PDFs)
insert into storage.buckets (id, name, public)
values ('ece-rnc-media', 'ece-rnc-media', true)
on conflict (id) do nothing;

insert into storage.buckets (id, name, public)
values ('ece-rnc-issues', 'ece-rnc-issues', true)
on conflict (id) do nothing;

drop policy if exists "Public read media bucket" on storage.objects;
create policy "Public read media bucket"
  on storage.objects for select
  using (bucket_id in ('ece-rnc-media', 'ece-rnc-issues'));
