'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useState } from 'react'
import { company, technologies } from '@/lib/company'

const primaryLinks = [['Home', '/'], ['About', '/about'], ['Portfolio', '/portfolio'], ['Services', '/services'], ['Blog', '/blog'], ['Contact', '/contact']] as const

export function Logo({ light = false }: { light?: boolean }) {
  return <Link href="/" aria-label="Rock Hub Technology home" className={`flex items-center gap-3 ${light ? 'text-white' : 'text-[#132c22]'} site-logo`}>
    <svg viewBox="0 0 48 48" className="h-11 w-11" fill="none" aria-hidden="true"><path d="M5 41V7h11a8 8 0 0 1 0 16H5m15 0h12m-6 0v18m5-34h13m-6.5 0v34M4 44h41" stroke="#d6b45e" strokeWidth="2.4" strokeLinecap="square"/><circle cx="44" cy="7" r="2" fill="#d6b45e"/></svg>
    <span className="leading-tight"><strong className="block text-[15px] tracking-[.11em]">ROCK HUB</strong><span className="text-[10px] tracking-[.22em] text-[#b18e42]">TECHNOLOGY</span></span>
  </Link>
}

export function Header() {
  const pathname = usePathname()
  const [open, setOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])
  const isActive = (href: string) => href === '/' ? pathname === '/' : pathname === href || pathname.startsWith(`${href}/`) || (href === '/portfolio' && pathname.startsWith('/technologies'))
  return <header className={`site-header ${scrolled ? 'is-scrolled' : ''}`}><div className="mx-auto flex max-w-7xl items-center justify-between gap-5 px-5 py-4 lg:px-10"><Logo light={!scrolled} />
    <nav className="hidden items-center gap-6 lg:flex" aria-label="Main navigation">{primaryLinks.map(([label, href]) => <Link key={href} href={href} aria-current={isActive(href) ? 'page' : undefined} className={`nav-link ${isActive(href) ? 'nav-current' : ''}`}>{label}</Link>)}</nav>
    <Link className="header-cta hidden lg:inline-flex" href="/contact">Let’s talk <span aria-hidden="true">↗</span></Link>
    <button className="menu-toggle lg:hidden" aria-label={open ? 'Close navigation' : 'Open navigation'} aria-expanded={open} aria-controls="mobile-nav" onClick={() => setOpen(!open)}>{open ? 'Close' : 'Menu'}</button>
  </div>{open && <nav id="mobile-nav" className="mobile-navigation lg:hidden" aria-label="Mobile navigation">{primaryLinks.map(([label, href])=><Link key={href} href={href} aria-current={isActive(href) ? 'page' : undefined} onClick={()=>setOpen(false)}>{label}</Link>)}<Link className="mobile-cta" href="/contact" onClick={()=>setOpen(false)}>Let’s talk ↗</Link></nav>}</header>
}

export function Footer() {
  return <footer className="site-footer"><div className="mx-auto grid max-w-7xl gap-10 px-5 py-14 sm:grid-cols-2 xl:grid-cols-4 lg:px-10"><div><Logo light /><p className="mt-5 max-w-sm text-sm leading-7 text-white/65">{company.description}</p><p className="mt-4 text-xs uppercase tracking-[.2em] text-[#d6b45e]">{company.motto}</p><p className="mt-3 text-xs text-white/55">Ethiopia · United States</p></div><div><h2 className="footer-heading">Explore</h2><div className="footer-links">{primaryLinks.slice(1).map(([label,href])=><Link key={href} href={href}>{label}</Link>)}</div></div><div><h2 className="footer-heading">Our platforms</h2><div className="footer-links">{technologies.slice(0,4).map(item=><Link key={item.slug} href={`/technologies/${item.slug}`}>{item.name}</Link>)}</div><Link className="footer-all" href="/portfolio">Explore the portfolio ↗</Link></div><div><h2 className="footer-heading">Contact</h2><div className="footer-links">{company.phones.map(phone => <a key={phone} href={`tel:${phone.replaceAll(' ', '')}`}>{phone}</a>)}</div><div className="mt-8 grid gap-3 border-t border-white/15 pt-5 text-xs text-white/55"><Link href="/privacy">Privacy Policy</Link><Link href="/terms">Terms and Conditions</Link></div></div></div><div className="footer-bottom">© {new Date().getFullYear()} Rock Hub Technology. {company.motto}.</div></footer>
}

export function PageIntro({ kicker, title, description }: { kicker: string; title: string; description: string }) {
  return <section className="page-intro"><div className="mx-auto max-w-7xl px-5 py-20 lg:px-10 lg:py-28"><p className="eyebrow">{kicker}</p><h1 className="display-title mt-5 max-w-4xl">{title}</h1><p className="mt-7 max-w-2xl text-base leading-8 text-white/70">{description}</p></div></section>
}

export function TechCards() {
  return <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">{technologies.map((tech, i) => <article key={tech.slug} id={tech.slug} className="surface-card group"><div className="flex items-center justify-between"><span className="mark-box" aria-hidden="true">{tech.mark}</span><span className="text-xs tracking-[.15em] text-black/35">0{i + 1}</span></div><p className="mt-5 text-[10px] uppercase tracking-[.19em] text-[#567458]">{tech.sector}</p><h2 className="mt-2 text-2xl font-medium tracking-tight">{tech.name}</h2><p className="mt-2 text-[10px] uppercase tracking-[.11em] text-black/40">{tech.platformType}</p><p className="mt-4 min-h-24 text-sm leading-7 text-black/65">{tech.description}</p><div className="mt-6 flex flex-wrap items-center gap-5">{tech.url ? <a href={tech.url} target="_blank" rel="noreferrer" className="text-xs font-semibold underline decoration-[#b99b53] underline-offset-4">Visit platform ↗</a> : <span className="text-xs text-black/50">Website details to be announced</span>}<Link href={`/technologies/${tech.slug}`} className="text-xs font-semibold text-[#294c38]">Learn more →</Link></div></article>)}</div>
}
