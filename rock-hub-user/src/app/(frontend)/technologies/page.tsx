import type { Metadata } from 'next'
import Link from 'next/link'
import { PageIntro, TechCards } from '@/components/CompanySite'
import { technologies } from '@/lib/company'

export const metadata: Metadata = { title: 'Our Technologies', description: 'Explore seven Rock Hub Technology platforms across finance, charity, entertainment, commerce, social connection, fashion, and AI.' }
export default function TechnologiesPage(){return <main><PageIntro kicker="Our technologies" title="Digital platforms for a connected future." description="A portfolio spanning essential industries and human experiences. Each platform reflects our belief in practical innovation and shared progress."/><section className="section-wrap"><div className="mb-8 flex flex-wrap gap-2">{technologies.map(t=><Link className="category-chip" href={`#${t.slug}`} key={t.slug}>{t.sector}</Link>)}</div><TechCards/><p className="mt-6 text-xs text-black/45">External destinations are supplied URLs. Product links and logo artwork not provided are identified as unavailable or pending.</p></section></main>}
