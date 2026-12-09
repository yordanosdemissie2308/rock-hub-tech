import path from 'path'
import { buildFigmaConfig } from '@payloadcms/figma'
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

const filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(filename)

const figmaOrigin = (() => {
  try { return process.env.FIGMA_PUBLIC_URL ? new URL(process.env.FIGMA_PUBLIC_URL).origin : undefined }
  catch { return undefined }
})()

const payloadAdminOrigins = new Set([
  'http://localhost:3000',
  'http://localhost:5173',
  ...(figmaOrigin ? [figmaOrigin] : []),
  ...(process.env.PAYLOAD_CORS_ORIGINS || '').split(','),
])

export default buildFigmaConfig({
  // The standalone Vite admin uses Payload's HttpOnly auth cookie. Keep its
  // origin allowlist explicit; never use a wildcard for credentialed requests.
  cors: { origins: [...payloadAdminOrigins].map((origin) => origin.trim()).filter(Boolean), headers: ['Content-Type', 'Authorization'] },
  csrf: [...payloadAdminOrigins].map((origin) => origin.trim()).filter(Boolean),
  admin: {
    user: Admins.slug,
    constrainWidth: true,
    dashboard: {
      widgets: [],
      defaultLayout: [
        { widgetSlug: 'activity', width: 'full' },
        { widgetSlug: 'collections', width: 'full' },
      ],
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
  localization: {
    locales: [{ code: 'en', label: 'English' }],
    fallback: true,
    defaultLocale: 'en',
  },
  plugins: [mcpPlugin({})],
  figma: {},
})
