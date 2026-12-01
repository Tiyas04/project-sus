-- Migration 004: Self-service editorial login access request columns on editorial_users
-- Safe to run multiple times in Supabase SQL Editor.

alter table public.editorial_users
  add column if not exists auth_provider text not null default 'password',
  add column if not exists approval_status text not null default 'approved'
    check (approval_status in ('pending', 'approved', 'rejected')),
  add column if not exists request_note text,
  add column if not exists approved_by uuid references public.editorial_users(id) on delete set null,
  add column if not exists approved_at timestamptz;

-- Ensure any existing active admins/editorial users stay approved
update public.editorial_users
set approval_status = 'approved'
where approval_status is null;

notify pgrst, 'reload schema';
