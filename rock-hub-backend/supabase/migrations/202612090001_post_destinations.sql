-- Additive migration. Review and apply only to the intended Supabase project.
-- Existing records remain NULL and are intentionally shown in both public feeds.
alter table public.posts
  add column destination text;

alter table public.posts
  add constraint posts_destination_check
  check (destination is null or destination in ('blog', 'insights', 'both'));

create index posts_destination_publish_idx
  on public.posts(destination, _status, published_at);
