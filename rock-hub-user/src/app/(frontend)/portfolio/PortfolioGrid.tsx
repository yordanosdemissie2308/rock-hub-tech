'use client'

import Link from 'next/link'
import { useState } from 'react'
import { technologies } from '@/lib/company'
import type { PortfolioContent } from '@/lib/site-content'

type ManagedProject = Omit<PortfolioContent['projects'][number], 'technologies'> & {
  technologies?: string[]
  portfolioVisible?: boolean
}
type ManagedPortfolio = Omit<PortfolioContent, 'projects'> & { projects: ManagedProject[] }

const detailSlugs = new Set(technologies.map(item => item.slug))

function externalUrl(value: string) {
  try {
    const url = new URL(value)
    return ['http:', 'https:'].includes(url.protocol) && !url.username && !url.password ? value : ''
  } catch {
    return ''
  }
}

function internalPath(value: string) {
  return value.startsWith('/') && !value.startsWith('//') && !value.includes('\\') ? value : ''
}

export function PortfolioGrid({ content }: { content: ManagedPortfolio }) {
  const filters = content.filters.length ? content.filters : ['All work']
  const allLabel = filters[0]
  const [active, setActive] = useState(allLabel)
  const projects = content.projects.filter(project =>
    project.visible !== false &&
    (project.portfolioVisible ?? project.featured) &&
    (active === allLabel || project.category === active),
  )

  return <section className="section-wrap">
    <div className="portfolio-toolbar" role="group" aria-label="Filter projects">
      {filters.map(filter => <button key={filter} type="button" onClick={() => setActive(filter)} aria-pressed={active === filter} className={`category-chip ${active === filter ? 'category-chip-active' : ''}`}>{filter}</button>)}
    </div>
    <div className="portfolio-grid mt-8">{projects.map((project,index)=>{
      const projectUrl = externalUrl(project.url)
      const projectPath = internalPath(project.url)
      const projectTechnologies = project.technologies || []
      return <article key={project.slug} className="project-card">
        <div className={`project-art project-art-${index+1}`} aria-label={`${project.name} project image`} role="img">
          {project.image?.url&&<img className="absolute inset-0 h-full w-full object-cover" src={project.image.url} alt={project.image.alt||project.name}/>}
          <span>{project.mark}</span><small>ROCK HUB TECHNOLOGY · PLATFORM</small>
        </div>
        <div className="project-body">
          <div className="flex items-center justify-between gap-4"><span className="project-category">{project.category}</span><span className="project-number">0{index+1}</span></div>
          <h2>{project.name}</h2><p className="project-summary">{project.description}</p>
          <div className="project-detail">
            <h3>Need addressed</h3><p>{project.problem}</p>
            <h3>Published capabilities</h3><ul>{project.capabilities.map((feature,featureIndex)=><li key={`${feature}-${featureIndex}`}>{feature}</li>)}</ul>
            {projectTechnologies.length>0&&<><h3>Technologies</h3><ul>{projectTechnologies.map((technology,index)=><li key={`${technology}-${index}`}>{technology}</li>)}</ul></>}
          </div>
          <div className="project-actions">
            {detailSlugs.has(project.slug)&&<Link href={`/technologies/${project.slug}`}>Project overview ↗</Link>}
            {projectPath&&<Link href={projectPath}>Visit platform ↗</Link>}
            {projectUrl&&<a href={projectUrl} target="_blank" rel="noreferrer">Visit platform ↗</a>}
          </div>
        </div>
      </article>
    })}</div>
    {projects.length===0&&<p className="mt-8 text-sm text-black/60">No published projects in this category yet.</p>}
    <p className="mt-7 text-xs leading-6 text-black/50">{content.note}</p>
  </section>
}
