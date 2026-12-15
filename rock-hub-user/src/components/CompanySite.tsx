'use client'

import Link from 'next/link'
import Image from 'next/image'
import { usePathname } from 'next/navigation'
import { useEffect, useState } from 'react'
import { Menu, X } from 'lucide-react'
import type { NavigationContent } from '@/lib/site-content'
import type { PublicProject } from '@/lib/projects'
type Project = Pick<PublicProject,'slug'|'name'|'sector'|'platformType'|'description'|'shortDescription'|'websiteUrl'|'coverImageUrl'|'logoUrl'> & { mark?: string; image?: {url?:string;alt?:string}; url?: string }

export function Logo({ aboveFold = false }: { aboveFold?: boolean }) {
  return <Link href="/" aria-label="Rock Hub Technology home" className="site-logo inline-flex shrink-0 items-center rounded-full focus-visible:outline-offset-4">
    <span className="logo-frame">
      <Image src="/images/rock-hub-logo.jpg" alt="Rock Hub Technology" width={96} height={96} unoptimized loading={aboveFold ? 'eager' : 'lazy'} className="logo-image" />
    </span>
  </Link>
}

export function Header({ navigation }: { navigation: NavigationContent }) {
  const pathname = usePathname()
  const [open, setOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])
  useEffect(() => {
    if (!open) return
    const onKeyDown = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false) }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [open])
  const primaryLinks = navigation.links
  const cta = navigation.cta
  const isActive = (href: string) => href === '/' ? pathname === '/' : pathname === href || pathname.startsWith(`${href}/`) || (href === '/portfolio' && pathname.startsWith('/technologies'))
  return <header className={`site-header ${scrolled ? 'is-scrolled' : ''}`}><div className="mx-auto flex max-w-7xl items-center justify-between gap-5 px-5 py-4 lg:px-10"><Logo aboveFold />
    <nav className="hidden items-center gap-6 lg:flex" aria-label="Main navigation">{primaryLinks.map(({label,href}) => <Link key={href} href={href} aria-current={isActive(href) ? 'page' : undefined} className={`nav-link ${isActive(href) ? 'nav-current' : ''}`}>{label}</Link>)}</nav>
    <Link className="header-cta hidden lg:inline-flex" href={cta.href}>{cta.label} <span aria-hidden="true">→</span></Link>
    <button type="button" className="menu-toggle lg:hidden" aria-label={open ? 'Close navigation menu' : 'Open navigation menu'} aria-expanded={open} aria-controls="mobile-nav" onClick={() => setOpen(!open)}>
      <span className="sr-only">{open ? 'Close menu' : 'Open menu'}</span>
      {open ? <X aria-hidden="true" className="h-5 w-5" strokeWidth={1.8} /> : <Menu aria-hidden="true" className="h-5 w-5" strokeWidth={1.8} />}
    </button>
  </div><nav id="mobile-nav" className={`mobile-navigation lg:hidden ${open ? 'is-open' : ''}`} aria-label="Mobile navigation" aria-hidden={!open}>{primaryLinks.map(({label,href})=><Link key={href} href={href} aria-current={isActive(href) ? 'page' : undefined} tabIndex={open ? 0 : -1} onClick={()=>setOpen(false)}>{label}</Link>)}<Link className="mobile-cta" href={cta.href} tabIndex={open ? 0 : -1} onClick={()=>setOpen(false)}>{cta.label} <span aria-hidden="true">→</span></Link></nav></header>
}

export function Footer({ navigation, projects, phones }: { navigation: NavigationContent; projects: Project[]; phones: string[] }) {
  const footer = navigation.footer
  const copyright = footer.copyright.replaceAll('{year}', String(new Date().getFullYear())).replaceAll('{motto}', footer.motto)
  return <footer className="site-footer"><div className="mx-auto grid max-w-7xl gap-10 px-5 py-14 sm:grid-cols-2 xl:grid-cols-4 lg:px-10"><div><Logo /><p className="mt-5 max-w-sm text-sm leading-7 text-white/65">{footer.description}</p><p className="mt-4 text-xs uppercase tracking-[.2em] text-[#d6b45e]">{footer.motto}</p><p className="mt-3 text-xs text-white/55">{footer.locations}</p></div><div><h2 className="footer-heading">{footer.exploreHeading}</h2><div className="footer-links">{navigation.links.slice(1).map(({label,href})=><Link key={href} href={href}>{label}</Link>)}</div></div><div><h2 className="footer-heading">{footer.platformsHeading}</h2><div className="footer-links">{projects.slice(0, footer.platformsCount).map(item=><Link key={item.slug} href={'/projects/'+item.slug}>{item.name}</Link>)}</div><Link className="footer-all" href="/portfolio">Explore the portfolio →</Link></div><div><h2 className="footer-heading">{footer.contactHeading}</h2><div className="footer-links">{phones.map(phone => <a key={phone} href={`tel:${phone.replaceAll(' ', '')}`}>{phone}</a>)}</div><div className="mt-8 grid gap-3 border-t border-white/15 pt-5 text-xs text-white/55"><Link href={footer.privacy.href}>{footer.privacy.label}</Link><Link href={footer.terms.href}>{footer.terms.label}</Link></div></div></div><div className="footer-bottom">{copyright}</div></footer>
}

export function PageIntro({ kicker, title, description }: { kicker: string; title: string; description: string }) {
  return <section className="page-intro"><div className="mx-auto max-w-7xl px-5 py-20 lg:px-10 lg:py-28"><p className="eyebrow">{kicker}</p><h1 className="display-title mt-5 max-w-4xl">{title}</h1><p className="mt-7 max-w-2xl text-base leading-8 text-white/70">{description}</p></div></section>
}

export function TechCards({ projects }: { projects: Project[] }) {
  return <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">{projects.map((tech, i) => {const imageUrl=tech.coverImageUrl||tech.image?.url||''; const mark=tech.mark||tech.name.split(/\s+/).slice(0,2).map(w=>w[0]).join('').toUpperCase(); const url=tech.websiteUrl||tech.url||''; return <article key={tech.slug} id={tech.slug} className="surface-card group">{imageUrl && <div className="mb-5 aspect-[16/10] overflow-hidden rounded-xl bg-[#f3f5f0]"><img src={imageUrl} alt={tech.image?.alt || tech.name} className="h-full w-full object-cover"/></div>}<div className="flex items-center justify-between"><span className="mark-box" aria-hidden="true">{mark}</span><span className="text-xs tracking-[.15em] text-black/35">0{i + 1}</span></div><p className="mt-5 text-[10px] uppercase tracking-[.19em] text-[#567458]">{tech.sector||'Project'}</p><h2 className="mt-2 text-2xl font-medium tracking-tight">{tech.name}</h2>{tech.platformType&&<p className="mt-2 text-[10px] uppercase tracking-[.11em] text-black/40">{tech.platformType}</p>}<p className="mt-4 min-h-24 text-sm leading-7 text-black/65">{tech.shortDescription||tech.description}</p><div className="mt-6 flex flex-wrap items-center gap-5">{url ? <a href={url} target="_blank" rel="noreferrer" className="text-xs font-semibold underline decoration-[#b99b53] underline-offset-4">Visit platform →</a> : <span className="text-xs text-black/50">Website details to be announced</span>}<Link href={`/projects/${tech.slug}`} className="text-xs font-semibold text-[#294c38]">Learn more →</Link></div></article>})}</div>
}
