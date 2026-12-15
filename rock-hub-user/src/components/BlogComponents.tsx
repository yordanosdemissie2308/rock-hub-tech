'use client'

import Image from 'next/image'
import Link from 'next/link'
import { useEffect, useRef, useState } from 'react'
import { getImageData, getReadingTime, getRelationshipId, getRelationshipName, type BlogCategory, type BlogPost } from '@/lib/blog-types'
import { loadBlogPageAction } from '@/app/(frontend)/insights/actions'

function formatDate(date: string) {
  return new Intl.DateTimeFormat('en', { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' }).format(new Date(date))
}

export function PostCard({ post, featured = false, hrefBase }: { post: BlogPost; featured?: boolean; hrefBase?: '/blog'|'/insights' }) {
  const image = getImageData(post.featuredImage)
  const base = hrefBase || (post.destination === 'insights' ? '/insights' : '/blog')
  return <article className={`surface-card group ${featured ? 'featured-post-card' : ''}`}>
    <Link href={`${base}/${post.slug}`} className="block h-full" aria-label={`Read ${post.title}`}>
      <div className="post-image-wrap">
        {image?.url ? <Image src={image.url} alt={image.alt || post.title} fill sizes={featured ? '(max-width: 768px) 100vw, 55vw' : '(max-width: 768px) 100vw, 33vw'} className="post-image"/> : <div className="post-image-placeholder relative"><Image src="/images/rock-hub-logo.jpg" alt="" fill unoptimized sizes={featured ? '(max-width: 768px) 100vw, 55vw' : '(max-width: 768px) 100vw, 33vw'} className="object-contain p-8"/></div>}
      </div>
      <div className="post-card-body"><div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[10px] uppercase tracking-[.14em] text-[#805f18]"><span>{getRelationshipName(post.category)}</span><span aria-hidden="true">·</span><span>{getReadingTime(post.content)}</span></div><h2 className={`${featured?'text-3xl sm:text-4xl':'text-xl'} mt-3 font-display leading-tight`}>{post.title}</h2><p className="mt-3 line-clamp-3 text-sm leading-7 text-black/60">{post.excerpt}</p><div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-black/10 pt-4 text-xs text-black/55"><span>{post.author}</span><time dateTime={post.publishedAt}>{formatDate(post.publishedAt)}</time></div><span className="mt-5 inline-flex text-xs font-semibold text-[#765a1b]">Read article <span className="ml-2 transition-transform group-hover:translate-x-1" aria-hidden="true">→</span></span></div>
    </Link>
  </article>
}

export function BlogExplorer({ posts, categories, totalDocs, available = true, destination = 'insights' }: { posts: BlogPost[]; categories: BlogCategory[]; totalDocs: number; available?: boolean; destination?: 'blog'|'insights' }) {
  const [items, setItems] = useState(posts)
  const [total, setTotal] = useState(totalDocs)
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('')
  const [visibleCount, setVisibleCount] = useState(6)
  const [page, setPage] = useState(1)
  const [pending, setPending] = useState(false)
  const [loadError, setLoadError] = useState('')
  const firstEffect = useRef(true)
  const featured = items[0]
  const latest = items.slice(featured ? 1 : 0)

  useEffect(() => {
    if (firstEffect.current) { firstEffect.current = false; return }
    const timer = window.setTimeout(async () => {
      setPending(true)
      setLoadError('')
      const result = await loadBlogPageAction({ page: 1, search: query, category, destination })
      if (result.error) setLoadError(result.error)
      else { setItems(result.docs); setTotal(result.totalDocs); setPage(1); setVisibleCount(6) }
      setPending(false)
    }, 250)
    return () => window.clearTimeout(timer)
  }, [query, category])

  async function showMore() {
    if (visibleCount < latest.length) { setVisibleCount(count => count + 6); return }
    if (items.length >= total) return
    setPending(true)
    setLoadError('')
    const result = await loadBlogPageAction({ page: page + 1, search: query, category, destination })
    if (result.error) setLoadError(result.error)
    else { setItems(current => [...current, ...result.docs]); setPage(result.page) }
    setPending(false)
  }

  return <>
    {featured && <section className="mx-auto max-w-7xl px-5 pb-14 pt-16 lg:px-10"><p className="eyebrow dark">Featured article</p><div className="mt-5"><PostCard post={featured} featured hrefBase={destination==='blog'?'/blog':'/insights'}/></div></section>}
    <section className="bg-[#f6f4ee] px-5 py-16 lg:px-10"><div className="mx-auto max-w-7xl" aria-busy={pending}><div className="section-heading"><div><p className="eyebrow dark">The latest</p><h2 className="section-title mt-3">Ideas and perspectives.</h2></div><label className="blog-search">Search articles<input type="search" disabled={!available} value={query} onChange={event => setQuery(event.target.value)} placeholder="Search by topic or title"/></label></div>
      {categories.length>0 && <div className="mt-7 flex flex-wrap gap-2" role="group" aria-label="Filter articles by topic"><button type="button" onClick={()=>setCategory('')} aria-pressed={!category} className={`category-chip ${!category?'category-chip-active':''}`}>All topics</button>{categories.map(item=><button type="button" key={item.id} onClick={()=>setCategory(item.id)} aria-pressed={category===item.id} className={`category-chip ${category===item.id?'category-chip-active':''}`}>{item.name}</button>)}</div>}
      {latest.length>0 ? <div className="mt-9 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">{latest.slice(0,visibleCount).map(post=><PostCard key={post.id} post={post} hrefBase={destination==='blog'?'/blog':'/insights'}/>)}</div> : <div className="empty-state mt-9"><Image src="/images/rock-hub-logo.jpg" alt="" width={144} height={96} unoptimized className="mb-2 h-16 w-24 object-contain"/><h3 className="mt-4 text-xl">{!available?'Insights are temporarily unavailable.':loadError?'Articles could not be loaded.':total?'No articles match this search.':'The first stories are on their way.'}</h3><p className="mt-2 max-w-lg text-sm leading-7 text-black/55">{loadError||(!available?'The content service is not connected in this environment. Published articles will appear when Payload is available.':total?'Try another search term or topic.':'Rock Hub Technology Insights will feature perspectives on the technology ecosystem, innovation, and cooperation.')}</p>{total>0&&<button type="button" className="button-dark mt-5" onClick={()=>{setQuery('');setCategory('')}}>Clear filters</button>}</div>}
      {loadError&&latest.length>0&&<p role="status" className="mt-5 text-sm text-red-700">{loadError}</p>}
      {latest.length<total&&<div className="mt-10 text-center"><button type="button" className="button-dark" disabled={pending} onClick={showMore}>{pending?'Loading…':'Load more articles ↓'}</button></div>}
      <p className="mt-8 text-center text-xs text-black/35">Showing {items.length} of {total} published articles.</p>
    </div></section>
  </>
}

export function RelatedPosts({ posts, hrefBase }: { posts: BlogPost[]; hrefBase?: '/blog'|'/insights' }) {
  if(!posts.length)return null
  return <section className="related-section"><div className="mx-auto max-w-7xl px-5 py-16 lg:px-10"><p className="eyebrow dark">Continue reading</p><h2 className="section-title mt-3">Related insights.</h2><div className="mt-8 grid gap-5 md:grid-cols-3">{posts.slice(0,3).map(post=><PostCard key={post.id} post={post} hrefBase={hrefBase}/>)}</div></div></section>
}

export function ShareArticle({ title }: { title: string }) {
  const [message,setMessage]=useState('')
  async function share(){
    const url=window.location.href
    try {
      if(navigator.share) await navigator.share({title,url})
      else {await navigator.clipboard.writeText(url);setMessage('Article link copied.')}
    } catch {setMessage('Sharing was cancelled or unavailable.')}
  }
  return <div className="flex items-center gap-3"><button type="button" onClick={share} className="share-button">Share article ↗</button><span role="status" aria-live="polite" className="text-xs text-black/50">{message}</span></div>
}

export function ScrollToTop() {
  return <button type="button" className="scroll-top" aria-label="Back to top" onClick={()=>window.scrollTo({top:0,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'})}>↑</button>
}
