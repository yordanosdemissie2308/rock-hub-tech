import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ArticleContent } from '@/components/ArticleContent'
import { RelatedPosts, ShareArticle } from '@/components/BlogComponents'
import { getBlogPostBySlug, getBlogPosts, getPublishedPostSlugs } from '@/lib/blog'
import { getImageData, getReadingTime, getRelationshipId, getRelationshipName } from '@/lib/blog-types'
import type { BlogPost } from '@/lib/blog-types'

export type ArticleRouteProps = { params: Promise<{ slug: string }> }
type Destination = 'blog' | 'insights'
const route = (destination: Destination) => destination === 'blog' ? '/blog' : '/insights'

export const dynamicParams = true

export async function articleStaticParams(destination: Destination) {
  const slugs = await getPublishedPostSlugs(destination)
  return slugs.map((slug) => ({ slug }))
}

export async function articleMetadata({ params }: ArticleRouteProps, destination: Destination): Promise<Metadata> {
  const { slug } = await params
  const post = await getBlogPostBySlug(slug, destination)
  if (!post) return { title: 'Article not found' }
  const image = getImageData(post.featuredImage)
  return {
    title: post.seo?.title || post.title,
    description: post.seo?.description || post.excerpt,
    openGraph: { type: 'article', title: post.seo?.title || post.title, description: post.seo?.description || post.excerpt, publishedTime: post.publishedAt, authors: [post.author], images: image?.url ? [image.url] : undefined },
  }
}

export async function ArticlePage({ params, destination }: ArticleRouteProps & { destination: Destination }) {
  const { slug } = await params
  const [post, result] = await Promise.all([getBlogPostBySlug(slug, destination), getBlogPosts(destination)])
  if (!post) notFound()
  const posts = result.docs
  const base = route(destination)
  const image = getImageData(post.featuredImage)
  const currentIndex = posts.findIndex(item => item.id === post.id)
  const previous = currentIndex > 0 ? posts[currentIndex - 1] : null
  const next = currentIndex >= 0 && currentIndex < posts.length - 1 ? posts[currentIndex + 1] : null
  const related: BlogPost[] = posts.filter(item => item.id !== post.id && getRelationshipId(item.category) === getRelationshipId(post.category))
  const relatedPosts = (related.length ? related : posts.filter(item => item.id !== post.id)).slice(0, 3)
  return <main className="article-page">
    <header className="article-hero"><div className="mx-auto max-w-5xl px-5 pb-12 pt-14 lg:px-10 lg:pt-20"><Link href={base} className="article-back">← All {destination === 'blog' ? 'blog posts' : 'insights'}</Link><p className="eyebrow dark mt-9">{getRelationshipName(post.category)} <span aria-hidden="true">·</span> {getReadingTime(post.content)}</p><h1 className="article-title mt-5">{post.title}</h1><p className="mt-5 max-w-3xl text-lg leading-8 text-black/60">{post.excerpt}</p><div className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-black/55"><span>By {post.author}</span><span aria-hidden="true">·</span><time dateTime={post.publishedAt}>{new Intl.DateTimeFormat('en',{year:'numeric',month:'long',day:'numeric',timeZone:'UTC'}).format(new Date(post.publishedAt))}</time></div></div></header>
    {image?.url && <div className="article-cover"><Image src={image.url} alt={image.alt || post.title} fill priority sizes="100vw" className="post-image"/></div>}
    <div className="mx-auto grid max-w-7xl gap-12 px-5 py-14 lg:grid-cols-[minmax(0,1fr)_240px] lg:px-10 lg:py-20"><article className="mx-auto w-full max-w-3xl"><ArticleContent content={post.content}/><div className="mt-12 border-t border-black/10 pt-7"><ShareArticle title={post.title}/></div><nav className="article-post-nav" aria-label="Article navigation"><div>{previous&&<><span>Previous article</span><Link href={`${base}/${previous.slug}`}>← {previous.title}</Link></>}</div><div className="text-right">{next&&<><span>Next article</span><Link href={`${base}/${next.slug}`}>{next.title} →</Link></>}</div></nav></article><aside className="article-aside"><p className="eyebrow dark">About this story</p><p className="mt-4 text-sm leading-7 text-black/60">Written by {post.author}, filed under {getRelationshipName(post.category)}.</p><p className="mt-3 text-xs text-black/45">{getReadingTime(post.content)}</p><Link href="/contact" className="text-link mt-6 inline-block">Continue the conversation →</Link></aside></div>
    <RelatedPosts posts={relatedPosts} hrefBase={base}/>
  </main>
}
