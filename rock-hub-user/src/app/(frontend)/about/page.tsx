import type { Metadata } from 'next'
import Link from 'next/link'
import { PageIntro } from '@/components/CompanySite'
import { getSiteContent } from '@/lib/site-content'

export const metadata: Metadata = { title: 'About', description: 'Learn about Rock Hub Technology, our mission, vision, values, and approach to practical digital products.' }

export default async function AboutPage() {
  const { about } = await getSiteContent()
  return <main><PageIntro kicker={about.intro.kicker} title={about.intro.title} description={about.intro.description}/>
    <section className="section-wrap"><p className="eyebrow dark">{about.background.eyebrow}</p><div className="mt-6 grid gap-10 lg:grid-cols-2"><h2 className="section-title">{about.background.title} <em>{about.background.accent}</em></h2><div className="space-y-5 text-sm leading-8 text-black/65">{about.background.paragraphs.map((paragraph,index)=><p key={index}>{paragraph}</p>)}</div></div></section>
    <section className="bg-[#f3f5f0] px-5 py-20 lg:px-10"><div className="mx-auto grid max-w-7xl gap-5 lg:grid-cols-2"><article className="surface-card"><p className="eyebrow dark">{about.vision.label}</p><p className="mt-5 text-2xl leading-10">{about.vision.text}</p></article><article className="surface-card"><p className="eyebrow dark">{about.mission.label}</p><p className="mt-5 text-xl leading-9 text-black/70">{about.mission.text}</p></article></div></section>
    <section className="section-wrap"><p className="eyebrow dark">{about.principles.eyebrow}</p><h2 className="section-title mt-4">{about.principles.title} <em>{about.principles.accent}</em></h2><div className="mt-10 grid gap-5 sm:grid-cols-2">{about.principles.items.map((item,index)=><article key={`${item.title}-${index}`} className="surface-card"><span className="text-xs text-[#806c38]">{String(index+1).padStart(2,'0')}</span><h3 className="mt-4 text-xl">{item.title}</h3><p className="mt-3 text-sm leading-7 text-black/65">{item.body}</p></article>)}</div></section>
    <section className="stack-section"><div className="mx-auto max-w-7xl px-5 py-20 lg:px-10"><p className="eyebrow">{about.approach.eyebrow}</p><h2 className="section-title mt-4 text-white">{about.approach.title} <em>{about.approach.accent}</em></h2><div className="process-steps mt-10">{about.approach.steps.map((step,index)=><article key={`${step.title}-${index}`}><span>0{index+1}</span><h3>{step.title}</h3><p>{step.body}</p></article>)}</div></div></section>
    <section className="section-wrap"><p className="eyebrow dark">{about.leadership.eyebrow}</p><h2 className="section-title mt-4">{about.leadership.title} <em>{about.leadership.accent}</em></h2><div className="mt-9 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{about.leadership.members.map(person=><article key={person.name} className="leader-card"><span>{person.name.split(' ').map(part=>part[0]).join('')}</span><div><h3>{person.name}</h3><p>{person.focus}</p></div></article>)}</div></section>
    <section className="contact-band"><div className="mx-auto flex max-w-7xl flex-col gap-7 px-5 py-16 md:flex-row md:items-center md:justify-between lg:px-10"><div><p className="eyebrow dark">{about.cta.eyebrow}</p><h2 className="section-title mt-4">{about.cta.title}</h2><p className="mt-4 max-w-xl text-sm leading-7 text-black/65">{about.cta.body}</p></div><Link href={about.cta.link.href} className="button-dark shrink-0">{about.cta.link.label} ↗</Link></div></section>
  </main>
}
