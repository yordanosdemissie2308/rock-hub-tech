import { backendFetch, hasSupabasePublicRead, logPublicReadFallback, supabaseRead } from '@/lib/backend'
import { technologies } from '@/lib/company'

export type PublicProject = {
  id?: string
  name: string
  slug: string
  shortDescription?: string | null
  description?: string | null
  sector?: string | null
  platformType?: string | null
  websiteUrl?: string | null
  androidUrl?: string | null
  iosUrl?: string | null
  additionalUrl?: string | null
  logoUrl?: string | null
  coverImageUrl?: string | null
  capabilities?: string[] | null
  status?: string
  featured?: boolean
  displayOrder?: number
  createdAt?: string | null
  updatedAt?:string | null
}

function normalize(row:any):PublicProject{
  return {
    id: row.id,
    name: row.name || '',
    slug: row.slug || '',
    shortDescription: row.shortDescription ?? row.short_description ?? null,
    description: row.description ?? row.description ?? null,
    sector: row.sector ?? null,
    platformType: row.platformType ?? row.platform_type ?? null,
    websiteUrl: row.websiteUrl ?? row.website_url ?? row.url ?? null,
    androidUrl: row.androidUrl ?? row.android_url ?? null,
    iosUrl: row.iosUrl ?? row.ios_url ?? null,
    additionalUrl: row.additionalUrl ?? row.additional_url ?? null,
    logoUrl: row.logoUrl ?? row.logo_url ?? null,
    coverImageUrl: row.coverImageUrl ?? row.cover_image_url ?? row.image?.url ?? null,
    capabilities: Array.isArray(row.capabilities) ? row.capabilities : [],
    status: row.status || 'published',
    featured: Boolean(row.featured),
    displayOrder: Number(row.displayOrder ?? row.display_order ?? 0),
    createdAt: row.createdAt ?? row.created_at ?? null,
    updatedAt: row.updatedAt ?? row.updated_at ?? null,
  }
}

const fallbackProjects: PublicProject[] = technologies.map((t, i) => ({
  name: t.name,
  slug: t.slug,
  shortDescription: t.description,
  description: t.description,
  sector: t.sector,
  platformType: t.platformType,
  websiteUrl: (t as any).url || null,
  androidUrl: null,
  iosUrl: null,
  additionalUrl: null,
  logoUrl: null,
  coverImageUrl: null,
  capabilities: t.capabilities || [],
  status: 'published',
  featured: i < 3,
  displayOrder: i,
}))

export function fallbackPublicProjects(){ return fallbackProjects }

async function readBackendProjects(path: string): Promise<{ docs: any[] | null; recoverable: boolean; error?: unknown }> {
  try {
    const res = await backendFetch(path)
    const body = await res.json().catch(() => null) as any
    if (res.ok && body?.success !== false) {
      const data = body?.data
      const docs = Array.isArray(data) ? data : data?.docs ? data.docs : data ? [data] : []
      return { docs, recoverable: false }
    }
    const code = body?.error?.code
    const recoverable = code === 'DB_SCHEMA_MISSING' || code === 'DB_SCHEMA_MISMATCH'
    return { docs: null, recoverable, error: body?.error?.message || `Backend request failed (${res.status})` }
  } catch (error) {
    return { docs: null, recoverable: false, error }
  }
}

export async function getPublicProjects(): Promise<PublicProject[]> {
  const result = await readBackendProjects('/projects?limit=100')
  if (result.docs) {
    return result.docs.map(normalize).filter(p => p.slug && p.name)
  } else if (!result.recoverable) {
    logPublicReadFallback('Projects', result.error)
  }

  if (hasSupabasePublicRead) {
    try {
      const rows = await supabaseRead<any[]>('projects?select=*&status=eq.published&order=display_order.asc,updated_at.desc')
      return (rows || []).map(normalize).filter(p => p.slug && p.name)
    } catch (error) {
      if (!result.recoverable) logPublicReadFallback('Projects fallback', error)
    }
  }
  return fallbackProjects
}

export async function getPublicProjectBySlug(slug: string): Promise<PublicProject | null> {
  const result = await readBackendProjects('/projects/' + encodeURIComponent(slug))
  if (result.docs) {
    const p = result.docs[0] ? normalize(result.docs[0]) : null
    if (p?.slug) return p
  } else if (!result.recoverable) {
    logPublicReadFallback('Project detail', result.error)
  }

  if (hasSupabasePublicRead) {
    try {
      const rows = await supabaseRead<any[]>(`projects?select=*&slug=eq.${encodeURIComponent(slug)}&status=eq.published&limit=1`)
      const p = rows?.[0] ? normalize(rows[0]) : null
      if (p?.slug) return p
    } catch (error) {
      if (!result.recoverable) logPublicReadFallback('Project detail fallback', error)
    }
  }
  return fallbackProjects.find(p => p.slug === slug) || null
}
