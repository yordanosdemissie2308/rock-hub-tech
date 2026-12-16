import 'dotenv/config'
import pg from 'pg'

const client = new pg.Client({
  connectionString: process.env.DATABASE_URL,
  ssl: { rejectUnauthorized: false },
})

try {
  await client.connect()

  const payload = await client.query(`
    SELECT table_name
    FROM information_schema.tables
    WHERE table_schema = 'payload'
      AND table_type = 'BASE TABLE'
    ORDER BY table_name
  `)

  const publicTables = await client.query(`
    SELECT table_name
    FROM information_schema.tables
    WHERE table_schema = 'public'
      AND table_type = 'BASE TABLE'
      AND table_name IN (
        'admins', 'posts', 'media', 'blog_categories',
        'tags', 'folders', 'inquiries', 'post_tags', 'media_tags'
      )
    ORDER BY table_name
  `)

  console.log('\n=== PAYLOAD TABLES ===')
  console.log(payload.rows)
  console.log('Total:', payload.rowCount)

  console.log('\n=== ORIGINAL PUBLIC TABLES ===')
  console.log(publicTables.rows)
  console.log('Total:', publicTables.rowCount)

} catch (error) {
  console.error('Verification failed:', error.message)
  process.exitCode = 1
} finally {
  await client.end()
}
