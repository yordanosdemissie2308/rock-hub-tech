import type { Metadata } from 'next'
import Link from 'next/link'
import { PageIntro, TechCards } from '@/components/CompanySite'
import { getPublicProjects } from '@/lib/projects'

export const metadata: Metadata = { title: 'Our Technologies', description: 'Explore seven Rock Hub Technology platforms across finance, charity, entertainment, commerce, social connection, fashion, and AI.' }
export default async function TechnologiesPage(){
  const projects = await getPublicProjects()
  return <main><PageIntro kicker="Our technologies" title="Digital platforms for a connected future." description="A portfolio spanning essential industries and human experiences. Each platform reflects our belief in practical innovation and shared progress."/><section className="section-wrap"><div className="mb-8 flex flex-wrap gap-2">{projects.map(t=><Link className="category-chip" href={`#${t.slug}`} key={t.slug}>{t.sector||t.name}</Link>)}</div><TechCards projects={projects}/><p className="mt-6 text-xs text-black/45">Project links are shown only when provided by Rock Hub.</p></section></main>
}
