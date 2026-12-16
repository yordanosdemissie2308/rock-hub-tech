import 'dotenv/config'
import pg from 'pg'

const client = new pg.Client({
  connectionString: process.env.DATABASE_URL,
  ssl: { rejectUnauthorized: false },
})

const tables = [
  'admins',
  'blog_categories',
  'folders',
  'inquiries',
  'media',
  'media_tags',
  'post_tags',
  'posts',
  'tags',
]

try {
  await client.connect()

  console.log('\n=== ORIGINAL RECORD COUNTS ===')

  for (const table of tables) {
    const result = await client.query(
      `SELECT COUNT(*)::int AS total FROM public."${table}"`
    )
    console.log(`${table}: ${result.rows[0].total}`)
  }

  console.log('\n=== POST RELATIONSHIP DATA ===')
  const posts = await client.query(`
    SELECT
      id,
      slug,
      category_id,
      featured_image_id,
      jsonb_typeof(content) AS content_type,
      seo,
      _status
    FROM public.posts
    ORDER BY created_at
  `)
  console.log(posts.rows)

  console.log('\n=== INQUIRY SERVICE VALUES ===')
  const services = await client.query(`
    SELECT DISTINCT service FROM public.inquiries ORDER BY service
  `)
  console.log(services.rows)

  console.log('\n=== INQUIRY STATUS VALUES ===')
  const statuses = await client.query(`
    SELECT DISTINCT status FROM public.inquiries ORDER BY status
  `)
  console.log(statuses.rows)

  console.log('\n=== MEDIA STORAGE SUMMARY ===')
  const media = await client.query(`
    SELECT
      COUNT(*)::int AS total,
      COUNT(url)::int AS with_url,
      COUNT(storage_path)::int AS with_storage_path,
      COUNT(folder_id)::int AS with_folder
    FROM public.media
  `)
  console.log(media.rows[0])

} catch (error) {
  console.error('Inspection failed:', error.message)
  process.exitCode = 1
} finally {
  await client.end()
}
