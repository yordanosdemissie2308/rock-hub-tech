/**
 * NOT EXECUTED. DO NOT RUN AGAINST PRODUCTION WITHOUT REVIEW + BACKUP + APPROVAL.
 *
 * Option B import: copy existing public content into isolated `payload` schema
 * after Payload has created its own schema in `payload`.
 *
 * Safety requirements:
 * - Run preflight script first.
 * - Backup database first.
 * - Run only on intended Supabase project.
 * - Run inside a transaction; ROLLBACK on any error.
 * - Keep public.* tables unchanged (read-only source).
 * - Do NOT copy passwords/secrets/auth hashes.
 *
 * Usage (manual, after approval):
 *   psql "$DATABASE_URL" -v ON_ERROR_STOP=1 -f scripts/import-public-to-payload.sql
 */
begin;

-- 0) Safety checks
do $$
begin
  if not exists (select 1 from information_schema.schemata where schema_name='payload') then
    raise exception 'payload schema does not exist. Run reviewed Payload migrations first.';
  end if;
end $$;

-- Required Payload tables (created by Payload migrations in schema "payload")
-- admins, media, folders, tags, blog_categories, posts, inquiries,
-- payload_locked_documents, payload_locked_documents_rels, payload_preferences,
-- payload_preferences_rels, payload_migrations, plus relation/join tables created by Payload.

-- 1) ADMINS (no passwords copied)
-- Payload auth users normally have hashed password/salt fields; we DO NOT copy
-- any legacy auth secrets. We insert identity/profile rows with email only.
-- After import, force password reset / set new password via Payload admin flow.
insert into payload.admins (id, email, created_at, updated_at)
select
  a.id,
  lower(a.email),
  coalesce(a.created_at, now()),
  coalesce(a.updated_at, now())
from public.admins a
on conflict (id) do nothing;

-- 2) FOLDERS (Payload folders plugin creates hierarchy columns; set minimal values)
insert into payload.folders (id, name, created_at, updated_at)
select f.id, f.name, coalesce(f.created_at, now()), coalesce(f.updated_at, now())
from public.folders f
on conflict (id) do nothing;

-- 3) TAGS
insert into payload.tags (id, name, created_at, updated_at)
select t.id, t.name, coalesce(t.created_at, now()), coalesce(t.updated_at, now())
from public.tags t
on conflict (id) do nothing;

-- 4) BLOG CATEGORIES
insert into payload.blog_categories (id, name, slug, description, created_at, updated_at)
select c.id, c.name, c.slug, c.description, coalesce(c.created_at, now()), coalesce(c.updated_at, now())
from public.blog_categories c
on conflict (id) do nothing;

-- 5) MEDIA
-- Keep existing Supabase public URLs by storing URL/filename metadata.
-- Do NOT move/copy storage objects; existing objects remain in blog-media bucket.
-- Payload upload collections may also have internal fields (thumbnailurl, sizes, etc.);
-- those are left null/default where compatible.
insert into payload.media (
  id, alt, filename, mime_type, filesize, width, height, url, created_at, updated_at
)
select
  m.id,
  coalesce(nullif(m.alt,''), 'Imported media'),
  m.filename,
  m.mime_type,
  m.filesize,
  m.width,
  m.height,
  m.url,
  coalesce(m.created_at, now()),
  coalesce(m.updated_at, now())
from public.media m
on conflict (id) do nothing;

-- 6) POSTS
-- Preserve publish status/timestamps. SEO is flattened into Payload group columns
-- if present as seo_title/seo_description; adjust if Payload generated different names.
insert into payload.posts (
  id, title, slug, excerpt, featured_image_id, category_id, author, published_at,
  content, seo_title, seo_description, _status, created_at, updated_at
)
select
  p.id,
  p.title,
  p.slug,
  p.excerpt,
  p.featured_image_id,
  p.category_id,
  p.author,
  p.published_at,
  p.content,
  p.seo->>'title',
  p.seo->>'description',
  coalesce(p._status, 'draft'),
  coalesce(p.created_at, now()),
  coalesce(p.updated_at, now())
from public.posts p
on conflict (id) do nothing;

-- 7) POSTS <-> TAGS relation (Payload relationship hasMany creates a rels table;
-- actual table name may be payload.posts_rels with path='tags')
-- Inspect actual table before running.
-- Example (adjust table/column names after Payload migration):
-- insert into payload.posts_rels (parent_id, path, "order", tags_id)
-- select pt.post_id, 'tags', pt.position, pt.tag_id
-- from public.post_tags pt
-- on conflict do nothing;

-- 8) INQUIRIES
insert into payload.inquiries (
  id, name, email, phone, organization, subject, service, message, consent, status, created_at, updated_at
)
select
  i.id, i.name, i.email, i.phone, i.organization, i.subject, i.service, i.message,
  coalesce(i.consent, false), coalesce(i.status, 'new'), coalesce(i.created_at, now()), coalesce(i.updated_at, now())
from public.inquiries i
on conflict (id) do nothing;

-- 9) Align sequences/identity where Payload uses serial IDs (if any).
-- If Payload uses UUID/text IDs, skip.

-- 10) Verification counts (must match source)
select 'admins' as table, (select count(*) from public.admins) as source, (select count(*) from payload.admins) as target
union all select 'blog_categories', (select count(*) from public.blog_categories), (select count(*) from payload.blog_categories)
union all select 'tags', (select count(*) from public.tags), (select count(*) from payload.tags)
union all select 'folders', (select count(*) from public.folders), (select count(*) from payload.folders)
union all select 'media', (select count(*) from public.media), (select count(*) from payload.media)
union all select 'posts', (select count(*) from public.posts), (select count(*) from payload.posts)
union all select 'inquiries', (select count(*) from public.inquiries), (select count(*) from payload.inquiries);

-- Leave transaction open for manual review in interactive sessions.
-- For scripted run, replace with COMMIT only after manual verification.
rollback;
