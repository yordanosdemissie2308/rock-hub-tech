import type { Metadata } from 'next'
import Link from 'next/link'
import { PageIntro } from '@/components/CompanySite'
import { services } from '@/lib/rocktech-content'

export const metadata: Metadata = { title: 'Services', description: 'Software engineering, digital product design, AI, cloud, and enterprise technology services from Rock Hub Technology.' }

const evidence = [
  { group: 'Application development', items: ['React', 'Next.js', 'TypeScript', 'JavaScript', 'Tailwind CSS'] },
  { group: 'CMS and data', items: ['Payload CMS'] },
]

export default function ServicesPage() {
  return <main><PageIntro kicker="Services · From strategy through delivery" title="Engineering for the work your business needs to do." description="Rock Hub Technology builds digital platforms and business software around real workflows. We bring product thinking, software engineering, and practical collaboration to each engagement." />
    <section className="section-wrap"><div className="section-heading"><div><p className="eyebrow dark">How we can help</p><h2 className="section-title mt-4">Technology shaped around <em>your operation.</em></h2></div><Link href="/contact" className="button-dark">Discuss a project ↗</Link></div>
      <div className="service-list mt-12">{services.map((service, index) => <article key={service.title} id={`service-${index + 1}`} className="service-row"><div className="service-index">{String(index + 1).padStart(2, '0')}</div><div><p className="eyebrow dark">{service.short}</p><h3 className="mt-3 text-2xl font-medium tracking-tight">{service.title}</h3><p className="mt-4 max-w-2xl text-sm leading-7 text-black/65">{service.description}</p></div><div><h4 className="text-xs font-semibold uppercase tracking-[.14em] text-[#49644a]">Typical scope</h4><ul className="mt-4 grid gap-2">{service.details.map(detail => <li key={detail} className="flex gap-3 text-sm leading-6 text-black/65"><span aria-hidden="true" className="text-[#b18e42]">↗</span>{detail}</li>)}</ul><Link href="/contact" className="text-link mt-6 inline-block">Talk about this service →</Link></div></article>)}</div>
    </section>
    <section className="stack-section"><div className="mx-auto max-w-7xl px-5 py-20 lg:px-10"><p className="eyebrow">Technology in current use</p><h2 className="section-title mt-4 text-white">A stack we can <em>stand behind.</em></h2><p className="mt-5 max-w-2xl text-sm leading-7 text-white/65">These technologies are represented in the current Rock Hub website and platform workspace. Other tools are selected for a project after its needs are understood.</p><div className="mt-10 grid gap-5 sm:grid-cols-2">{evidence.map(category=><div key={category.group} className="stack-card"><h3>{category.group}</h3><div className="mt-5 flex flex-wrap gap-2">{category.items.map(item=><span key={item}>{item}</span>)}</div></div>)}</div></div></section>
    <section className="section-wrap grid gap-8 lg:grid-cols-[.75fr_1.25fr]"><div><p className="eyebrow dark">Our approach</p><h2 className="section-title mt-4">Understand first. <em>Build with intent.</em></h2></div><ol className="process-list">{[['01','Discover','Clarify users, constraints, risks, and the business outcome.'],['02','Shape','Agree on scope, architecture, and a delivery plan that fits.'],['03','Deliver','Build in visible increments and review with your team.'],['04','Improve','Support the platform as needs and usage evolve.']].map(([n,title,body])=><li key={n}><span>{n}</span><div><h3>{title}</h3><p>{body}</p></div></li>)}</ol></section>
    <section className="contact-band"><div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-7 px-5 py-16 md:flex-row md:items-center lg:px-10"><div><p className="eyebrow dark">Start a conversation</p><h2 className="section-title mt-3">Bring us the problem. <em>We’ll explore the solution.</em></h2></div><Link className="button-dark shrink-0" href="/contact">Get in touch ↗</Link></div></section>
  </main>
}
