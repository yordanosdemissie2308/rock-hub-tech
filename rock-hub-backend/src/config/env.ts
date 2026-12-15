import "dotenv/config"
import { z } from "zod"

const bool = z.enum(["true", "false"]).default("false")
const schema = z.object({
  SUPABASE_URL: z.string().url(),
  SUPABASE_PUBLISHABLE_KEY: z.string().min(1),
  SUPABASE_SECRET_KEY: z.string().min(1),
  SUPABASE_STORAGE_BUCKET: z.literal("blog-media").default("blog-media"),
  PORT: z.coerce.number().int().min(1).max(65535).default(4000),
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  CORS_ORIGINS: z.string().default("http://localhost:3000,http://localhost:5173"),
  COOKIE_SECURE: z.enum(["true", "false"]).default("false"),
  COOKIE_SAME_SITE: z.enum(["lax", "none"]).default("lax"),
  ADMIN_PASSWORD_RESET_REDIRECT_URL: z.string().url().optional(),
  ADMIN_ACCOUNT_EMAIL_REDIRECT_URL: z.string().url().optional(),
  // SMTP (server-side only). Used for admin password reset emails.
  SMTP_HOST: z.string().trim().min(1).optional(),
  SMTP_PORT: z.coerce.number().int().min(1).max(65535).optional(),
  SMTP_SECURE: z.enum(["true", "false"]).optional(),
  SMTP_USER: z.string().trim().min(1).optional(),
  SMTP_PASS: z.string().min(1).optional(),
  SMTP_FROM_EMAIL: z.string().trim().email().optional(),
  SMTP_FROM_NAME: z.string().trim().min(1).max(120).optional(),
  SMTP_TLS_REJECT_UNAUTHORIZED: z.enum(["true", "false"]).default("true"),
})

export const env = schema.parse(process.env)
if (env.COOKIE_SAME_SITE === "none" && env.COOKIE_SECURE !== "true") throw new Error("COOKIE_SAME_SITE=none requires COOKIE_SECURE=true")
if (env.NODE_ENV === "production" && !env.ADMIN_PASSWORD_RESET_REDIRECT_URL) throw new Error("ADMIN_PASSWORD_RESET_REDIRECT_URL must be configured in production")
export const adminPasswordResetRedirectUrl = env.ADMIN_PASSWORD_RESET_REDIRECT_URL ?? "http://localhost:5173/"
export const corsOrigins = env.CORS_ORIGINS.split(",").map((x) => x.trim()).filter(Boolean)
export const adminAccountEmailRedirectUrl = env.ADMIN_ACCOUNT_EMAIL_REDIRECT_URL ?? adminPasswordResetRedirectUrl

export type SmtpConfig = { host: string; port: number; secure: boolean; user: string; pass: string; fromEmail: string; fromName: string; tlsRejectUnauthorized: boolean }
export function getSmtpConfig(): SmtpConfig | null {
  const any = env.SMTP_HOST || env.SMTP_PORT || env.SMTP_USER || env.SMTP_PASS || env.SMTP_FROM_EMAIL
  if (!any) return null
  const missing: string[] = []
  if (!env.SMTP_HOST) missing.push("SMTP_HOST")
  if (!env.SMTP_PORT) missing.push("SMTP_PORT")
  if (!env.SMTP_USER) missing.push("SMTP_USER")
  if (!env.SMTP_PASS) missing.push("SMTP_PASS")
  if (!env.SMTP_FROM_EMAIL) missing.push("SMTP_FROM_EMAIL")
  if (missing.length) throw new Error(`SMTP configuration incomplete: missing ${missing.join(", ")}`)
  const port = env.SMTP_PORT!
  const secure = env.SMTP_SECURE ? env.SMTP_SECURE === "true" : port === 465
  return { host: env.SMTP_HOST!, port, secure, user: env.SMTP_USER!, pass: env.SMTP_PASS!, fromEmail: env.SMTP_FROM_EMAIL!, fromName: env.SMTP_FROM_NAME || "Rock Hub", tlsRejectUnauthorized: env.SMTP_TLS_REJECT_UNAUTHORIZED === "true" }
}
