import 'dotenv/config'
import pg from 'pg'

const client = new pg.Client({
  connectionString: process.env.DATABASE_URL,
  ssl: { rejectUnauthorized: false },
})

try {
  await client.connect()

  const result = await client.query(`
    SELECT
      table_schema,
      table_name,
      column_name,
      data_type,
      is_nullable
    FROM information_schema.columns
    WHERE table_schema IN ('public', 'payload')
      AND table_name IN (
        'admins', 'posts', 'media', 'blog_categories',
        'tags', 'folders', 'inquiries', 'post_tags', 'media_tags'
      )
    ORDER BY table_name, table_schema, ordinal_position
  `)

  for (const row of result.rows) {
    console.log(
      `${row.table_schema}.${row.table_name}.${row.column_name} | ${row.data_type} | nullable=${row.is_nullable}`
    )
  }
} catch (error) {
  console.error(error.message)
  process.exitCode = 1
} finally {
  await client.end()
}
