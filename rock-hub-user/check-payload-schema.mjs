import 'dotenv/config'
import pg from 'pg'

const client = new pg.Client({
  connectionString: process.env.DATABASE_URL,
  ssl: { rejectUnauthorized: false },
})

try {
  await client.connect()

  const result = await client.query(`
    SELECT schema_name
    FROM information_schema.schemata
    WHERE schema_name = 'payload'
  `)

  console.log('Payload schema exists:', result.rowCount > 0)
  console.log(result.rows)
} finally {
  await client.end()
}
