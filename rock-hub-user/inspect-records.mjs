
import 'dotenv/config'
import pg from 'pg'

const client = new pg.Client({
  connectionString: process.env.DATABASE_URL,
  ssl: { rejectUnauthorized: false },
})

try {
  await client.connect()

  for (const table of ['posts', 'blog_categories', 'media']) {
    console.log(`\n========== ${table.toUpperCase()} ==========`)

    const result = await client.query(
      `SELECT * FROM public."${table}" ORDER BY created_at ASC`
    )

    console.dir(result.rows, {
      depth: null,
      colors: false,
    })
  }
} catch (error) {
  console.error(error)
  process.exitCode = 1
} finally {
  await client.end()
}
