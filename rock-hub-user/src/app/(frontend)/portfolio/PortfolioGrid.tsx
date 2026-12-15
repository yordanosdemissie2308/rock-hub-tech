'use client'

import Link from 'next/link'
import { useState } from 'react'
import type { PortfolioContent } from '@/lib/site-content'
import type { PublicProject } from '@/lib/projects'

type ManagedProject = Omit<PortfolioContent['projects'][number], 'technologies'> & {
  technologies?: string[]
  portfolioVisible?: boolean
}
type ManagedPortfolio = Omit<PortfolioContent, 'projects'> & { projects: ManagedProject[] }

function externalUrl(value?: string | null) {
  if (!value) return ''
  try {
    const url = new URL(value)
    return ['http:', 'https:'].includes(url.protocol) && !url.username && !url.password ? value : ''
  } catch {
    return ''
  }
}

export function PortfolioGrid({ content, projects }: { content: ManagedPortfolio; projects: PublicProject[] }) {
  const filters = content.filters.length ? content.filters : ['All work']
  const allLabel = filters[0]
  const [active, setActive] = useState(allLabel)
  const visible = projects.filter(project => {
    const category = project.sector || 'Digital platforms'
    return active === allLabel || category === active
  })

  return <section className="section-wrap">
    <div className="portfolio-toolbar" role="group" aria-label="Filter projects">
      {filters.map(filter => <button key={filter} type="button" onClick={() => setActive(filter)} aria-pressed={active === filter} className={`category-chip ${active === filter ? 'category-chip-active' : ''}`}>{filter}</button>)}
    </div>
    <div className="portfolio-grid mt-8">{visible.map((project,index)=>{
      const website = externalUrl(project.websiteUrl)
      const android = externalUrl(project.androidUrl)
      const ios = externalUrl(project.iosUrl)
      const additional = externalUrl(project.additionalUrl)
      const imageUrl = project.coverImageUrl || project.logoUrl || ''
      const mark = project.name.split(/\s+/).slice(0,2).map(w=>w[0]).join('').toUpperCase()
      const capabilities = project.capabilities || []
      return <article key={project.slug} className="project-card">
        <div className={`project-art project-art-${(index%6)+1}${imageUrl ? ' has-project-image' : ''}`}>
          {imageUrl&&<img className="absolute inset-0 h-full w-full object-cover" src={imageUrl} alt={project.name}/>}
          {!imageUrl&&<span aria-hidden="true">{mark}</span>}<small aria-hidden="true">ROCK HUB TECHNOLOGY • PLATFORM</small>
        </div>
        <div className="project-body">
          <div className="flex items-center justify-between gap-4"><span className="project-category">{project.sector || 'Project'}</span><span className="project-number">0{index+1}</span></div>
          <h2>{project.name}</h2><p className="project-summary">{project.shortDescription || project.description || ''}</p>
          <div className="project-detail">
            {project.description&&<><h3>Overview</h3><p>{project.description}</p></>}
            {capabilities.length>0&&<><h3>Capabilities</h3><ul>{capabilities.map((feature,featureIndex)=><li key={`${feature}-${featureIndex}`}>{feature}</li>)}</ul></>}
            {project.platformType&&<><h3>Platform</h3><p>{project.platformType}</p></>}
          </div>
          <div className="project-actions">
            <Link href={`/projects/${project.slug}`}>Project details →</Link>
            {website&&<a href={website} target="_blank" rel="noreferrer">Website →</a>}
            {android&&<a href={android} target="_blank" rel="noreferrer">Android →</a>}
            {ios&&<a href={ios} target="_blank" rel="noreferrer">iOS →</a>}
            {!website && !android && !ios && additional&&<a href={additional} target="_blank" rel="noreferrer">Learn more →</a>}
          </div>
        </div>
      </article>
    })}</div>
    {visible.length===0&&<div className="mt-10 border border-dashed border-[#c6a45c]/45 bg-[#faf8f3] px-6 py-12 text-center"><p className="eyebrow dark">Portfolio updates</p><h3 className="mt-3 font-display text-2xl text-[#17251e]">No published projects in this view yet.</h3><p className="mx-auto mt-3 max-w-xl text-sm leading-7 text-black/60">Published projects will appear here automatically. Check back soon or contact our team to learn more about our work.</p></div>}
    <p className="mt-7 text-xs leading-6 text-black/50">{content.note}</p>
  </section>
}
