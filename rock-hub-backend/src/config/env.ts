import 'dotenv/config'
import {z} from 'zod'
const schema=z.object({SUPABASE_URL:z.string().url(),SUPABASE_PUBLISHABLE_KEY:z.string().min(1),SUPABASE_SECRET_KEY:z.string().min(1),SUPABASE_STORAGE_BUCKET:z.literal('blog-media').default('blog-media'),PORT:z.coerce.number().int().min(1).max(65535).default(4000),NODE_ENV:z.enum(['development','test','production']).default('development'),CORS_ORIGINS:z.string().default('http://localhost:3000,http://localhost:5173'),COOKIE_SECURE:z.enum(['true','false']).default('false'),COOKIE_SAME_SITE:z.enum(['lax','none']).default('lax'),ADMIN_PASSWORD_RESET_REDIRECT_URL:z.string().url().optional(),ADMIN_ACCOUNT_EMAIL_REDIRECT_URL:z.string().url().optional()})
export const env=schema.parse(process.env)
if(env.COOKIE_SAME_SITE==='none'&&env.COOKIE_SECURE!=='true')throw new Error('COOKIE_SAME_SITE=none requires COOKIE_SECURE=true')
if(env.NODE_ENV==='production'&&!env.ADMIN_PASSWORD_RESET_REDIRECT_URL)throw new Error('ADMIN_PASSWORD_RESET_REDIRECT_URL must be configured in production')
export const adminPasswordResetRedirectUrl=env.ADMIN_PASSWORD_RESET_REDIRECT_URL??'http://localhost:5173/'
export const corsOrigins=env.CORS_ORIGINS.split(',').map(x=>x.trim()).filter(Boolean)

export const adminAccountEmailRedirectUrl=env.ADMIN_ACCOUNT_EMAIL_REDIRECT_URL??adminPasswordResetRedirectUrl

