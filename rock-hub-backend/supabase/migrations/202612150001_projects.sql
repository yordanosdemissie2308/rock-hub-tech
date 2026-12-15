-- Additive migration: dedicated projects table for Rock Hub portfolio/projects.
-- Safe to review and apply manually on the intended Supabase project.
-- Does not modify or delete existing tables/data.

create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique check (slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$'),
  short_description text,
  description text,
  sector text,
  platform_type text,
  website_url text,
  android_url text,
  ios_url text,
  additional_url text,
  logo_url text,
  cover_image_url text,
  capabilities jsonb not null default '[]'::jsonb,
  status text not null default 'draft' check (status in ('draft', 'published', 'archived')),
  featured boolean not null default false,
  display_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  created_by text references public.admins(id) on delete set null,
  updated_by text references public.admins(id) on delete set null
);

create index if not exists projects_status_order_idx on public.projects (status, featured desc, display_order asc, updated_at desc);
create index if not exists projects_slug_idx on public.projects (slug);
create index if not exists projects_featured_idx on public.projects (featured, display_order asc) where status = 'published';

alter table public.projects enable row level security;

do $$
begin
  if not exists (
    select 1 from pg_policies
    where schemaname = 'public' and tablename = 'projects' and policyname = 'projects_public_read_published'
  ) then
    create policy projects_public_read_published on public.projects
      for select to anon, authenticated
      using (status = 'published');
  end if;

  if not exists (
    select 1 from pg_policies
    where schemaname = 'public' and tablename = 'projects' and policyname = 'projects_admin_all'
  ) then
    create policy projects_admin_all on public.projects
      for all to authenticated
      using (public.is_admin())
      with check (public.is_admin());
  end if;
end
$$;

grant select on public.projects to anon, authenticated;
grant select, insert, update, delete on public.projects to authenticated, service_role;

comment on table public.projects is 'Public/admin managed Rock Hub projects and platforms. Public can read published rows only.';
comment on column public.projects.capabilities is 'JSON array of capability/feature strings.';

-- Verification (run after applying):
-- select column_name, data_type, is_nullable from information_schema.columns where table_schema='public' and table_name='projects' order by ordinal_position;
-- select id, name, slug, status, featured, display_order from public.projects order by display_order asc, updated_at desc;
