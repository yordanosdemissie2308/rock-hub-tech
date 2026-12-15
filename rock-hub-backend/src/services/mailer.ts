import nodemailer from "nodemailer"
import { getSmtpConfig, type SmtpConfig } from "../config/env.js"

type SendResult = { ok: true } | { ok: false; code: string; message: string; detail?: string }

function redact(value: string) {
  return value.replace(/([A-Z0-9._%+-])[A-Z0-9._%+-]*(@[A-Z0-9.-]+\.[A-Z]{2,})/gi, (_m, a, b) => `${a}***${b}`)
}

function classify(err: any): { code: string; message: string; detail: string } {
  const code = String(err?.code || err?.responseCode || "SMTP_ERROR")
  const resp = String(err?.response || err?.message || "")
  const lower = resp.toLowerCase()
  if (code === "EAUTH" || lower.includes("invalid login") || lower.includes("authentication") || lower.includes("username and password not accepted") || lower.includes("auth")) {
    return {
      code: "SMTP_AUTH_FAILED",
      message: "SMTP authentication failed. Verify SMTP_USER/SMTP_PASS and provider authorization (many providers require an app password or SMTP authorization, not the normal account password).",
      detail: redact(resp).slice(0, 400),
    }
  }
  if (code === "ESOCKET" || code === "ECONNECTION" || code === "ETIMEDOUT" || lower.includes("timeout") || lower.includes("connect")) {
    return { code: "SMTP_CONNECTION_FAILED", message: "Could not connect to the SMTP server. Check SMTP_HOST/SMTP_PORT/SMTP_SECURE and network access.", detail: redact(resp).slice(0, 400) }
  }
  if (code === "EENVELOPE" || lower.includes("recipient") || lower.includes("sender")) {
    return { code: "SMTP_ENVELOPE_REJECTED", message: "The mail server rejected the sender or recipient address.", detail: redact(resp).slice(0, 400) }
  }
  if (code === "DEPTH_ZERO_SELF_SIGNED_CERT" || lower.includes("self signed") || lower.includes("certificate")) {
    return { code: "SMTP_TLS_FAILED", message: "SMTP TLS certificate validation failed. Check SMTP_SECURE/port or the provider certificate.", detail: redact(resp).slice(0, 400) }
  }
  return { code: "SMTP_SEND_FAILED", message: "The SMTP provider could not send the email. Check server mail configuration.", detail: redact(resp).slice(0, 400) }
}

let cached: { key: string; transporter: ReturnType<typeof nodemailer.createTransport> } | null = null
function keyOf(c: SmtpConfig) { return JSON.stringify({ h: c.host, p: c.port, s: c.secure, u: c.user, f: c.fromEmail, t: c.tlsRejectUnauthorized }) }

export function getMailerStatus() {
  try {
    const cfg = getSmtpConfig()
    if (!cfg) return { configured: false, message: "SMTP is not configured (SMTP_* env vars missing)." }
    return { configured: true, host: cfg.host, port: cfg.port, secure: cfg.secure, user: redact(cfg.user), fromEmail: cfg.fromEmail, fromName: cfg.fromName }
  } catch (e: any) {
    return { configured: false, message: e?.message || "Invalid SMTP configuration" }
  }
}

export async function verifySmtpConnection(): Promise<SendResult & { status?: any }> {
  let cfg: SmtpConfig
  try { const c = getSmtpConfig(); if (!c) return { ok: false, code: "SMTP_NOT_CONFIGURED", message: "SMTP is not configured. Set SMTP_HOST/SMTP_PORT/SMTP_USER/SMTP_PASS/SMTP_FROM_EMAIL." }; cfg = c }
  catch (e: any) { return { ok: false, code: "SMTP_CONFIG_INVALID", message: e?.message || "Invalid SMTP configuration" } }
  try {
    const t = getTransporter(cfg)
    await t.verify()
    return { ok: true, status: getMailerStatus() }
  } catch (e: any) {
    const c = classify(e); return { ok: false, ...c }
  }
}

function getTransporter(cfg: SmtpConfig) {
  const k = keyOf(cfg)
  if (cached && cached.key === k) return cached.transporter
  const transporter = nodemailer.createTransport({
    host: cfg.host,
    port: cfg.port,
    secure: cfg.secure,
    auth: { user: cfg.user, pass: cfg.pass },
    tls: { rejectUnauthorized: cfg.tlsRejectUnauthorized },
    connectionTimeout: 10_000,
    greetingTimeout: 10_000,
    socketTimeout: 15_000,
  })
  cached = { key: k, transporter }
  return transporter
}

export async function sendMail(input: { to: string; subject: string; text: string; html: string }): Promise<SendResult> {
  let cfg: SmtpConfig
  try { const c = getSmtpConfig(); if (!c) return { ok: false, code: "SMTP_NOT_CONFIGURED", message: "SMTP is not configured on the server." }; cfg = c }
  catch (e: any) { return { ok: false, code: "SMTP_CONFIG_INVALID", message: e?.message || "Invalid SMTP configuration" } }
  try {
    const transporter = getTransporter(cfg)
    await transporter.sendMail({
      from: cfg.fromName ? `"${cfg.fromName.replace(/"/g, "")}" <${cfg.fromEmail}>` : cfg.fromEmail,
      to: input.to,
      subject: input.subject,
      text: input.text,
      html: input.html,
    })
    return { ok: true }
  } catch (e: any) {
    const c = classify(e)
    return { ok: false, ...c }
  }
}
