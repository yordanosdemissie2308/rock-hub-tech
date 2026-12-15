-- Additive migration: admin password reset tokens for backend-managed secure reset flow.
-- Safe to review and apply manually. Does not modify/delete existing data.
create table if not exists public.admin_password_reset_tokens (
  id uuid primary key default gen_random_uuid(),
  admin_id text not null references public.admins(id) on delete cascade,
  token_hash text not null unique,
  expires_at timestamptz not null,
  used_at timestamptz,
  requested_ip text,
  user_agent text,
  created_at timestamptz not null default now()
);
create index if not exists admin_password_reset_tokens_admin_idx on public.admin_password_reset_tokens (admin_id, created_at desc);
create index if not exists admin_password_reset_tokens_expires_idx on public.admin_password_reset_tokens (expires_at);
alter table public.admin_password_reset_tokens enable row level security;
-- No public policies: only service_role/backend should access this table.
grant select, insert, update, delete on public.admin_password_reset_tokens to service_role;

comment on table public.admin_password_reset_tokens is 'Single-use, time-limited admin password reset tokens (hash only).';
-- Verification:
-- select column_name, data_type from information_schema.columns where table_schema='public' and table_name='admin_password_reset_tokens' order by ordinal_position;
