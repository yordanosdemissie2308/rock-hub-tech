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

export function Footer({
  navigation,
  projects,
  phones,
}: {
  navigation: NavigationContent
  projects: Project[]
  phones: string[]
}) {
  const footer = navigation.footer

  const copyright = footer.copyright
    .replaceAll('{year}', String(new Date().getFullYear()))
    .replaceAll('{motto}', footer.motto)

  const currentProjects = projects.slice(0, footer.platformsCount)

  return (
    <footer className="relative overflow-hidden bg-[#10271d] text-white">

      {/* Decorative background */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-40 -top-40 h-[480px] w-[480px] rounded-full border border-[#d0b16d]/10"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-20 -top-20 h-[320px] w-[320px] rounded-full border border-[#d0b16d]/10"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-0 left-0 h-80 w-80 rounded-full bg-[#24543b]/20 blur-[100px]"
      />

      {/* Gold accent */}
      <div className="h-[2px] w-full bg-gradient-to-r from-transparent via-[#d0b16d] to-transparent" />

      <div className="relative mx-auto max-w-7xl px-5 lg:px-10">

        {/* Main footer */}
        <div className="grid gap-14 border-b border-white/10 py-16 sm:grid-cols-2 xl:grid-cols-12 xl:gap-10 xl:py-20">

          {/* Brand section */}
          <div className="xl:col-span-4">
            <Logo />

            <p className="mt-7 max-w-sm text-[15px] leading-8 text-white/65">
              {footer.description}
            </p>

            <div className="mt-7 inline-flex items-center gap-3 rounded-full border border-[#d0b16d]/25 bg-[#d0b16d]/[0.07] px-4 py-2.5">
              <span className="h-2 w-2 rounded-full bg-[#d0b16d]" />
              <span className="text-[10px] font-semibold uppercase tracking-[.2em] text-[#e2c783]">
                {footer.motto}
              </span>
            </div>

            <div className="mt-8">
              <p className="text-[10px] font-semibold uppercase tracking-[.22em] text-white/35">
                Our presence
              </p>
              <p className="mt-3 text-sm text-white/65">
                {footer.locations}
              </p>
            </div>
          </div>

          {/* Navigation */}
          <div className="xl:col-span-2">
            <h2 className="text-[11px] font-bold uppercase tracking-[.2em] text-[#d0b16d]">
              {footer.exploreHeading}
            </h2>

            <div className="mt-7 grid gap-4">
              {navigation.links.slice(1).map(({ label, href }) => (
                <Link
                  key={href}
                  href={href}
                  className="group flex w-fit items-center gap-2 text-sm text-white/65 transition-colors duration-300 hover:text-[#e2c783]"
                >
                  <span className="h-px w-0 bg-[#d0b16d] transition-all duration-300 group-hover:w-4" />
                  {label}
                </Link>
              ))}
            </div>
          </div>

          {/* Projects */}
          <div className="xl:col-span-3">
            <h2 className="text-[11px] font-bold uppercase tracking-[.2em] text-[#d0b16d]">
              {footer.platformsHeading}
            </h2>

            {currentProjects.length > 0 ? (
              <div className="mt-7 grid gap-4">
                {currentProjects.map((project, index) => (
                  <Link
                    key={project.slug}
                    href={`/projects/${project.slug}`}
                    className="group flex items-center justify-between gap-3 border-b border-white/[0.08] pb-3 transition-colors hover:border-[#d0b16d]/40"
                  >
                    <span className="flex items-center gap-3">
                      <span className="text-[10px] tabular-nums text-[#d0b16d]/60">
                        0{index + 1}
                      </span>
                      <span className="text-sm text-white/65 transition-colors group-hover:text-white">
                        {project.name}
                      </span>
                    </span>

                    <span className="text-sm text-[#d0b16d] opacity-0 transition-all duration-300 group-hover:translate-x-1 group-hover:opacity-100">
                      →
                    </span>
                  </Link>
                ))}
              </div>
            ) : (
              <p className="mt-7 text-sm leading-7 text-white/45">
                Discover our upcoming digital solutions and projects.
              </p>
            )}

            <Link
              href="/portfolio"
              className="mt-7 inline-flex items-center gap-2 text-xs font-semibold text-[#e2c783] transition-all hover:gap-4"
            >
              Explore our portfolio
              <span aria-hidden="true">→</span>
            </Link>
          </div>

          {/* Contact */}
          <div className="xl:col-span-3">
            <h2 className="text-[11px] font-bold uppercase tracking-[.2em] text-[#d0b16d]">
              {footer.contactHeading}
            </h2>

            <p className="mt-7 max-w-xs text-sm leading-7 text-white/60">
              Have an idea, a challenge, or a project in mind? Let's build something meaningful together.
            </p>

            <div className="mt-6 grid gap-4">
              {phones.map((phone) => (
                <a
                  key={phone}
                  href={`tel:${phone.replaceAll(' ', '')}`}
                  className="group flex items-center gap-3 text-sm text-white/70 transition-colors hover:text-[#e2c783]"
                >
                  <span className="flex h-9 w-9 items-center justify-center rounded-full border border-white/10 bg-white/[0.04] text-[#d0b16d] transition-colors group-hover:border-[#d0b16d]/40 group-hover:bg-[#d0b16d]/10">
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.5"
                      className="h-4 w-4"
                      aria-hidden="true"
                    >
                      <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6A19.79 19.79 0 0 1 2.12 4.2 2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.12.96.35 1.9.7 2.8a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.9.35 1.84.58 2.8.7A2 2 0 0 1 22 16.92Z" />
                    </svg>
                  </span>
                  {phone}
                </a>
              ))}
            </div>

            <Link
              href="/contact"
              className="mt-8 inline-flex items-center justify-center gap-3 rounded-full bg-[#d0b16d] px-6 py-3.5 text-xs font-bold uppercase tracking-[.12em] text-[#10271d] transition-all duration-300 hover:-translate-y-1 hover:bg-[#e5ca88] hover:shadow-lg hover:shadow-black/20"
            >
              Start a conversation
              <span aria-hidden="true">↗</span>
            </Link>
          </div>
        </div>

        {/* Bottom footer */}
        <div className="flex flex-col gap-6 py-7 sm:flex-row sm:items-center sm:justify-between">

          <p className="text-xs leading-6 text-white/45">
            {copyright}
          </p>

          <div className="flex flex-wrap items-center gap-6 text-xs text-white/50">
            <Link
              href={footer.privacy.href}
              className="transition-colors hover:text-[#e2c783]"
            >
              {footer.privacy.label}
            </Link>

            <Link
              href={footer.terms.href}
              className="transition-colors hover:text-[#e2c783]"
            >
              {footer.terms.label}
            </Link>

            <Link
              href="/"
              className="flex items-center gap-2 font-semibold text-[#d0b16d] transition-colors hover:text-[#f0d99e]"
            >
              Back to top
              <span aria-hidden="true">↑</span>
            </Link>
          </div>
        </div>

      </div>
    </footer>
  )
}
export function PageIntro({ kicker, title, description }: { kicker: string; title: string; description: string }) {
  return <section className="page-intro"><div className="mx-auto max-w-7xl px-5 py-20 lg:px-10 lg:py-28"><p className="eyebrow">{kicker}</p><h1 className="display-title mt-5 max-w-4xl">{title}</h1><p className="mt-7 max-w-2xl text-base leading-8 text-white/70">{description}</p></div></section>
}

export function TechCards({ projects }: { projects: Project[] }) {
  return <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">{projects.map((tech, i) => {const imageUrl=tech.coverImageUrl||tech.image?.url||''; const mark=tech.mark||tech.name.split(/\s+/).slice(0,2).map(w=>w[0]).join('').toUpperCase(); const url=tech.websiteUrl||tech.url||''; return <article key={tech.slug} id={tech.slug} className="surface-card group">{imageUrl && <div className="mb-5 aspect-[16/10] overflow-hidden rounded-xl bg-[#f3f5f0]"><img src={imageUrl} alt={tech.image?.alt || tech.name} className="h-full w-full object-cover"/></div>}<div className="flex items-center justify-between"><span className="mark-box" aria-hidden="true">{mark}</span><span className="text-xs tracking-[.15em] text-black/35">0{i + 1}</span></div><p className="mt-5 text-[10px] uppercase tracking-[.19em] text-[#567458]">{tech.sector||'Project'}</p><h2 className="mt-2 text-2xl font-medium tracking-tight">{tech.name}</h2>{tech.platformType&&<p className="mt-2 text-[10px] uppercase tracking-[.11em] text-black/40">{tech.platformType}</p>}<p className="mt-4 min-h-24 text-sm leading-7 text-black/65">{tech.shortDescription||tech.description}</p><div className="mt-6 flex flex-wrap items-center gap-5">{url ? <a href={url} target="_blank" rel="noreferrer" className="text-xs font-semibold underline decoration-[#b99b53] underline-offset-4">Visit platform →</a> : <span className="text-xs text-black/50">Website details to be announced</span>}<Link href={`/projects/${tech.slug}`} className="text-xs font-semibold text-[#294c38]">Learn more →</Link></div></article>})}</div>
}
