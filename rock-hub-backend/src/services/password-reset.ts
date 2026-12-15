import { createHash, randomBytes } from "node:crypto"
import { table } from "../repositories/database.js"

const TOKEN_TTL_MINUTES = 30
const TOKEN_BYTES = 32

export function hashResetToken(token: string) {
  return createHash("sha256").update(token).digest("hex")
}

export function generateResetToken() {
  const token = randomBytes(TOKEN_BYTES).toString("base64url")
  return { token, tokenHash: hashResetToken(token), expiresAt: new Date(Date.now() + TOKEN_TTL_MINUTES * 60_000).toISOString() }
}

export function buildResetUrl(baseUrl: string, token: string) {
  const url = new URL(baseUrl)
  // Put token in hash so it is not sent to servers in Referer/query logs by default.
  const params = new URLSearchParams(url.hash.replace(/^#/, ""))
  params.set("type", "recovery")
  params.set("token", token)
  url.hash = params.toString()
  return url.toString()
}

export async function createPasswordResetToken(adminId: string, meta: { ip?: string; userAgent?: string }) {
  const rec = generateResetToken()
  const { error } = await table("admin_password_reset_tokens").insert({
    admin_id: adminId,
    token_hash: rec.tokenHash,
    expires_at: rec.expiresAt,
    requested_ip: meta.ip || null,
    user_agent: (meta.userAgent || "").slice(0, 500) || null,
  })
  if (error) return { ok: false as const, error }
  return { ok: true as const, ...rec }
}

export async function findValidResetToken(token: string) {
  const tokenHash = hashResetToken(token)
  const now = new Date().toISOString()
  const { data, error } = await table("admin_password_reset_tokens")
    .select("id,admin_id,expires_at,used_at")
    .eq("token_hash", tokenHash)
    .is("used_at", null)
    .gt("expires_at", now)
    .maybeSingle()
  if (error) return { ok: false as const, error }
  if (!data) return { ok: true as const, record: null }
  return { ok: true as const, record: data as { id: string; admin_id: string; expires_at: string; used_at: string | null } }
}

export async function consumeResetToken(tokenId: string, adminId: string) {
  const now = new Date().toISOString()
  const { data, error } = await table("admin_password_reset_tokens")
    .update({ used_at: now })
    .eq("id", tokenId)
    .eq("admin_id", adminId)
    .is("used_at", null)
    .select("id")
    .maybeSingle()
  if (error) return { ok: false as const, error }
  return { ok: true as const, consumed: Boolean(data) }
}

export async function invalidateAdminResetTokens(adminId: string) {
  // best-effort cleanup of outstanding tokens for this admin
  await table("admin_password_reset_tokens").update({ used_at: new Date().toISOString() }).eq("admin_id", adminId).is("used_at", null)
}
