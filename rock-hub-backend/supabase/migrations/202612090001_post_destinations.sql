-- Additive migration: separates posts between the Blog and Insights feeds.
-- Safe to run on the existing database. No rows are deleted or rewritten.
-- Existing records keep destination = NULL, which both public feeds treat as
-- "show in both" so nothing disappears after this migration is applied.
--
-- Apply this file in the Supabase SQL editor for the intended project, then
-- verify with the queries at the bottom of this file.

alter table public.posts
  add column if not exists destination text;

do $$
begin
  if not exists (
    select 1 from pg_constraint
    where conname = 'posts_destination_check'
      and conrelid = 'public.posts'::regclass
  ) then
    alter table public.posts
      add constraint posts_destination_check
      check (destination is null or destination in ('blog', 'insights', 'both'));
  end if;
end
$$;

create index if not exists posts_destination_publish_idx
  on public.posts(destination, _status, published_at);

comment on column public.posts.destination is
  'Public feed placement: blog, insights, both. NULL is treated as both for records created before this migration.';

-- Verification (run after the statements above):
-- select destination, count(*) from public.posts group by destination order by destination nulls first;
-- explain select id from public.posts
--   where destination = 'insights' and _status = 'published'
--   order by published_at desc limit 12;
