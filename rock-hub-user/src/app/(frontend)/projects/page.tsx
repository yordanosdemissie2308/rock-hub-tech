import type { Metadata } from 'next'
import Link from 'next/link'
import { PageIntro } from '@/components/CompanySite'
import { getSiteContent } from '@/lib/site-content'
import { getPublicProjects } from '@/lib/projects'
import { PortfolioGrid } from '../portfolio/PortfolioGrid'

export const metadata: Metadata = { title: 'Projects', description: 'Explore Rock Hub Technology projects and platforms.' }

export default async function ProjectsPage() {
  const [{ portfolio }, projects] = await Promise.all([getSiteContent(), getPublicProjects()])
  return <main>
    <PageIntro kicker={portfolio.intro.kicker} title={portfolio.intro.title} description={portfolio.intro.description}/>
    <PortfolioGrid content={portfolio} projects={projects}/>
    <section className="contact-band"><div className="mx-auto flex max-w-7xl flex-col justify-between gap-7 px-5 py-16 md:flex-row md:items-center lg:px-10"><div><p className="eyebrow dark">{portfolio.cta.eyebrow}</p><h2 className="section-title mt-3">{portfolio.cta.title}</h2></div><Link href={portfolio.cta.link.href} className="button-dark">{portfolio.cta.link.label} →</Link></div></section>
  </main>
}
