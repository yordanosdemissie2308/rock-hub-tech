const rawBase = (process.env.ROCK_HUB_BACKEND_URL || process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000').trim()
export const backendBase = rawBase.replace(/\/+$/, '').replace(/\/api$/i, '')
export const backendApiUrl = (path: string) => `${backendBase}/api${path.startsWith('/') ? path : `/${path}`}`

const supabaseUrl = (process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL || '').replace(/\/+$/, '')
const supabaseKey = process.env.SUPABASE_PUBLISHABLE_KEY || process.env.SUPABASE_ANON_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || ''
export const hasSupabasePublicRead = Boolean(supabaseUrl && supabaseKey)

const REQUEST_TIMEOUT_MS = 10_000

function failure(message: string, error: unknown) {
  console.error(`[rock-hub] ${message}`, error instanceof Error ? error.message : error)
}

export async function backendFetch(path: string, init: RequestInit = {}, timeoutMs = REQUEST_TIMEOUT_MS) {
  const url = backendApiUrl(path)
  const candidates = [backendBase]
  if (!/^https?:\/\/(localhost|127\.0\.0\.1)(:\\d+)?(?:\/|$)/i.test(backendBase)) {
    candidates.push('http://127.0.0.1:4000')
  }
  let lastError: unknown
  for (const base of [...new Set(candidates)]) {
    const controller = new AbortController()
    const timer = setTimeout(() => controller.abort(), timeoutMs)
    const candidateUrl = `${base.replace(/\/+$/, '').replace(/\/api$/i, '')}/api${path.startsWith('/') ? path : `/${path}`}`
    try {
      return await fetch(candidateUrl, { ...init, cache: init.cache ?? 'no-store', signal: controller.signal })
    } catch (error) {
      lastError = error
      const cause = error instanceof Error && 'cause' in error ? (error as Error & { cause?: unknown }).cause : undefined
      failure(`Backend request failed: ${candidateUrl}`, cause ? `${error instanceof Error ? error.message : error}; cause=${String(cause)}` : error)
    } finally {
      clearTimeout(timer)
    }
  }
  throw lastError instanceof Error ? lastError : new Error('Backend request failed')
}

export async function backendJson<T>(path: string, init: RequestInit = {}): Promise<T> {
  const response = await backendFetch(path, init)
  if (!response.ok) {
    const detail = await response.text().catch(() => '')
    failure(`Backend responded ${response.status} for ${backendApiUrl(path)}`, detail.slice(0, 300))
    throw new Error(`Backend request failed (${response.status})`)
  }
  const body = (await response.json()) as { success?: boolean; data: T; error?: { message?: string } }
  if (body.success === false) throw new Error(body.error?.message || 'Backend request failed')
  return body.data
}

export async function supabaseRead<T>(path: string): Promise<T> {
  if (!hasSupabasePublicRead) throw new Error('Supabase public read fallback is not configured')
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS)
  try {
    const response = await fetch(`${supabaseUrl}/rest/v1/${path}`, {
      headers: { apikey: supabaseKey, Authorization: `Bearer ${supabaseKey}`, Accept: 'application/json' },
      cache: 'no-store',
      signal: controller.signal,
    })
    if (!response.ok) {
      const detail = await response.text().catch(() => '')
      throw new Error(`Supabase public read failed (${response.status}): ${detail.slice(0, 200)}`)
    }
    return (await response.json()) as T
  } finally {
    clearTimeout(timer)
  }
}

export async function supabaseReadWithCount<T>(path: string): Promise<{ rows: T[]; total: number | null }> {
  if (!hasSupabasePublicRead) throw new Error('Supabase public read fallback is not configured')
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS)
  try {
    const response = await fetch(`${supabaseUrl}/rest/v1/${path}`, {
      headers: { apikey: supabaseKey, Authorization: `Bearer ${supabaseKey}`, Accept: 'application/json', Prefer: 'count=exact' },
      cache: 'no-store',
      signal: controller.signal,
    })
    if (!response.ok) {
      const detail = await response.text().catch(() => '')
      throw new Error(`Supabase public read failed (${response.status}): ${detail.slice(0, 200)}`)
    }
    const total = Number(response.headers.get('content-range')?.split('/')[1])
    return { rows: (await response.json()) as T[], total: Number.isFinite(total) ? total : null }
  } finally {
    clearTimeout(timer)
  }
}

export function logPublicReadFallback(scope: string, error: unknown) {
  failure(`${scope} unavailable; attempting Supabase public fallback`, error)
}
