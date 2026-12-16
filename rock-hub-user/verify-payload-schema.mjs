import 'dotenv/config'
import pg from 'pg'

const client = new pg.Client({
  connectionString: process.env.DATABASE_URL,
  ssl: { rejectUnauthorized: false },
})

try {
  await client.connect()

  const permissions = await client.query(`
    SELECT
      has_schema_privilege(current_user, 'payload', 'USAGE') AS can_use,
      has_schema_privilege(current_user, 'payload', 'CREATE') AS can_create
  `)

  const tables = await client.query(`
    SELECT table_name
    FROM information_schema.tables
    WHERE table_schema = 'payload'
    ORDER BY table_name
  `)

  console.log('Permissions:', permissions.rows[0])
  console.log('Existing Payload tables:', tables.rows)
} finally {
  await client.end()
}
