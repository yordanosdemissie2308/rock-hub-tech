'use client'

import { useMemo, useState } from 'react'

type TechCategory =
  | 'All'
  | 'Frontend'
  | 'Backend'
  | 'Full-Stack'
  | 'Databases'
  | 'ORM & Data Tools'
  | 'Version Control'
  | 'Cloud & Hosting'
  | 'DevOps'
  | 'AI & ML'
  | 'Mobile'
  | 'API & Integration'
  | 'Testing & QA'
  | 'UI/UX & Design'
  | 'Architecture'

type TechItem = { name: string; category: Exclude<TechCategory, 'All'> }

const ITEMS: TechItem[] = [
  ['HTML5','Frontend'],['CSS3','Frontend'],['JavaScript','Frontend'],['TypeScript','Frontend'],['React','Frontend'],['Next.js','Frontend'],['Vue.js','Frontend'],['Nuxt','Frontend'],['Angular','Frontend'],['Svelte','Frontend'],['SvelteKit','Frontend'],['Astro','Frontend'],['Tailwind CSS','Frontend'],['Bootstrap','Frontend'],['Material UI','Frontend'],['shadcn/ui','Frontend'],['Sass','Frontend'],['Vite','Frontend'],['Webpack','Frontend'],
  ['Node.js','Backend'],['Express.js','Backend'],['NestJS','Backend'],['Fastify','Backend'],['Python','Backend'],['Django','Backend'],['Flask','Backend'],['FastAPI','Backend'],['Java','Backend'],['Spring Boot','Backend'],['PHP','Backend'],['Laravel','Backend'],['C#','Backend'],['ASP.NET Core','Backend'],['Go','Backend'],['Gin','Backend'],['Ruby on Rails','Backend'],['Rust','Backend'],
  ['MERN','Full-Stack'],['MEAN','Full-Stack'],['PERN','Full-Stack'],['Next.js Full Stack','Full-Stack'],['T3 Stack','Full-Stack'],['Django + React','Full-Stack'],['Laravel + Vue','Full-Stack'],['Spring Boot + React','Full-Stack'],['ASP.NET + React','Full-Stack'],
  ['PostgreSQL','Databases'],['MySQL','Databases'],['MariaDB','Databases'],['Microsoft SQL Server','Databases'],['Oracle Database','Databases'],['SQLite','Databases'],['CockroachDB','Databases'],['MongoDB','Databases'],['Firebase Firestore','Databases'],['CouchDB','Databases'],['DynamoDB','Databases'],['Cassandra','Databases'],['Redis','Databases'],['Neo4j','Databases'],['Elasticsearch','Databases'],['OpenSearch','Databases'],['Supabase','Databases'],['Neon','Databases'],['PlanetScale','Databases'],['Turso','Databases'],['Fauna','Databases'],
  ['Prisma','ORM & Data Tools'],['Drizzle ORM','ORM & Data Tools'],['TypeORM','ORM & Data Tools'],['Sequelize','ORM & Data Tools'],['Mongoose','ORM & Data Tools'],['SQLAlchemy','ORM & Data Tools'],['Django ORM','ORM & Data Tools'],['Hibernate','ORM & Data Tools'],['Entity Framework','ORM & Data Tools'],['Knex.js','ORM & Data Tools'],
  ['Git','Version Control'],['GitHub','Version Control'],['GitLab','Version Control'],['Bitbucket','Version Control'],['Azure Repos','Version Control'],['Gitea','Version Control'],['SourceHut','Version Control'],['SVN','Version Control'],
  ['AWS','Cloud & Hosting'],['Microsoft Azure','Cloud & Hosting'],['Google Cloud Platform','Cloud & Hosting'],['DigitalOcean','Cloud & Hosting'],['Cloudflare','Cloud & Hosting'],['Vercel','Cloud & Hosting'],['Netlify','Cloud & Hosting'],['Render','Cloud & Hosting'],['Railway','Cloud & Hosting'],['Fly.io','Cloud & Hosting'],['Supabase Cloud','Cloud & Hosting'],['Firebase','Cloud & Hosting'],
  ['Docker','DevOps'],['Kubernetes','DevOps'],['Terraform','DevOps'],['Ansible','DevOps'],['Jenkins','DevOps'],['GitHub Actions','DevOps'],['GitLab CI/CD','DevOps'],['CircleCI','DevOps'],['Argo CD','DevOps'],['Prometheus','DevOps'],['Grafana','DevOps'],['Nginx','DevOps'],['Linux','DevOps'],['Bash','DevOps'],
  ['Python AI Ecosystem','AI & ML'],['TensorFlow','AI & ML'],['PyTorch','AI & ML'],['Scikit-learn','AI & ML'],['Hugging Face','AI & ML'],['OpenAI API','AI & ML'],['LangChain','AI & ML'],['LlamaIndex','AI & ML'],['Vector Databases','AI & ML'],['MLflow','AI & ML'],['Jupyter','AI & ML'],
  ['React Native','Mobile'],['Flutter','Mobile'],['Kotlin','Mobile'],['Swift','Mobile'],['Android Studio','Mobile'],['Jetpack Compose','Mobile'],['Ionic','Mobile'],['Expo','Mobile'],
  ['REST APIs','API & Integration'],['GraphQL','API & Integration'],['Apollo','API & Integration'],['gRPC','API & Integration'],['WebSockets','API & Integration'],['Swagger / OpenAPI','API & Integration'],['Postman','API & Integration'],['Insomnia','API & Integration'],
  ['Jest','Testing & QA'],['Vitest','Testing & QA'],['Playwright','Testing & QA'],['Cypress','Testing & QA'],['Selenium','Testing & QA'],['Testing Library','Testing & QA'],['PHPUnit','Testing & QA'],['Pytest','Testing & QA'],['JUnit','Testing & QA'],['ESLint','Testing & QA'],['Prettier','Testing & QA'],
  ['Figma','UI/UX & Design'],['Adobe XD','UI/UX & Design'],['Photoshop','UI/UX & Design'],['Illustrator','UI/UX & Design'],['Framer','UI/UX & Design'],['Storybook','UI/UX & Design'],['FigJam','UI/UX & Design'],
  ['Microservices','Architecture'],['Monolithic Architecture','Architecture'],['Serverless Architecture','Architecture'],['Event-driven Architecture','Architecture'],['Domain-driven Design','Architecture'],['Clean Architecture','Architecture'],['CI/CD','Architecture'],['Agile','Architecture'],['Scrum','Architecture'],
].map(([name, category]) => ({ name, category: category as Exclude<TechCategory, 'All'> }))

const CATEGORIES: TechCategory[] = ['All','Frontend','Backend','Full-Stack','Databases','ORM & Data Tools','Version Control','Cloud & Hosting','DevOps','AI & ML','Mobile','API & Integration','Testing & QA','UI/UX & Design','Architecture']

function initials(name: string) {
  const parts = String(name || '').split(/[^A-Za-z0-9+#]+/).filter(Boolean)
  const first = String(parts[0] || '')
  const letters = parts.length === 1 ? first.slice(0, 2) : parts.slice(0, 2).map((part) => String(part?.[0] || '')).join('')
  return (letters.toUpperCase().slice(0, 3) || 'RH')
}

function tone(category: string) {
  const map: Record<string, string> = {
    Frontend: '#d0b16d', Backend: '#8fb89a', 'Full-Stack': '#e2c783', Databases: '#9fc5d8', 'ORM & Data Tools': '#c9d6a3',
    'Version Control': '#d8c4a0', 'Cloud & Hosting': '#b9d7c4', DevOps: '#d0b16d', 'AI & ML': '#c7b3e6', Mobile: '#f0cfa0',
    'API & Integration': '#a9d0c2', 'Testing & QA': '#d7b7b7', 'UI/UX & Design': '#e7c6a3', Architecture: '#cfd8b0',
  }
  return map[category] || '#d0b16d'
}

function Tile({ item }: { item: TechItem }) {
  const color = tone(item.category)
  return (
    <div className="tech-tile" tabIndex={0} aria-label={`${item.name}, ${item.category}`}>
      <span className="tech-tile-mark" style={{ color, borderColor: `${color}55`, background: `${color}14` }} aria-hidden="true">{initials(item.name)}</span>
      <span className="tech-tile-body">
        <span className="tech-tile-name">{item.name}</span>
        <span className="tech-tile-cat">{item.category}</span>
      </span>
    </div>
  )
}

function Track({ items, reverse, duration }: { items: TechItem[]; reverse?: boolean; duration: number }) {
  const loop = [...items, ...items]
  return (
    <div className="tech-track">
      <div className={`tech-track-inner ${reverse ? 'is-reverse' : ''}`} style={{ animationDuration: `${duration}s` }}>
        {loop.map((item, i) => <Tile key={`${item.name}-${i}`} item={item} />)}
      </div>
    </div>
  )
}

export function TechnologyEcosystem({ compact = false }: { compact?: boolean }) {
  const [query, setQuery] = useState('')
  const [active, setActive] = useState<TechCategory>('All')

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return ITEMS.filter(item => (active === 'All' || item.category === active) && (!q || item.name.toLowerCase().includes(q) || item.category.toLowerCase().includes(q)))
  }, [query, active])

  const groups = useMemo(() => {
    const base = filtered
    const size = Math.max(8, Math.ceil(base.length / 4))
    return [base.slice(0, size), base.slice(size, size * 2), base.slice(size * 2, size * 3), base.slice(size * 3)].filter(g => g.length > 0)
  }, [filtered])

  return (
    <section className={compact ? 'tech-ecosystem tech-ecosystem-compact' : 'tech-ecosystem'}>
      <div className="tech-ecosystem-head">
        <div>
          <p className="eyebrow dark">Our technology ecosystem</p>
          <h2 className="section-title mt-4">Built with modern tools. <em>Ready for what comes next.</em></h2>
          <p className="mt-5 max-w-2xl text-sm leading-7 text-black/65">A curated view of technologies across the modern product landscape—from frontend and backend to cloud, data, AI, mobile, and delivery. Presented as ecosystem capability coverage, not a claim that every tool is used in every project.</p>
        </div>
        {!compact && <div className="tech-ecosystem-note"><span className="tech-note-dot" aria-hidden="true" />{filtered.length} technologies</div>}
      </div>

      <div className="tech-controls">
        <label className="tech-search">
          <span className="sr-only">Search technologies</span>
          <input type="search" value={query} onChange={e => setQuery(e.target.value)} placeholder="Search technologies or categories..." aria-label="Search technologies" />
        </label>
        <div className="tech-filters" role="group" aria-label="Filter technology categories">
          {CATEGORIES.map(cat => (
            <button key={cat} type="button" className={`category-chip ${active === cat ? 'category-chip-active' : ''}`} aria-pressed={active === cat} onClick={() => setActive(cat)}>{cat}</button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="empty-state mt-8"><span className="empty-mark" aria-hidden="true">◇</span><p className="mt-3 text-lg font-medium text-[#17251e]">No technologies match your search.</p><p className="mt-2 text-sm text-black/55">Try a different keyword or clear the selected category.</p></div>
      ) : (
        <div className="tech-tracks" aria-label="Animated technology ecosystem">
          {(groups.length ? groups : [filtered]).map((group, i) => (
            <Track key={`${active}-${query}-${i}-${group.length}`} items={group} reverse={i % 2 === 1} duration={compact ? 34 + i * 6 : 42 + i * 8} />
          ))}
        </div>
      )}

      <p className="mt-6 text-xs leading-6 text-black/45">Hover or focus a track to pause. Use search and filters to explore the ecosystem.</p>
    </section>
  )
}

