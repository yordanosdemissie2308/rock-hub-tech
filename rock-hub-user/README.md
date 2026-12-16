# Rock Hub User

Next.js 16 + Payload CMS site for Rock Hub.

## Supabase / Payload configuration (safe migration state)

This app is configured to use the official Payload Postgres adapter (`@payloadcms/db-postgres`) and a Supabase Storage adapter for media.

**Important:** the existing public Supabase schema is already used by `rock-hub-backend` and contains live content. This repo does **not** auto-push Payload schema changes into that schema.

- Payload DB connection: `DATABASE_URL` (Supabase Postgres connection string)
- Payload tables schema: `PAYLOAD_DB_SCHEMA` (default `payload`) to avoid clobbering existing `public` tables
- Supabase storage: `SUPABASE_URL`, `SUPABASE_SECRET_KEY`, `SUPABASE_MEDIA_BUCKET` (default `blog-media`)

### Before connecting Payload to existing content tables

1. Inspect existing Supabase tables/data and confirm mapping.
2. Prepare an explicit, reviewed migration (or table mapping) from the existing backend schema to Payload's expected schema.
3. Back up data and get approval before any destructive/schema-changing action.

Do not run destructive SQL or Payload schema push against production data.
