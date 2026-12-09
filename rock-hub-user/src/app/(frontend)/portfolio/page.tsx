import type { Metadata } from 'next'
import Link from 'next/link'
import { PageIntro } from '@/components/CompanySite'
import { PortfolioGrid } from './PortfolioGrid'

export const metadata: Metadata = { title: 'Portfolio', description: 'Explore digital platforms documented in Rock Hub Technology’s company materials.' }

export default function PortfolioPage() {
  return <main><PageIntro kicker="Selected platforms" title="Digital products built for people and possibility." description="Explore a selection of platforms represented in Rock Hub Technology’s current company materials, spanning digital giving, entertainment, and financial participation."/><PortfolioGrid/><section className="contact-band"><div className="mx-auto flex max-w-7xl flex-col justify-between gap-7 px-5 py-16 md:flex-row md:items-center lg:px-10"><div><p className="eyebrow dark">Have a challenge in mind?</p><h2 className="section-title mt-3">Let’s make the next useful thing.</h2></div><Link href="/contact" className="button-dark">Discuss a project ↗</Link></div></section></main>
}
