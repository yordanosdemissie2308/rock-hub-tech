import 'dotenv/config'
import pg from 'pg'

const client = new pg.Client({
  connectionString: process.env.DATABASE_URL,
  ssl: { rejectUnauthorized: false },
})

try {
  await client.connect()

  await client.query('CREATE SCHEMA IF NOT EXISTS payload')

  const result = await client.query(`
    SELECT schema_name
    FROM information_schema.schemata
    WHERE schema_name = 'payload'
  `)

  console.log('Payload schema created:', result.rowCount === 1)
  console.log(result.rows)
} catch (error) {
  console.error('Schema creation failed:', error.message)
  process.exitCode = 1
} finally {
  await client.end()
}
