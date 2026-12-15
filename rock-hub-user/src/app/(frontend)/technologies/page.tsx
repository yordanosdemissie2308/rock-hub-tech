import type { Metadata } from 'next'
import Link from 'next/link'
import { PageIntro, TechCards } from '@/components/CompanySite'
import { TechnologyEcosystem } from '@/components/TechnologyEcosystem'
import { getPublicProjects } from '@/lib/projects'

export const metadata: Metadata = { title: 'Our Technologies', description: 'Explore the Rock Hub Technology ecosystem and the digital platforms we build across industries.' }
export default async function TechnologiesPage(){
  const projects = await getPublicProjects()
  return <main>
    <PageIntro kicker="Our technologies" title="Digital platforms for a connected future." description="From product engineering to cloud, data, and AI, Rock Hub Technology works across a modern technology ecosystem to build useful, reliable digital solutions."/>
    <section className="section-wrap">
      <TechnologyEcosystem />
    </section>
    <section className="bg-[#f7f6f1] px-5 py-20 lg:px-10">
      <div className="mx-auto max-w-7xl">
        <div className="section-heading">
          <div>
            <p className="eyebrow dark">Platforms we build</p>
            <h2 className="section-title mt-4">Products shaped by <em>real needs.</em></h2>
            <p className="mt-5 max-w-2xl text-sm leading-7 text-black/65">Alongside our broader technology capabilities, we design and deliver platforms that connect industries, communities, and everyday experiences.</p>
          </div>
        </div>
        {projects.length > 0 && <div className="mt-8 flex flex-wrap gap-2">{projects.map(t=><Link className="category-chip" href={`#${t.slug}`} key={t.slug}>{t.sector||t.name}</Link>)}</div>}
        <div className="mt-8"><TechCards projects={projects}/></div>
        <p className="mt-6 text-xs text-black/45">Project links are shown only when provided by Rock Hub.</p>
      </div>
    </section>
  </main>
}
