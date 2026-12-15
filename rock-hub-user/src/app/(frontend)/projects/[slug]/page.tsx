import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { PageIntro } from '@/components/CompanySite'
import { getPublicProjectBySlug, getPublicProjects } from '@/lib/projects'

function externalUrl(value?: string | null) {
  if (!value) return ''
  try { const url = new URL(value); return ['http:','https:'].includes(url.protocol) ? value : '' } catch { return '' }
}

export async function generateMetadata({params}:{params:Promise<{slug:string}>}):Promise<Metadata>{
  const {slug}=await params
  const item=await getPublicProjectBySlug(slug)
  return {title:item?.name??'Project',description:item?.shortDescription||item?.description||undefined,openGraph:{title:item?.name??'Rock Hub Technology',description:item?.shortDescription||item?.description||undefined,type:'website'}}
}

export default async function ProjectDetailPage({params}:{params:Promise<{slug:string}>}){
  const {slug}=await params
  const [item, all] = await Promise.all([getPublicProjectBySlug(slug), getPublicProjects()])
  if(!item) notFound()
  const related=all.filter(x=>x.slug!==item.slug).slice(0,3)
  const imageUrl=item.coverImageUrl||item.logoUrl||''
  const mark=item.name.split(/\s+/).slice(0,2).map(w=>w[0]).join('').toUpperCase()
  const links=[['Website',externalUrl(item.websiteUrl)],['Android',externalUrl(item.androidUrl)],['iOS',externalUrl(item.iosUrl)],['More',externalUrl(item.additionalUrl)]].filter(([,u])=>Boolean(u)) as [string,string][]
  const kicker = (item.sector || 'Project') + (item.platformType ? ' • ' + item.platformType : '')
  return <main>
    <PageIntro kicker={kicker} title={item.name} description={item.shortDescription||item.description||''}/>
    <section className="section-wrap grid gap-12 lg:grid-cols-[1fr_.85fr]">
      <div>
        <p className="eyebrow dark">Project overview</p>
        <h2 className="section-title mt-4">Built for <em>real impact.</em></h2>
        <p className="mt-5 max-w-2xl text-sm leading-8 text-black/60">{item.description||item.shortDescription}</p>
        {item.sector&&<p className="mt-6 text-xs uppercase tracking-[.15em] text-black/45">Sector • {item.sector}</p>}
        {item.platformType&&<p className="mt-2 text-xs uppercase tracking-[.15em] text-black/45">Platform type • {item.platformType}</p>}
        <div className="mt-8 flex flex-wrap gap-3">
          {links.map(([label,url])=><a key={label} className="button-dark" href={url} target="_blank" rel="noreferrer">{label==='Website'?'Visit website':label==='Android'?'Download on Android':label==='iOS'?'Download on iOS':'Learn more'} →</a>)}
          {!links.length&&<span className="text-sm text-black/50">Public links will appear here when available.</span>}
        </div>
      </div>
      <div className="identity-placeholder" style={imageUrl?{backgroundImage:'url('+imageUrl+')',backgroundSize:'cover',backgroundPosition:'center'}:undefined}>
        {!imageUrl&&<strong>{mark}</strong>}
        <span>{imageUrl?item.name:'Project visual pending'}</span>
      </div>
    </section>
    {(item.capabilities||[]).length>0&&<section className="bg-[#f6f4ee] px-5 py-16 lg:px-10"><div className="mx-auto max-w-7xl"><p className="eyebrow dark">Capabilities</p><h2 className="section-title mt-3">What {item.name} offers.</h2><div className="mt-7 grid gap-4 sm:grid-cols-2">{(item.capabilities||[]).map((feature,index)=><div key={String(feature)+index} className="surface-card flex items-start gap-4"><span className="feature-number">0{index+1}</span><p className="text-sm leading-7">{feature}</p></div>)}</div></div></section>}
    <section className="section-wrap"><div className="flex flex-wrap items-end justify-between gap-5"><div><p className="eyebrow dark">More projects</p><h2 className="section-title mt-3">Explore more platforms.</h2></div><Link href="/projects" className="text-link">All projects →</Link></div><div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{related.map((tech)=><Link key={tech.slug} href={'/projects/'+tech.slug} className="surface-card related-tech"><span className="mark-box">{tech.name.split(/\s+/).slice(0,2).map(w=>w[0]).join('').toUpperCase()}</span><p className="mt-5 text-[10px] uppercase tracking-[.15em] text-[#805f18]">{tech.sector||'Project'}</p><h3 className="mt-2 text-xl">{tech.name}</h3><span className="mt-5 inline-block text-xs font-semibold">View project →</span></Link>)}</div></section>
  </main>
}
