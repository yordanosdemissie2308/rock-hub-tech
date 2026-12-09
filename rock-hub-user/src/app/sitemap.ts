import type { MetadataRoute } from 'next'
import { technologies } from '@/lib/company'
import { getPublishedPostSlugs } from '@/lib/blog'

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'
  const postSlugs = await getPublishedPostSlugs()
  const paths = ['', '/about', '/technologies', ...technologies.map(item => `/technologies/${item.slug}`), '/partners', '/founders', '/brand', '/insights', '/contact', '/privacy', '/terms', ...postSlugs.map(slug => `/insights/${slug}`)]
  return paths.map(path => ({ url: `${base}${path}`, changeFrequency: 'monthly', priority: path === '' ? 1 : path.startsWith('/insights/') ? 0.6 : 0.7 }))
}
