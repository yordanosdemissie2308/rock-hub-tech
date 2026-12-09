export type BlogImage = { url?: string | null; alt?: string | null; width?: number | null; height?: number | null } | string | null
export type BlogTerm = { id?: string; name?: string; slug?: string } | string
export type BlogCategory = { id: string; name: string; slug: string }
export type BlogPost = {
  id: string
  title: string
  slug: string
  excerpt: string
  featuredImage?: BlogImage
  category?: BlogTerm | null
  tags?: BlogTerm[] | null
  author: string
  publishedAt: string
  content?: unknown
  seo?: { title?: string | null; description?: string | null } | null
  destination?: 'blog' | 'insights' | 'both' | null
}

function lexicalText(node: unknown): string {
  if (!node || typeof node !== 'object') return ''
  const value = node as { text?: unknown; children?: unknown[] }
  return `${typeof value.text === 'string' ? value.text : ''} ${(value.children || []).map(lexicalText).join(' ')}`
}

export function getArticlePlainText(content: unknown) {
  if (!content || typeof content !== 'object' || !('root' in content)) return ''
  return lexicalText((content as { root: unknown }).root).trim()
}

export function getReadingTime(content: unknown) {
  const words = getArticlePlainText(content).split(/\s+/).filter(Boolean).length
  return `${Math.max(1, Math.ceil(words / 220))} min read`
}

export function getRelationshipName(value: BlogTerm | null | undefined) {
  if (!value) return 'Insights'
  return typeof value === 'string' ? 'Insights' : value.name || 'Insights'
}

export function getRelationshipId(value: BlogTerm | null | undefined) {
  return typeof value === 'object' && value ? value.id || '' : typeof value === 'string' ? value : ''
}

export function getImageData(value: BlogImage | undefined) {
  if (!value || typeof value === 'string' || !value.url) return null
  return value
}
