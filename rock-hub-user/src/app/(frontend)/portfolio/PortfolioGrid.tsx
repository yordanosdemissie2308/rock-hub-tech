'use client'

import Link from 'next/link'
import { useState } from 'react'
import { technologies } from '@/lib/company'

const confirmed = technologies.filter(item => ['go-fund-me-ethiopia', 'adwa-short', 'merkato-fund'].includes(item.slug)).map(item => ({
  ...item,
  category: item.slug === 'merkato-fund' ? 'Financial technology' : item.slug === 'adwa-short' ? 'Digital platforms' : 'Social impact',
  problem: item.slug === 'go-fund-me-ethiopia' ? 'Make community giving and support for verified causes easier to access.' : item.slug === 'adwa-short' ? 'Create a mobile-first space for short-form Ethiopian stories and digital entertainment.' : 'Bring several financial participation models together in one digital platform.',
}))
const filters = ['All work', 'Social impact', 'Digital platforms', 'Financial technology']

export function PortfolioGrid() {
  const [active, setActive] = useState('All work')
  const items = confirmed.filter(item => active === 'All work' || item.category === active)
  return <section className="section-wrap"><div className="portfolio-toolbar" role="group" aria-label="Filter projects">{filters.map(filter=><button key={filter} type="button" onClick={()=>setActive(filter)} aria-pressed={active === filter} className={`category-chip ${active === filter ? 'category-chip-active' : ''}`}>{filter}</button>)}</div><div className="portfolio-grid mt-8">{items.map((project,index)=><article key={project.slug} className="project-card"><div className={`project-art project-art-${index+1}`} aria-label={`${project.name} brand initials illustration`} role="img"><span>{project.mark}</span><small>ROCK HUB TECHNOLOGY · PLATFORM</small></div><div className="project-body"><div className="flex items-center justify-between gap-4"><span className="project-category">{project.category}</span><span className="project-number">0{index+1}</span></div><h2>{project.name}</h2><p className="project-summary">{project.description}</p><div className="project-detail"><h3>Need addressed</h3><p>{project.problem}</p><h3>Published capabilities</h3><ul>{project.capabilities.map(feature=><li key={feature}>{feature}</li>)}</ul></div><div className="project-actions"><Link href={`/technologies/${project.slug}`}>Project overview ↗</Link>{project.url && <a href={project.url} target="_blank" rel="noreferrer">Visit platform ↗</a>}</div></div></article>)}</div><p className="mt-7 text-xs leading-6 text-black/50">This selection uses projects documented in the existing Rock Hub company materials. Product screenshots, client approvals, and public repositories were not present in the workspace.</p></section>
}
