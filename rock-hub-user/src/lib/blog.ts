import { backendJson, hasSupabasePublicRead, logPublicReadFallback, supabaseRead, supabaseReadWithCount } from '@/lib/backend'
import type { BlogCategory, BlogPost } from '@/lib/blog-types'
export type { BlogCategory, BlogImage, BlogPost, BlogTerm } from '@/lib/blog-types'

export type BlogPostList = { docs: BlogPost[]; totalDocs: number; available: boolean }
export type BlogPageResult = { docs: BlogPost[]; totalDocs: number; page: number; error?: string }
type PostPage = { docs: BlogPost[]; totalDocs: number; totalPages?: number; page?: number; limit?: number }
type RawPost = Record<string, unknown>

const postSelect = '*,category:blog_categories(*),featuredImage:media(*)'
const listOrder = 'published_at.desc.nullslast,created_at.desc'

const camelKey = (key: string) => key === '_status' ? key : key.replace(/_([a-z])/g, (_match, letter: string) => letter.toUpperCase())
function camelize(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(camelize)
  if (!value || typeof value !== 'object') return value
  return Object.fromEntries(Object.entries(value as Record<string, unknown>).map(([key, item]) => [camelKey(key), camelize(item)]))
}
function hydratePost(row: RawPost): BlogPost {
  const post = camelize(row) as BlogPost & { createdAt?: string | null; postTags?: Array<{ tag?: unknown }> }
  if (post.postTags) post.tags = post.postTags.map((entry) => entry.tag).filter(Boolean) as BlogPost['tags']
  post.publishedAt = post.publishedAt || post.createdAt || ''
  return post
}

let destinationColumn: boolean | undefined
let destinationProbedAt = 0
async function hasDestinationColumn() {
  if (destinationColumn === true) return true
  if (destinationColumn === false && Date.now() - destinationProbedAt < 60_000) return false
  if (!hasSupabasePublicRead) { destinationColumn = false; destinationProbedAt = Date.now(); return false }
  try {
    await supabaseRead<unknown[]>('posts?select=id,destination&limit=1')
    destinationColumn = true
  } catch {
    destinationColumn = false
  }
  destinationProbedAt = Date.now()
  return destinationColumn
}

type PageInput = { page: number; limit: number; search?: string; category?: string; destination?: 'blog' | 'insights' }

function backendPageQuery(input: PageInput) {
  const params = new URLSearchParams({ page: String(input.page), limit: String(input.limit), destination: input.destination || 'insights' })
  const search = typeof input.search === 'string' ? input.search.trim().slice(0, 100) : ''
  const category = typeof input.category === 'string' ? input.category.trim().slice(0, 100) : ''
  if (search) params.set('search', search)
  if (category) params.set('category', category)
  return params
}

async function backendPostsPage(input: PageInput) {
  return backendJson<PostPage>('/posts?' + backendPageQuery(input))
}

async function fallbackPostFilters(input: Pick<PageInput, 'search' | 'category' | 'destination'>) {
  const now = new Date().toISOString()
  const filters = ['_status.eq.published', `or(published_at.is.null,published_at.lte.${now})`]
  const search = typeof input.search === 'string' ? input.search.replace(/[^a-zA-Z0-9 -]/g, ' ').trim().slice(0, 100) : ''
  if (search) filters.push(`or(title.ilike.*${search}*,excerpt.ilike.*${search}*,author.ilike.*${search}*)`)
  if (input.category) filters.push(`category_id.eq.${input.category}`)
  if (input.destination && await hasDestinationColumn()) filters.push(`or(destination.eq.${input.destination},destination.eq.both,destination.is.null)`)
  return '(' + filters.join(',') + ')'
}

async function supabasePostsPage(input: PageInput) {
  const params = new URLSearchParams({
    select: postSelect,
    order: listOrder,
    limit: String(input.limit),
    offset: String((input.page - 1) * input.limit),
    and: await fallbackPostFilters(input),
  })
  const { rows, total } = await supabaseReadWithCount<RawPost>('posts?' + params)
  const totalDocs = total ?? rows.length
  return { docs: rows.map(hydratePost), totalDocs, totalPages: Math.ceil(totalDocs / input.limit), page: input.page, limit: input.limit }
}

export async function getBlogCategories(): Promise<BlogCategory[]> {
  try {
    const result = await backendJson<{ docs: BlogCategory[] }>('/blog-categories?limit=100')
    return result.docs
  } catch (error) {
    logPublicReadFallback('Blog categories', error)
    try {
      return await supabaseRead<BlogCategory[]>('blog_categories?select=id,name,slug&order=name.asc&limit=100')
    } catch (fallbackError) {
      logPublicReadFallback('Blog categories fallback', fallbackError)
      return []
    }
  }
}

export async function getPublishedPostSlugs(destination?: 'blog' | 'insights'): Promise<string[]> {
  try {
    const first = await backendJson<PostPage>('/posts?limit=100&page=1' + (destination ? '&destination=' + destination : ''))
    const pages = await Promise.all(Array.from({ length: Math.min(99, Math.max(0, (first.totalPages || 1) - 1)) }, (_, index) =>
      backendJson<PostPage>('/posts?limit=100&page=' + (index + 2) + (destination ? '&destination=' + destination : ''))))
    return [...first.docs, ...pages.flatMap((page) => page.docs)].map((post) => post.slug)
  } catch (error) {
    logPublicReadFallback('Published post slugs', error)
    try {
      const result = await supabasePostsPage({ page: 1, limit: 500, destination })
      return result.docs.map((post) => post.slug)
    } catch (fallbackError) {
      logPublicReadFallback('Published post slugs fallback', fallbackError)
      return []
    }
  }
}

export async function getBlogPosts(destination: 'blog' | 'insights' = 'insights'): Promise<BlogPostList> {
  try {
    const result = await backendPostsPage({ page: 1, limit: 12, destination })
    return { docs: result.docs, totalDocs: result.totalDocs, available: true }
  } catch (error) {
    logPublicReadFallback(`Blog posts (${destination})`, error)
    try {
      const result = await supabasePostsPage({ page: 1, limit: 12, destination })
      return { docs: result.docs, totalDocs: result.totalDocs, available: true }
    } catch (fallbackError) {
      logPublicReadFallback(`Blog posts fallback (${destination})`, fallbackError)
      return { docs: [], totalDocs: 0, available: false }
    }
  }
}

export async function getBlogPostBySlug(slug: string, destination?: 'blog' | 'insights'): Promise<BlogPost | null> {
  try {
    return await backendJson<BlogPost>('/posts/slug/' + encodeURIComponent(slug) + (destination ? '?destination=' + destination : ''))
  } catch (error) {
    logPublicReadFallback(`Blog post ${slug}`, error)
    try {
      const params = new URLSearchParams({
        select: postSelect,
        slug: 'eq.' + slug,
        limit: '1',
        and: await fallbackPostFilters({ destination }),
      })
      const rows = await supabaseRead<RawPost[]>('posts?' + params)
      return rows[0] ? hydratePost(rows[0]) : null
    } catch (fallbackError) {
      logPublicReadFallback(`Blog post fallback ${slug}`, fallbackError)
      return null
    }
  }
}

export async function loadBlogPage(input: { page: number; search?: string; category?: string; destination?: 'blog' | 'insights' }): Promise<BlogPageResult> {
  if (!Number.isInteger(input.page) || input.page < 1 || input.page > 10_000) {
    return { docs: [], totalDocs: 0, page: 1, error: 'That page number is not valid.' }
  }
  const pageInput: PageInput = { page: input.page, limit: 12, search: input.search, category: input.category, destination: input.destination || 'insights' }
  try {
    const result = await backendPostsPage(pageInput)
    return { docs: result.docs, totalDocs: result.totalDocs, page: input.page }
  } catch (error) {
    logPublicReadFallback('Blog page load', error)
    try {
      const result = await supabasePostsPage(pageInput)
      return { docs: result.docs, totalDocs: result.totalDocs, page: input.page }
    } catch (fallbackError) {
      logPublicReadFallback('Blog page fallback load', fallbackError)
      return { docs: [], totalDocs: 0, page: input.page, error: 'Articles could not be loaded. Please try again.' }
    }
  }
}
