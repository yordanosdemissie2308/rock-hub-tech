import { cache } from 'react'
import defaults from '@/lib/site-content-defaults.json'
import { backendJson, hasSupabasePublicRead, logPublicReadFallback, supabaseRead } from '@/lib/backend'

export type SiteContent = typeof defaults
export type HomeContent = SiteContent['home']
export type AboutContent = SiteContent['about']
export type PortfolioContent = SiteContent['portfolio']
export type ServicesContent = SiteContent['services']
export type ContactContent = SiteContent['contact']
export type NavigationContent = SiteContent['navigation']
export type ContentLink = HomeContent['hero']['primary']
export type ContentImage = HomeContent['hero']['logo']
export type Project = PortfolioContent['projects'][number]
export type Service = ServicesContent['items'][number]

export const siteSections = ['home', 'about', 'portfolio', 'services', 'contact', 'navigation'] as const
export type SiteSection = (typeof siteSections)[number]

type SavedRows = Array<{ section?: unknown; data?: unknown }>

function mergeContent<T>(fallback: T, saved: unknown): T {
  if (Array.isArray(fallback)) return (Array.isArray(saved) ? saved : fallback) as T
  if (fallback && typeof fallback === 'object') {
    if (!saved || typeof saved !== 'object' || Array.isArray(saved)) return fallback
    const output: Record<string, unknown> = {}
    for (const [key, value] of Object.entries(fallback as Record<string, unknown>)) {
      output[key] = mergeContent(value, (saved as Record<string, unknown>)[key])
    }
    return output as T
  }
  if (saved === undefined || saved === null) return fallback
  return (typeof saved === typeof fallback ? saved : fallback) as T
}

function mergeSections(rows: SavedRows): SiteContent {
  const saved = new Map<string, unknown>()
  for (const row of rows) {
    if (typeof row.section === 'string') saved.set(row.section, row.data)
  }
  return mergeContent(defaults as SiteContent, Object.fromEntries(saved))
}

async function readSavedContent(): Promise<SavedRows> {
  try {
    const sections = await backendJson<Record<string, unknown>>('/site-content')
    return Object.entries(sections).map(([section, data]) => ({ section, data }))
  } catch (error) {
    logPublicReadFallback('Website content', error)
  }
  if (!hasSupabasePublicRead) return []
  try {
    return await supabaseRead<SavedRows>('site_content?select=section,data')
  } catch (error) {
    logPublicReadFallback('Website content fallback', error)
    return []
  }
}

export const getSiteContent = cache(async (): Promise<SiteContent> => {
  return mergeSections(await readSavedContent())
})
