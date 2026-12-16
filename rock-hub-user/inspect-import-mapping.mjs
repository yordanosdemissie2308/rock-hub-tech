import 'dotenv/config'
import pg from 'pg'

const client = new pg.Client({
  connectionString: process.env.DATABASE_URL,
  ssl: { rejectUnauthorized: false },
})

try {
  await client.connect()

  console.log('\n=== CATEGORY ===')
  const category = await client.query(`
    SELECT id, name, slug, description
    FROM public.blog_categories
  `)
  console.dir(category.rows, { depth: null })

  console.log('\n=== MEDIA METADATA ===')
  const media = await client.query(`
    SELECT
      id, alt, filename, mime_type, filesize,
      width, height, url, storage_bucket,
      storage_path, thumbnail_url, prefix,
      _object_key, _stored, _transforms, original,
      focal_x, focal_y
    FROM public.media
  `)
  console.dir(media.rows, { depth: null })

} finally {
  await client.end()
}
