import type { FastifyInstance, FastifyRequest } from "fastify"
import { z } from "zod"
import { createClient } from "@supabase/supabase-js"
import { adminAccountEmailRedirectUrl, adminPasswordResetRedirectUrl, env } from "../config/env.js"
import { supabaseAdmin, supabasePublic } from "../config/supabase.js"
import { table } from "../repositories/database.js"
import { fail } from "../lib/errors.js"
import { sendMail, verifySmtpConnection } from "../services/mailer.js"
import { buildResetUrl, createPasswordResetToken, findValidResetToken, consumeResetToken, invalidateAdminResetTokens } from "../services/password-reset.js"

const opts = { path: "/", httpOnly: true, sameSite: env.COOKIE_SAME_SITE, secure: env.COOKIE_SECURE === "true" }
const resetRequest = z.object({ email: z.string().trim().email().max(320) }).strict()
// Accept our token-based reset (preferred) and legacy Supabase recovery accessToken.
const passwordUpdate = z.object({
  token: z.string().min(20).max(2048).optional(),
  accessToken: z.string().min(20).max(8192).optional(),
  password: z.string().min(8).max(128),
}).strict().refine((p) => Boolean(p.token || p.accessToken), { message: "Reset token is required" })
const accountCredentialUpdate = z.object({ currentPassword: z.string().min(1).max(128), email: z.string().trim().email().max(320).optional(), password: z.string().min(8).max(128).optional() }).strict().refine((p) => Boolean(p.email) !== Boolean(p.password))

function createRequestAuthClient() {
  const values = new Map<string, string>()
  return createClient(env.SUPABASE_URL, env.SUPABASE_PUBLISHABLE_KEY, { auth: { persistSession: true, autoRefreshToken: false, detectSessionInUrl: false, storage: { getItem: async (key) => values.get(key) ?? null, setItem: async (key, value) => { values.set(key, value) }, removeItem: async (key) => { values.delete(key) } } } })
}

const genericReset = { success: true, data: null, message: "If an eligible administrator account exists, password reset instructions will be sent to your email." }

function escapeHtml(v: string) { return v.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c] || c)) }

async function dispatchResetEmail(email: string, resetUrl: string) {
  const safeUrl = escapeHtml(resetUrl)
  const subject = "Reset your Rock Hub administrator password"
  const text = `A password reset was requested for your Rock Hub administrator account.\n\nReset your password using this secure link (valid for 30 minutes, single use):\n${resetUrl}\n\nIf you did not request this, you can ignore this email.`
  const html = `<div style="font-family:Arial,sans-serif;line-height:1.6;color:#1f1f1f;max-width:560px"><h2 style="margin:0 0 12px">Reset your Rock Hub password</h2><p>A password reset was requested for your Rock Hub administrator account.</p><p><a href="${safeUrl}" style="display:inline-block;padding:12px 18px;background:#c8a44a;color:#111;text-decoration:none;border-radius:6px;font-weight:700">Reset password</a></p><p style="font-size:13px;color:#555">This secure link is valid for 30 minutes and can be used once. If you did not request this, you can ignore this email.</p><p style="font-size:12px;color:#777;word-break:break-word">If the button does not work, copy this link:<br>${safeUrl}</p></div>`
  return sendMail({ to: email, subject, text, html })
}

export async function resolveAdmin(token?: string) {
  if (!token) return undefined
  try {
    const { data, error } = await supabasePublic.auth.getUser(token)
    if (error || !data.user) return undefined
    const { data: row, error: dbError } = await table("admins").select("id,email,auth_user_id").eq("auth_user_id", data.user.id).eq("active", true).maybeSingle()
    if (dbError || !row) return undefined
    const email = data.user.email?.toLowerCase() ?? row.email
    if (email && email !== row.email?.toLowerCase()) {
      const synced = await table("admins").update({ email, updated_at: new Date().toISOString() }).eq("id", row.id)
      if (!synced.error) row.email = email
    }
    return { id: row.id, email, authUserId: data.user.id }
  } catch { return undefined }
}

export async function registerAuthRoutes(app: FastifyInstance) {
  app.post("/api/admins/password-reset", { config: { rateLimit: { max: 3, timeWindow: "1 hour" } } }, async (req: FastifyRequest) => {
    const p = resetRequest.parse(req.body)
    const email = p.email.toLowerCase()
    const { data: admin, error: lookupError } = await table("admins").select("id,email,auth_user_id").ilike("email", email).eq("active", true).maybeSingle()
    if (lookupError) { req.log.warn({ err: { code: (lookupError as any).code, message: (lookupError as any).message } }, "Administrator password reset lookup failed"); return genericReset }
    if (admin) {
      const tokenResult = await createPasswordResetToken(admin.id, { ip: req.ip, userAgent: String(req.headers["user-agent"] || "") })
      if (!tokenResult.ok) {
        req.log.warn({ err: { code: (tokenResult.error as any)?.code, message: (tokenResult.error as any)?.message } }, "Administrator password reset token creation failed")
        return genericReset
      }
      const resetUrl = buildResetUrl(adminPasswordResetRedirectUrl, tokenResult.token)
      const sent = await dispatchResetEmail(admin.email || email, resetUrl)
      if (!sent.ok) {
        // Do not expose email/config details to client; log actionable diagnostic server-side only.
        req.log.warn({ code: sent.code, detail: sent.detail }, "Administrator password reset email dispatch failed")
      } else {
        req.log.info({ adminId: admin.id }, "Administrator password reset email dispatched")
      }
    }
    return genericReset
  })

  app.post("/api/admins/password-update", { config: { rateLimit: { max: 5, timeWindow: "1 hour" } } }, async (req: any) => {
    const p = passwordUpdate.parse(req.body)

    // Preferred: backend-managed single-use token.
    if (p.token) {
      const found = await findValidResetToken(p.token)
      if (!found.ok) { req.log.error({ err: { code: (found.error as any)?.code, message: (found.error as any)?.message } }, "Password reset token lookup failed"); fail(503, "Password reset is temporarily unavailable", "RESET_UNAVAILABLE") }
      if (!found.record) fail(401, "Password reset link is invalid or expired", "INVALID_RESET_TOKEN")
      const { data: admin, error: adminError } = await table("admins").select("id,auth_user_id,email").eq("id", found.record.admin_id).eq("active", true).maybeSingle()
      if (adminError) { req.log.error({ err: { code: (adminError as any)?.code, message: (adminError as any)?.message } }, "Password reset admin lookup failed"); fail(503, "Password reset is temporarily unavailable", "RESET_UNAVAILABLE") }
      if (!admin || !admin.auth_user_id) fail(403, "Password reset is not available for this account", "FORBIDDEN")
      const updated = await supabaseAdmin.auth.admin.updateUserById(admin.auth_user_id, { password: p.password })
      if (updated.error) {
        req.log.warn({ code: (updated.error as any)?.code }, "Password reset update failed")
        fail(400, "Password could not be updated", "PASSWORD_UPDATE_FAILED")
      }
      const consumed = await consumeResetToken(found.record.id, admin.id)
      if (!consumed.ok || !consumed.consumed) {
        // Password already changed but token race/invalid; force-invalidate outstanding tokens.
        req.log.warn({ adminId: admin.id }, "Password reset token consume failed after password update")
      }
      await invalidateAdminResetTokens(admin.id)
      return { success: true, data: null, message: "Password updated" }
    }

    // Legacy fallback: Supabase recovery access token (keeps older links working).
    const { data, error } = await supabasePublic.auth.getUser(p.accessToken!)
    if (error || !data.user) fail(401, "Password reset link is invalid or expired", "UNAUTHENTICATED")
    const { data: admin, error: adminError } = await table("admins").select("id").eq("auth_user_id", data.user.id).eq("active", true).maybeSingle()
    if (adminError) fail(503, "Password reset is temporarily unavailable", "RESET_UNAVAILABLE")
    if (!admin) fail(403, "Password reset is not available for this account", "FORBIDDEN")
    const updated = await supabaseAdmin.auth.admin.updateUserById(data.user.id, { password: p.password })
    if (updated.error) fail(400, "Password could not be updated", "PASSWORD_UPDATE_FAILED")
    await invalidateAdminResetTokens(admin.id)
    return { success: true, data: null, message: "Password updated" }
  })

  // Admin-only SMTP diagnostic (no secrets returned).
  app.get("/api/admins/email-health", { preHandler: requireAdmin }, async () => {
    const status = await verifySmtpConnection()
    if (!status.ok) return { success: false, data: { ok: false, code: status.code, message: status.message }, message: "SMTP check failed" }
    return { success: true, data: { ok: true, ...(status.status || {}) }, message: "SMTP connection verified" }
  })

  app.patch("/api/admins/me/credentials", { preHandler: requireAdmin, config: { rateLimit: { max: 5, timeWindow: "1 hour" } } }, async (req: any) => {
    const p = accountCredentialUpdate.parse(req.body)
    const admin = req.admin!
    const auth = createRequestAuthClient()
    const verified = await auth.auth.signInWithPassword({ email: admin.email, password: p.currentPassword })
    if (verified.error || verified.data.user?.id !== admin.authUserId) fail(401, "Current password is incorrect", "INVALID_CREDENTIALS")
    if (p.email) {
      const email = p.email.toLowerCase()
      if (email === admin.email.toLowerCase()) fail(400, "Enter a different email address", "VALIDATION_ERROR")
      const changed = await auth.auth.updateUser({ email }, { emailRedirectTo: adminAccountEmailRedirectUrl })
      if (changed.error) fail(400, "Email could not be updated. Check the address and try again.", "ACCOUNT_UPDATE_FAILED")
      return { success: true, data: { emailChangePending: true }, message: "Confirmation instructions were sent. Verify the new address to finish changing your login email." }
    }
    const changed = await auth.auth.updateUser({ password: p.password! })
    if (changed.error) fail(400, "Password could not be updated", "ACCOUNT_UPDATE_FAILED")
    return { success: true, data: { emailChangePending: false }, message: "Password updated successfully" }
  })

  app.get("/api/admins/me", async (req, reply) => req.admin ? { success: true, data: { id: req.admin.id, email: req.admin.email, collection: "admins" } } : reply.code(401).send({ success: false, error: { code: "UNAUTHENTICATED", message: "Authentication required" } }))
  app.post("/api/admins/login", { config: { rateLimit: { max: 10, timeWindow: "1 minute" } } }, async (req: any, reply) => {
    const p = z.object({ email: z.string().trim().email().max(320), password: z.string().min(1).max(128) }).strict().parse(req.body)
    const { data, error } = await supabasePublic.auth.signInWithPassword({ email: p.email, password: p.password })
    if (error || !data.session) fail(401, "Invalid email or password", "UNAUTHENTICATED")
    const admin = await resolveAdmin(data.session.access_token)
    if (!admin) fail(403, "Administrator access is not enabled for this account", "FORBIDDEN")
    reply.setCookie("rh_access_token", data.session.access_token, { ...opts, maxAge: data.session.expires_in })
    reply.setCookie("rh_refresh_token", data.session.refresh_token, { ...opts, maxAge: 2592000 })
    return { success: true, data: { id: admin.id, email: admin.email, collection: "admins" }, message: "Signed in" }
  })
  app.post("/api/admins/refresh", async (req: any, reply) => {
    const token = req.cookies.rh_refresh_token
    if (!token) fail(401, "Session expired", "UNAUTHENTICATED")
    const { data, error } = await supabasePublic.auth.refreshSession({ refresh_token: token })
    if (error || !data.session) fail(401, "Session expired", "UNAUTHENTICATED")
    const admin = await resolveAdmin(data.session.access_token)
    if (!admin) fail(403, "Administrator access is disabled", "FORBIDDEN")
    reply.setCookie("rh_access_token", data.session.access_token, { ...opts, maxAge: data.session.expires_in })
    reply.setCookie("rh_refresh_token", data.session.refresh_token, { ...opts, maxAge: 2592000 })
    return { success: true, data: { id: admin.id, email: admin.email, collection: "admins" }, message: "Session refreshed" }
  })
  app.post("/api/admins/logout", async (req: any, reply) => {
    const token = req.cookies.rh_access_token
    if (token) await supabaseAdmin.auth.admin.signOut(token, "local").catch(() => undefined)
    reply.clearCookie("rh_access_token", opts); reply.clearCookie("rh_refresh_token", opts)
    return { success: true, data: null, message: "Signed out" }
  })
}

export async function requireAdmin(req: FastifyRequest) { if (!req.admin) fail(401, "Authentication required", "UNAUTHENTICATED") }
