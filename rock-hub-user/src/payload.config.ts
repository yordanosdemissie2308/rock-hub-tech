import path from 'path'
import { buildConfig } from 'payload'
import { postgresAdapter } from '@payloadcms/db-postgres'
import { cloudStoragePlugin } from '@payloadcms/plugin-cloud-storage'
import { mcpPlugin } from '@payloadcms/plugin-mcp'
import { en as adminLanguage } from '@payloadcms/translations/languages/en'
import { fileURLToPath } from 'url'
import { Admins } from './collections/Admins'
import { Media } from './collections/Media'
import { Folders } from './collections/Folders'
import { Tags } from './collections/Tags'
import { Inquiries } from './collections/Inquiries'
import { BlogCategories } from './collections/BlogCategories'
import { Posts } from './collections/Posts'
import { supabaseStorageAdapter } from './lib/supabaseStorageAdapter'

const filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(filename)

const serverURL = process.env.PAYLOAD_PUBLIC_SERVER_URL || process.env.NEXT_PUBLIC_SITE_URL
const configuredOrigins = (process.env.PAYLOAD_CORS_ORIGINS || '')
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean)

const payloadAdminOrigins = Array.from(new Set([
  'http://localhost:3000',
  'http://localhost:5173',
  ...(serverURL ? [serverURL] : []),
  ...configuredOrigins,
]))

const databaseURL = process.env.DATABASE_URL || process.env.POSTGRES_URL || 'postgresql://postgres:postgres@127.0.0.1:5432/postgres'

export default buildConfig({
  serverURL,
  secret: process.env.PAYLOAD_SECRET || 'REPLACE_WITH_PAYLOAD_SECRET',
  db: postgresAdapter({
    pool: {
      connectionString: databaseURL,
    },
    // IMPORTANT: existing Supabase public schema is used by rock-hub-backend.
    // Do not auto-push or mutate it. A reviewed migration/mapping is required
    // before Payload can safely read/write the existing content tables.
    schemaName: process.env.PAYLOAD_DB_SCHEMA || 'payload',
    push: false,
    migrationDir: path.resolve(dirname, 'migrations'),
  }),
  cors: {
    origins: payloadAdminOrigins,
    headers: ['Content-Type', 'Authorization'],
  },
  csrf: payloadAdminOrigins,
  admin: {
    user: Admins.slug,
    meta: {
      titleSuffix: '- Rock Hub CMS',
    },
    importMap: {
      baseDir: path.resolve(dirname),
    },
  },
  i18n: {
    fallbackLanguage: 'en',
    supportedLanguages: { en: adminLanguage },
  },
  collections: [Admins, Media, Folders, Tags, BlogCategories, Posts, Inquiries],
  typescript: {
    outputFile: path.resolve(dirname, 'payload-types.ts'),
  },
  plugins: [
    mcpPlugin({}),
    cloudStoragePlugin({
      collections: {
media: {
  adapter: supabaseStorageAdapter({
    bucket: process.env.SUPABASE_MEDIA_BUCKET || 'blog-media',
  }),
  prefix: process.env.SUPABASE_MEDIA_PREFIX || 'payload-media',
  disableLocalStorage: true,
},      },
    }),
  ],
})
