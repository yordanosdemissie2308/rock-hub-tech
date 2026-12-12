import type { Metadata } from 'next'
import Link from 'next/link'
import { PageIntro } from '@/components/CompanySite'
import { Icon } from '@/components/Icon'
import { getSiteContent } from '@/lib/site-content'

export const metadata: Metadata = { title: 'Services', description: 'Software engineering, digital product design, AI, cloud, and enterprise technology services from Rock Hub Technology.' }

export default async function ServicesPage() {
  const { services } = await getSiteContent()
  const visibleServices = services.items.filter(service => service.visible)
  return <main><PageIntro kicker={services.intro.kicker} title={services.intro.title} description={services.intro.description} />
    <section className="section-wrap"><div className="section-heading"><div><p className="eyebrow dark">{services.heading.eyebrow}</p><h2 className="section-title mt-4">{services.heading.title} <em>{services.heading.accent}</em></h2></div><Link href={services.heading.link.href} className="button-dark">{services.heading.link.label} ↗</Link></div>
      <div className="service-list mt-12">{visibleServices.map((service, index) => <article key={`${service.title}-${index}`} id={`service-${index + 1}`} className="service-row"><div className="service-index"><span>{String(index + 1).padStart(2, '0')}</span><Icon name={service.icon} className="mt-2 h-5 w-5" /></div><div><p className="eyebrow dark">{service.short}</p><h3 className="mt-3 text-2xl font-medium tracking-tight">{service.title}</h3><p className="mt-4 max-w-2xl text-sm leading-7 text-black/65">{service.description}</p>{service.image?.url&&<img className="mt-4 max-h-36 max-w-xs rounded object-cover" src={service.image.url} alt={service.image.alt||service.title}/>}</div><div><h4 className="text-xs font-semibold uppercase tracking-[.14em] text-[#49644a]">Typical scope</h4><ul className="mt-4 grid gap-2">{service.details.map((detail,detailIndex) => <li key={`${detail}-${detailIndex}`} className="flex gap-3 text-sm leading-6 text-black/65"><span aria-hidden="true" className="text-[#b18e42]">↗</span>{detail}</li>)}</ul><Link href="/contact" className="text-link mt-6 inline-block">Talk about this service →</Link></div></article>)}</div>
    </section>
    <section className="stack-section"><div className="mx-auto max-w-7xl px-5 py-20 lg:px-10"><p className="eyebrow">{services.evidence.eyebrow}</p><h2 className="section-title mt-4 text-white">{services.evidence.title} <em>{services.evidence.accent}</em></h2><p className="mt-5 max-w-2xl text-sm leading-7 text-white/65">{services.evidence.body}</p><div className="mt-10 grid gap-5 sm:grid-cols-2">{services.evidence.groups.map(category=><div key={category.group} className="stack-card"><h3>{category.group}</h3><div className="mt-5 flex flex-wrap gap-2">{category.items.map((item,index)=><span key={`${item}-${index}`}>{item}</span>)}</div></div>)}</div></div></section>
    <section className="section-wrap grid gap-8 lg:grid-cols-[.75fr_1.25fr]"><div><p className="eyebrow dark">{services.approach.eyebrow}</p><h2 className="section-title mt-4">{services.approach.title} <em>{services.approach.accent}</em></h2></div><ol className="process-list">{services.approach.steps.map((step,index)=><li key={`${step.title}-${index}`}><span>{String(index+1).padStart(2,'0')}</span><div><h3>{step.title}</h3><p>{step.body}</p></div></li>)}</ol></section>
    <section className="contact-band"><div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-7 px-5 py-16 md:flex-row md:items-center lg:px-10"><div><p className="eyebrow dark">{services.cta.eyebrow}</p><h2 className="section-title mt-3">{services.cta.title} <em>{services.cta.accent}</em></h2></div><Link className="button-dark shrink-0" href={services.cta.link.href}>{services.cta.link.label} ↗</Link></div></section>
  </main>
}
