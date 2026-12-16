/**
 * READ-ONLY preflight inspection for Payload import (Option B).
 * Does NOT modify any schema or data.
 *
 * Usage:
 *   cd rock-hub-user
 *   set DATABASE_URL=<supabase postgres connection string>
 *   node scripts/import-public-to-payload.preflight.mjs
 */
import pg from 'pg'

const databaseURL = process.env.DATABASE_URL
if (!databaseURL) {
  console.error('DATABASE_URL is required (Supabase Postgres connection string).')
  process.exit(1)
}

const client = new pg.Client({ connectionString: databaseURL, ssl: { rejectUnauthorized: false } })
await client.connect()

const tables = ['admins', 'blog_categories', 'tags', 'folders', 'media', 'posts', 'post_tags', 'media_tags', 'inquiries']
console.log('== Public table counts ==')
for (const t of tables) {
  const r = await client.query(`select count(*)::int as count from public.${t}`)
  console.log(`${t}: ${r.rows[0].count}`)
}

console.log('\n== Admins (no secrets) ==')
const admins = await client.query(`select id, email, active, auth_user_id, created_at, updated_at from public.admins order by created_at asc`)
console.table(admins.rows)

console.log('\n== Media URL/storage check ==')
const media = await client.query(`select id, filename, url, storage_bucket, storage_path, filesize, mime_type from public.media order by created_at asc`)
console.table(media.rows)

console.log('\n== Posts ==')
const posts = await client.query(`select id, title, slug, _status, published_at, featured_image_id, category_id, created_at from public.posts order by created_at asc`)
console.table(posts.rows)

console.log('\n== Payload schema exists? ==')
const schema = await client.query(`select schema_name from information_schema.schemata where schema_name = 'payload'`)
console.log(schema.rows.length ? 'payload schema exists' : 'payload schema does NOT exist (expected before first Payload migration)')

await client.end()
