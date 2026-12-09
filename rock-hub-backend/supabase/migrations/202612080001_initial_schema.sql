-- Review and apply only to a selected non-production Supabase project. Not executed.
create extension if not exists pgcrypto;
create table public.admins(id text primary key,auth_user_id uuid unique references auth.users(id) on delete set null,email text not null unique,active boolean not null default false,figma_handle text,figma_image_url text,user_groups text[],make_permission text check(make_permission in('view','edit')),created_at timestamptz not null default now(),updated_at timestamptz not null default now());
create table public.blog_categories(id text primary key,name varchar(70) not null,slug varchar(90) not null unique check(slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),description varchar(280),created_at timestamptz not null default now(),updated_at timestamptz not null default now());
create table public.tags(id text primary key,name text not null,parent_id text references public.tags(id) on delete set null,path text,created_at timestamptz not null default now(),updated_at timestamptz not null default now());
create table public.folders(id text primary key,name text not null,parent_id text references public.folders(id) on delete set null,path text,created_at timestamptz not null default now(),updated_at timestamptz not null default now());
create table public.media(id text primary key,alt text not null default '',filename text,mime_type text,filesize bigint,width integer,height integer,url text,storage_bucket text,storage_path text unique,folder_id text references public.folders(id) on delete set null,metadata jsonb not null default '{}',payload_url text,payload_metadata jsonb not null default '{}',created_by text references public.admins(id) on delete set null,updated_by text references public.admins(id) on delete set null,created_at timestamptz not null default now(),updated_at timestamptz not null default now());
create table public.posts(id text primary key,title varchar(180) not null,slug varchar(190) not null unique check(slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),excerpt varchar(320) not null,featured_image_id text not null references public.media(id) on delete restrict,category_id text not null references public.blog_categories(id) on delete restrict,author varchar(100) not null,published_at timestamptz,content jsonb not null,seo jsonb not null default '{}',_status text not null default 'draft' check(_status in('draft','published')),created_by text references public.admins(id) on delete set null,updated_by text references public.admins(id) on delete set null,created_at timestamptz not null default now(),updated_at timestamptz not null default now());
create table public.post_tags(post_id text not null references public.posts(id) on delete cascade,tag_id text not null references public.tags(id) on delete restrict,position integer not null default 0,primary key(post_id,tag_id));
create table public.media_tags(media_id text not null references public.media(id) on delete cascade,tag_id text not null references public.tags(id) on delete restrict,position integer not null default 0,primary key(media_id,tag_id));
create table public.post_versions(id text primary key,parent_id text not null references public.posts(id) on delete cascade,version jsonb not null,created_at timestamptz not null default now(),created_by text);
create table public.inquiries(id text primary key,name varchar(100) not null check(length(name)>=2),email varchar(254) not null,phone varchar(30),organization varchar(150) not null check(length(organization)>=2),subject varchar(160) check(subject is null or length(subject)>=3),service text not null check(service in('Custom Software Development','Web Application Development','Mobile Application Development','Enterprise Software Solutions','AI & Intelligent Automation','UI/UX Design','Cloud Solutions & Infrastructure','Database & API Development','IT Consulting & Digital Transformation','Software Maintenance & Support','Partnership Inquiry','Other / Not sure yet','General Inquiry','Business Partnership','Investment','Technology Collaboration','Media and Press','Other')),message text not null check(length(message) between 30 and 5000),consent boolean not null check(consent),status text not null default 'new' check(status in('new','reviewing','responded','closed')),created_by text references public.admins(id) on delete set null,updated_by text references public.admins(id) on delete set null,created_at timestamptz not null default now(),updated_at timestamptz not null default now());
create index posts_publish_idx on public.posts(_status,published_at);create index posts_category_idx on public.posts(category_id);create index inquiry_created_idx on public.inquiries(created_at desc);
create or replace function public.is_admin() returns boolean language sql stable security definer set search_path='' as $$select exists(select 1 from public.admins a where a.auth_user_id=auth.uid() and a.active)$$;
revoke all on function public.is_admin() from public,anon;grant execute on function public.is_admin() to authenticated;
alter table public.admins enable row level security;alter table public.blog_categories enable row level security;alter table public.tags enable row level security;alter table public.folders enable row level security;alter table public.media enable row level security;alter table public.posts enable row level security;alter table public.post_tags enable row level security;alter table public.media_tags enable row level security;alter table public.post_versions enable row level security;alter table public.inquiries enable row level security;
create policy admin_self_read on public.admins for select to authenticated using(auth_user_id=auth.uid());
create policy category_public_read on public.blog_categories for select to anon,authenticated using(true);
create policy tag_public_read on public.tags for select to anon,authenticated using(true);
create policy media_public_read on public.media for select to anon,authenticated using(true);
create policy post_public_read on public.posts for select to anon,authenticated using(_status='published' and published_at<=now());
create policy post_tag_public_read on public.post_tags for select to anon,authenticated using(exists(select 1 from public.posts p where p.id=post_id and p._status='published' and p.published_at<=now()));
create policy media_tag_public_read on public.media_tags for select to anon,authenticated using(true);
create policy admin_category_all on public.blog_categories for all to authenticated using(public.is_admin()) with check(public.is_admin());
create policy admin_tag_all on public.tags for all to authenticated using(public.is_admin()) with check(public.is_admin());
create policy admin_folder_all on public.folders for all to authenticated using(public.is_admin()) with check(public.is_admin());
create policy admin_media_all on public.media for all to authenticated using(public.is_admin()) with check(public.is_admin());
create policy admin_post_all on public.posts for all to authenticated using(public.is_admin()) with check(public.is_admin());
create policy admin_post_tag_all on public.post_tags for all to authenticated using(public.is_admin()) with check(public.is_admin());
create policy admin_media_tag_all on public.media_tags for all to authenticated using(public.is_admin()) with check(public.is_admin());
create policy admin_version_all on public.post_versions for all to authenticated using(public.is_admin()) with check(public.is_admin());
create policy admin_inquiry_all on public.inquiries for all to authenticated using(public.is_admin()) with check(public.is_admin());
grant select on public.blog_categories,public.tags,public.media,public.posts,public.post_tags,public.media_tags to anon,authenticated;
create or replace function public.replace_post_tags(p_post_id text,p_tag_ids text[]) returns void language plpgsql security definer set search_path='' as $$begin delete from public.post_tags where post_id=p_post_id;insert into public.post_tags(post_id,tag_id,position) select p_post_id,x,(n-1)::integer from unnest(coalesce(p_tag_ids,'{}'::text[])) with ordinality as t(x,n);end;$$;
revoke all on function public.replace_post_tags(text,text[]) from public,anon,authenticated;grant execute on function public.replace_post_tags(text,text[]) to service_role;
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types) values('blog-media','blog-media',true,5242880,array['image/jpeg','image/png','image/webp','image/avif']) on conflict(id) do nothing;
create policy media_bucket_public_read on storage.objects for select to anon,authenticated using(bucket_id='blog-media');
create policy media_bucket_admin_insert on storage.objects for insert to authenticated with check(bucket_id='blog-media' and public.is_admin());
create policy media_bucket_admin_update on storage.objects for update to authenticated using(bucket_id='blog-media' and public.is_admin()) with check(bucket_id='blog-media' and public.is_admin());
create policy media_bucket_admin_delete on storage.objects for delete to authenticated using(bucket_id='blog-media' and public.is_admin());

-- Payload upload plugin and hierarchy fields retained for an explicit export/import mapping.
alter table public.tags add column _h_slug_path text, add column _h_title_path text;
alter table public.folders add column _h_slug_path text, add column _h_title_path text;
alter table public.media add column thumbnail_url text, add column prefix text, add column _object_key text,
 add column _stored boolean, add column _transforms jsonb, add column original jsonb,
 add column focal_x numeric, add column focal_y numeric;
alter table public.admins add column created_by text references public.admins(id) on delete set null, add column updated_by text references public.admins(id) on delete set null;
alter table public.blog_categories add column created_by text references public.admins(id) on delete set null, add column updated_by text references public.admins(id) on delete set null;
alter table public.tags add column created_by text references public.admins(id) on delete set null, add column updated_by text references public.admins(id) on delete set null;
alter table public.folders add column created_by text references public.admins(id) on delete set null, add column updated_by text references public.admins(id) on delete set null;
grant select,insert,update,delete on public.admins,public.blog_categories,public.tags,public.folders,public.media,public.posts,public.post_tags,public.media_tags,public.post_versions,public.inquiries to authenticated,service_role;
grant select on public.blog_categories,public.tags,public.media,public.posts,public.post_tags,public.media_tags to anon;
alter table public.posts add constraint published_posts_have_date check(_status='draft' or published_at is not null);
alter table public.media add constraint allowed_media_mime check(mime_type is null or mime_type in('image/jpeg','image/png','image/webp','image/avif')),
 add constraint media_size_limit check(filesize is null or filesize<=5242880);
alter table public.inquiries add constraint inquiry_email_format check(email ~ '^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]+$'),
 add constraint inquiry_phone_format check(phone is null or phone ~ '^[+()0-9 .-]*$');