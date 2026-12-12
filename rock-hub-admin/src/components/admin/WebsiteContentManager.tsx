import { useEffect, useState } from 'react'
import defaults from '../../../../rock-hub-user/src/lib/site-content-defaults.json'
import { payloadApi, type Media } from '../../lib/payload-api'
import type { Notice } from './admin-types'
import { ConfirmDialog } from './ConfirmDialog'
import { ImagePicker } from './ImagePicker'
import { BrandLoader } from './Loading'

type DefaultContent = typeof defaults
type AboutContent = DefaultContent['about']
type ServicesContent = DefaultContent['services']
type Service = DefaultContent['services']['items'][number]
type Project = Omit<DefaultContent['portfolio']['projects'][number], 'technologies'> & { technologies: string[]; portfolioVisible?: boolean }
type PortfolioContent = Omit<DefaultContent['portfolio'], 'projects'> & { projects: Project[] }
type SiteContent = Omit<DefaultContent, 'portfolio'> & { portfolio: PortfolioContent }
type ManagedSection = 'about' | 'services' | 'portfolio'
type OtherSection = 'home' | 'contact' | 'navigation'
type SectionTab = { id: ManagedSection; label: string }

const sectionTabs: SectionTab[] = [
  { id: 'about', label: 'About Page' },
  { id: 'services', label: 'Services Page' },
  { id: 'portfolio', label: 'Portfolio Page' },
]
const otherSections: OtherSection[] = ['home', 'contact', 'navigation']
const iconOptions = ['code', 'globe', 'mobile', 'layers', 'ai', 'pen', 'cloud', 'database', 'strategy', 'support']

function mergeDefaults<T>(fallback: T, saved: unknown): T {
  if (Array.isArray(fallback)) return (Array.isArray(saved) ? saved : fallback) as T
  if (fallback && typeof fallback === 'object') {
    if (!saved || typeof saved !== 'object' || Array.isArray(saved)) return fallback
    const result: Record<string, unknown> = {}
    for (const [key, value] of Object.entries(fallback as Record<string, unknown>)) {
      result[key] = mergeDefaults(value, (saved as Record<string, unknown>)[key])
    }
    return result as T
  }
  return saved === undefined || saved === null || typeof saved !== typeof fallback ? fallback : saved as T
}

function mergeSiteContent(saved: Record<string, unknown>): SiteContent {
  const merged = mergeDefaults(defaults as SiteContent, saved)
  return {
    ...merged,
    portfolio: {
      ...merged.portfolio,
      projects: merged.portfolio.projects.map(project => ({
        ...project,
        technologies: Array.isArray(project.technologies) ? project.technologies : [],
        portfolioVisible: typeof project.portfolioVisible === 'boolean' ? project.portfolioVisible : project.featured,
      })),
    },
  }
}

function isAllowedLink(value: string) {
  if (value.startsWith('/') && !value.startsWith('//') && !value.includes('\\')) return true
  try {
    const url = new URL(value)
    return ['http:', 'https:'].includes(url.protocol) && !url.username && !url.password
  } catch {
    return false
  }
}

function validateSection(section: ManagedSection, content: SiteContent): string {
  if (section === 'about') {
    const about = content.about
    if (!about.intro.title.trim() || !about.intro.description.trim()) return 'Add an About page title and introduction.'
    if (!about.background.title.trim() || !about.background.paragraphs.some(item => item.trim())) return 'Add a background heading and at least one description paragraph.'
    if (!about.vision.text.trim() || !about.mission.text.trim()) return 'Add both the mission and vision descriptions.'
    if (about.principles.items.some(item => !item.title.trim() || !item.body.trim())) return 'Complete every company value title and description.'
    if (about.approach.steps.some(item => !item.title.trim() || !item.body.trim())) return 'Complete every approach step title and description.'
    if (about.leadership.members.some(person => !person.name.trim() || !person.focus.trim())) return 'Complete each leadership name and role.'
    if (!isAllowedLink(about.cta.link.href)) return 'Use a valid website path or HTTP(S) URL for the About call-to-action.'
  }
  if (section === 'services') {
    const services = content.services
    if (!services.intro.title.trim() || !services.intro.description.trim()) return 'Add a Services page title and introduction.'
    if (services.items.some(item => !item.title.trim() || !item.description.trim() || !item.details.length)) return 'Complete each service title, description, and at least one detail.'
    if (!isAllowedLink(services.heading.link.href) || !isAllowedLink(services.cta.link.href)) return 'Use a valid website path or HTTP(S) URL for service links.'
    if (services.items.some(item => item.image.url && !isAllowedLink(item.image.url))) return 'Service images must use a website path or HTTP(S) URL.'
  }
  if (section === 'portfolio') {
    const portfolio = content.portfolio
    if (!portfolio.intro.title.trim() || !portfolio.intro.description.trim()) return 'Add a Portfolio page title and introduction.'
    if (portfolio.projects.some(project => !project.name.trim() || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(project.slug))) return 'Every project needs a name and a lowercase, hyphenated slug.'
    if (new Set(portfolio.projects.map(project => project.slug)).size !== portfolio.projects.length) return 'Project slugs must be unique.'
    if (portfolio.projects.some(project => !project.description.trim() || !project.category.trim())) return 'Complete each project description and category.'
    if (portfolio.projects.some(project => project.url && !isAllowedLink(project.url))) return 'Project links must use a website path or HTTP(S) URL.'
    if (portfolio.projects.some(project => project.image.url && !isAllowedLink(project.image.url))) return 'Project images must use a website path or HTTP(S) URL.'
    if (!isAllowedLink(portfolio.cta.link.href)) return 'Use a valid website path or HTTP(S) URL for the Portfolio call-to-action.'
  }
  return ''
}

function Field({ label, value, onChange, multiline = false, required = false, placeholder }: {
  label: string
  value: string
  onChange: (value: string) => void
  multiline?: boolean
  required?: boolean
  placeholder?: string
}) {
  return <label className="site-content-field">{label}{multiline
    ? <textarea value={value} required={required} maxLength={5000} placeholder={placeholder} onChange={event => onChange(event.target.value)} />
    : <input value={value} required={required} maxLength={5000} placeholder={placeholder} onChange={event => onChange(event.target.value)} />}</label>
}

function linesToList(value: string) {
  return value.split('\n').map(item => item.trim()).filter(Boolean)
}

function ImageField({ label, image, media, onChange, onMediaSelected }: {
  label: string
  image: { url: string; alt: string }
  media: Media[]
  onChange: (image: { url: string; alt: string }) => void
  onMediaSelected?: (item: Media) => void
}) {
  const [pickedId, setPickedId] = useState('')
  const selectedId = media.find(item => item.url === image.url)?.id || pickedId
  return <div className="site-content-image"><h4>{label}</h4><ImagePicker
    media={media}
    selectedId={selectedId}
    onSelect={(id, selected) => {
      if (!id) {
        setPickedId('')
        onChange({ url: '', alt: '' })
        return
      }
      const item = selected || media.find(candidate => candidate.id === id)
      if (item?.url) {
        onMediaSelected?.(item)
        setPickedId(id)
        onChange({ url: item.url, alt: item.alt })
      }
    }}
    onUpload={(form, progress, key) => payloadApi.upload(form, progress, key)}
    onAddExternal={(url, alt) => payloadApi.addExternalMedia(url, alt)}
  /></div>
}

function Preview({ section, content, onClose }: { section: ManagedSection; content: SiteContent; onClose: () => void }) {
  const intro = content[section].intro
  return <div className="modal-backdrop" role="presentation" onMouseDown={event => { if (event.target === event.currentTarget) onClose() }}>
    <section className="panel modal site-preview-modal" role="dialog" aria-modal="true" aria-labelledby="site-preview-title">
      <div className="panel-heading"><div><p className="eyebrow">UNPUBLISHED PREVIEW</p><h3 id="site-preview-title">{sectionTabs.find(tab => tab.id === section)?.label}</h3></div><button type="button" className="button quiet" onClick={onClose}>Close</button></div>
      <div className="site-preview"><p className="eyebrow">{intro.kicker}</p><h2>{intro.title}</h2><p>{intro.description}</p>
        {section === 'about' && <><h3>{content.about.background.title} {content.about.background.accent}</h3>{content.about.background.paragraphs.map((text,index)=><p key={index}>{text}</p>)}<h3>{content.about.vision.label} · {content.about.mission.label}</h3><p>{content.about.vision.text}</p><p>{content.about.mission.text}</p><strong>{content.about.principles.items.length} company values · {content.about.leadership.members.length} leaders</strong></>}
        {section === 'services' && <><h3>{content.services.heading.title} {content.services.heading.accent}</h3><ul>{content.services.items.filter(item => item.visible).map((item,index)=><li key={`${item.title}-${index}`}><strong>{item.title}</strong><p>{item.description}</p></li>)}</ul></>}
        {section === 'portfolio' && <><h3>Published projects</h3><ul>{content.portfolio.projects.filter(item => item.visible && item.portfolioVisible).map(project=><li key={project.slug}><strong>{project.name}</strong> · {project.category}<p>{project.description}</p></li>)}</ul></>}
      </div>
    </section>
  </div>
}

export function WebsiteContentManager({ notify }: { notify: (message: string, kind?: Notice['kind']) => void }) {
  const [active, setActive] = useState<ManagedSection>('about')
  const [content, setContent] = useState<SiteContent>(() => mergeSiteContent({}))
  const [media, setMedia] = useState<Media[]>([])
  const [otherSection, setOtherSection] = useState<OtherSection>('home')
  const [otherDrafts, setOtherDrafts] = useState<Record<OtherSection, string>>({ home: '', contact: '', navigation: '' })
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [previewing, setPreviewing] = useState(false)
  const [missingSections, setMissingSections] = useState<ManagedSection[]>([])
  const [deleteTarget, setDeleteTarget] = useState<{ type: 'service' | 'project'; index: number } | null>(null)

  useEffect(() => {
    let live = true
    void (async () => {
      try {
        const saved = await payloadApi.siteContent()
        if (!live) return
        const merged = mergeSiteContent(saved)
        setContent(merged)
        setMissingSections(sectionTabs.map(tab => tab.id).filter(section => !Object.prototype.hasOwnProperty.call(saved, section)))
        setOtherDrafts({
          home: JSON.stringify(merged.home, null, 2),
          contact: JSON.stringify(merged.contact, null, 2),
          navigation: JSON.stringify(merged.navigation, null, 2),
        })
      } catch (error) {
        if (live) notify(error instanceof Error ? error.message : 'Could not load website content.', 'error')
      } finally {
        if (live) setLoading(false)
      }
    })()
    void payloadApi.listAll<Media>('media').then(rows => { if (live) setMedia(rows) }).catch(error => {
      if (live) notify(error instanceof Error ? `Media library unavailable: ${error.message}` : 'Media library could not be loaded.', 'error')
    })
    return () => { live = false }
  }, [notify])

  function updateAbout(update: (value: AboutContent) => AboutContent) {
    setContent(current => ({ ...current, about: update(current.about) }))
  }
  function updateServices(update: (value: ServicesContent) => ServicesContent) {
    setContent(current => ({ ...current, services: update(current.services) }))
  }
  function updateService(index: number, patch: Partial<Service>) {
    setContent(current => ({ ...current, services: { ...current.services, items: current.services.items.map((item,itemIndex) => itemIndex === index ? { ...item, ...patch } : item) } }))
  }
  function updateProject(index: number, patch: Partial<Project>) {
    setContent(current => ({ ...current, portfolio: { ...current.portfolio, projects: current.portfolio.projects.map((project,projectIndex) => projectIndex === index ? { ...project, ...patch } : project) } }))
  }
  function moveItem(type: 'service' | 'project', index: number, offset: number) {
    setContent(current => {
      const nextIndex = index + offset
      if (type === 'service') {
        const items = [...current.services.items]
        if (nextIndex < 0 || nextIndex >= items.length) return current
        const [item] = items.splice(index, 1)
        items.splice(nextIndex, 0, item)
        return { ...current, services: { ...current.services, items } }
      }
      const projects = [...current.portfolio.projects]
      if (nextIndex < 0 || nextIndex >= projects.length) return current
      const [project] = projects.splice(index, 1)
      projects.splice(nextIndex, 0, project)
      return { ...current, portfolio: { ...current.portfolio, projects } }
    })
  }
  function confirmDelete() {
    if (!deleteTarget) return
    if (deleteTarget.type === 'service') {
      setContent(current => ({ ...current, services: { ...current.services, items: current.services.items.filter((_,index) => index !== deleteTarget.index) } }))
    } else {
      setContent(current => ({ ...current, portfolio: { ...current.portfolio, projects: current.portfolio.projects.filter((_,index) => index !== deleteTarget.index) } }))
    }
    setDeleteTarget(null)
  }
  function addService() {
    setContent(current => ({ ...current, services: { ...current.services, items: [...current.services.items, { title: 'New service', short: '', icon: 'code', description: '', details: [], visible: true, image: { url: '', alt: '' } }] } }))
  }
  function addProject() {
    const project: Project = { slug: `new-project-${content.portfolio.projects.length + 1}`, name: 'New project', sector: '', platformType: '', description: '', capabilities: [], url: '', mark: 'NEW', category: '', problem: '', featured: false, visible: true, portfolioVisible: true, technologies: [], image: { url: '', alt: '' } }
    setContent(current => ({ ...current, portfolio: { ...current.portfolio, projects: [...current.portfolio.projects, project] } }))
  }
  async function saveSection() {
    const validation = validateSection(active, content)
    if (validation) {
      notify(validation, 'error')
      return
    }
    setSaving(true)
    try {
      await payloadApi.updateSiteContent(active, content[active])
      setMissingSections(current => current.filter(section => section !== active))
      notify(`${sectionTabs.find(tab => tab.id === active)?.label} saved. Public pages now use the saved content.`)
    } catch (error) {
      notify(error instanceof Error ? error.message : 'Website content could not be saved.', 'error')
    } finally {
      setSaving(false)
    }
  }
  async function saveOtherSection() {
    let value: unknown
    try {
      value = JSON.parse(otherDrafts[otherSection]) as unknown
      if (!value || typeof value !== 'object' || Array.isArray(value)) throw new Error('The section must be a JSON object.')
    } catch (error) {
      notify(error instanceof Error ? error.message : 'Invalid JSON content.', 'error')
      return
    }
    setSaving(true)
    try {
      await payloadApi.updateSiteContent(otherSection, value)
      notify(`${otherSection[0].toUpperCase()+otherSection.slice(1)} content saved.`)
    } catch (error) {
      notify(error instanceof Error ? error.message : 'Website content could not be saved.', 'error')
    } finally {
      setSaving(false)
    }
  }

  if (loading) return <section className="panel website-content-panel"><BrandLoader compact label="Loading saved website content…" /></section>

  const serviceItems = content.services.items
  const projectItems = content.portfolio.projects
  const serviceIcons = [...new Set([...iconOptions, ...serviceItems.map(service => service.icon)])]
  return <>
    <section className="panel website-content-panel">
      <div className="panel-heading"><div><p className="eyebrow">PUBLIC WEBSITE CONTENT</p><h3>Manage existing pages</h3><p className="muted">Edit the saved content displayed by the existing About, Services, and Portfolio pages.</p></div></div>
      {missingSections.length > 0 && <div className="alert">Showing the original source content for {missingSections.map(item => item[0].toUpperCase()+item.slice(1)).join(', ')}. Apply the existing <code>202612120001_site_content.sql</code> migration before saving so changes can persist.</div>}
      <div className="content-section-tabs" role="tablist" aria-label="Website page content">
        {sectionTabs.map(tab => <button key={tab.id} type="button" role="tab" aria-selected={active === tab.id} className={active === tab.id ? 'active' : ''} onClick={() => setActive(tab.id)}>{tab.label}</button>)}
      </div>

      {active === 'about' && <div className="site-editor-fields">
        <section className="site-editor-group"><h4>Page introduction</h4><div className="site-editor-grid"><Field label="Kicker" value={content.about.intro.kicker} onChange={value=>updateAbout(current=>({...current,intro:{...current.intro,kicker:value}}))}/><Field label="Page title" required value={content.about.intro.title} onChange={value=>updateAbout(current=>({...current,intro:{...current.intro,title:value}}))}/><Field label="Introduction" required multiline value={content.about.intro.description} onChange={value=>updateAbout(current=>({...current,intro:{...current.intro,description:value}}))}/></div></section>
        <section className="site-editor-group"><h4>Company background</h4><div className="site-editor-grid"><Field label="Section eyebrow" value={content.about.background.eyebrow} onChange={value=>updateAbout(current=>({...current,background:{...current.background,eyebrow:value}}))}/><Field label="Heading" required value={content.about.background.title} onChange={value=>updateAbout(current=>({...current,background:{...current.background,title:value}}))}/><Field label="Highlighted phrase" value={content.about.background.accent} onChange={value=>updateAbout(current=>({...current,background:{...current.background,accent:value}}))}/></div>{content.about.background.paragraphs.map((paragraph,index)=><div className="site-content-row" key={index}><Field label={`Description ${index+1}`} multiline value={paragraph} onChange={value=>updateAbout(current=>({...current,background:{...current.background,paragraphs:current.background.paragraphs.map((item,itemIndex)=>itemIndex===index?value:item)}}))}/><button type="button" className="button danger small" onClick={()=>updateAbout(current=>({...current,background:{...current.background,paragraphs:current.background.paragraphs.filter((_,itemIndex)=>itemIndex!==index)}}))}>Remove</button></div>)}<button type="button" className="button quiet small" onClick={()=>updateAbout(current=>({...current,background:{...current.background,paragraphs:[...current.background.paragraphs,'']}}))}>Add description</button></section>
        <section className="site-editor-group"><h4>Mission and vision</h4><div className="site-editor-grid"><Field label="Vision label" value={content.about.vision.label} onChange={value=>updateAbout(current=>({...current,vision:{...current.vision,label:value}}))}/><Field label="Vision" required multiline value={content.about.vision.text} onChange={value=>updateAbout(current=>({...current,vision:{...current.vision,text:value}}))}/><Field label="Mission label" value={content.about.mission.label} onChange={value=>updateAbout(current=>({...current,mission:{...current.mission,label:value}}))}/><Field label="Mission" required multiline value={content.about.mission.text} onChange={value=>updateAbout(current=>({...current,mission:{...current.mission,text:value}}))}/></div></section>
        <section className="site-editor-group"><h4>Company values</h4><div className="site-editor-grid"><Field label="Section eyebrow" value={content.about.principles.eyebrow} onChange={value=>updateAbout(current=>({...current,principles:{...current.principles,eyebrow:value}}))}/><Field label="Heading" value={content.about.principles.title} onChange={value=>updateAbout(current=>({...current,principles:{...current.principles,title:value}}))}/><Field label="Highlighted phrase" value={content.about.principles.accent} onChange={value=>updateAbout(current=>({...current,principles:{...current.principles,accent:value}}))}/></div>{content.about.principles.items.map((item,index)=><div className="site-editor-row" key={index}><Field label={`Value ${index+1}`} required value={item.title} onChange={value=>updateAbout(current=>({...current,principles:{...current.principles,items:current.principles.items.map((row,rowIndex)=>rowIndex===index?{...row,title:value}:row)}}))}/><Field label="Description" required multiline value={item.body} onChange={value=>updateAbout(current=>({...current,principles:{...current.principles,items:current.principles.items.map((row,rowIndex)=>rowIndex===index?{...row,body:value}:row)}}))}/><button type="button" className="button danger small" onClick={()=>updateAbout(current=>({...current,principles:{...current.principles,items:current.principles.items.filter((_,rowIndex)=>rowIndex!==index)}}))}>Remove</button></div>)}<button type="button" className="button quiet small" onClick={()=>updateAbout(current=>({...current,principles:{...current.principles,items:[...current.principles.items,{title:'',body:''}]}}))}>Add value</button></section>
        <section className="site-editor-group"><h4>How we work</h4><div className="site-editor-grid"><Field label="Section eyebrow" value={content.about.approach.eyebrow} onChange={value=>updateAbout(current=>({...current,approach:{...current.approach,eyebrow:value}}))}/><Field label="Heading" value={content.about.approach.title} onChange={value=>updateAbout(current=>({...current,approach:{...current.approach,title:value}}))}/><Field label="Highlighted phrase" value={content.about.approach.accent} onChange={value=>updateAbout(current=>({...current,approach:{...current.approach,accent:value}}))}/></div>{content.about.approach.steps.map((step,index)=><div className="site-editor-row" key={index}><Field label={`Step ${index+1}`} required value={step.title} onChange={value=>updateAbout(current=>({...current,approach:{...current.approach,steps:current.approach.steps.map((row,rowIndex)=>rowIndex===index?{...row,title:value}:row)}}))}/><Field label="Description" required multiline value={step.body} onChange={value=>updateAbout(current=>({...current,approach:{...current.approach,steps:current.approach.steps.map((row,rowIndex)=>rowIndex===index?{...row,body:value}:row)}}))}/><button type="button" className="button danger small" onClick={()=>updateAbout(current=>({...current,approach:{...current.approach,steps:current.approach.steps.filter((_,rowIndex)=>rowIndex!==index)}}))}>Remove</button></div>)}<button type="button" className="button quiet small" onClick={()=>updateAbout(current=>({...current,approach:{...current.approach,steps:[...current.approach.steps,{title:'',body:''}]}}))}>Add step</button></section>
        <section className="site-editor-group"><h4>Leadership</h4><div className="site-editor-grid"><Field label="Section eyebrow" value={content.about.leadership.eyebrow} onChange={value=>updateAbout(current=>({...current,leadership:{...current.leadership,eyebrow:value}}))}/><Field label="Heading" value={content.about.leadership.title} onChange={value=>updateAbout(current=>({...current,leadership:{...current.leadership,title:value}}))}/><Field label="Highlighted phrase" value={content.about.leadership.accent} onChange={value=>updateAbout(current=>({...current,leadership:{...current.leadership,accent:value}}))}/></div>{content.about.leadership.members.map((person,index)=><div className="site-editor-row" key={index}><Field label="Name" required value={person.name} onChange={value=>updateAbout(current=>({...current,leadership:{...current.leadership,members:current.leadership.members.map((row,rowIndex)=>rowIndex===index?{...row,name:value}:row)}}))}/><Field label="Role or focus" required value={person.focus} onChange={value=>updateAbout(current=>({...current,leadership:{...current.leadership,members:current.leadership.members.map((row,rowIndex)=>rowIndex===index?{...row,focus:value}:row)}}))}/><button type="button" className="button danger small" onClick={()=>updateAbout(current=>({...current,leadership:{...current.leadership,members:current.leadership.members.filter((_,rowIndex)=>rowIndex!==index)}}))}>Remove</button></div>)}<button type="button" className="button quiet small" onClick={()=>updateAbout(current=>({...current,leadership:{...current.leadership,members:[...current.leadership.members,{name:'',focus:''}]}}))}>Add leader</button></section>
        <section className="site-editor-group"><h4>Contact call-to-action</h4><div className="site-editor-grid"><Field label="Eyebrow" value={content.about.cta.eyebrow} onChange={value=>updateAbout(current=>({...current,cta:{...current.cta,eyebrow:value}}))}/><Field label="Heading" value={content.about.cta.title} onChange={value=>updateAbout(current=>({...current,cta:{...current.cta,title:value}}))}/><Field label="Description" multiline value={content.about.cta.body} onChange={value=>updateAbout(current=>({...current,cta:{...current.cta,body:value}}))}/><Field label="Button label" value={content.about.cta.link.label} onChange={value=>updateAbout(current=>({...current,cta:{...current.cta,link:{...current.cta.link,label:value}}}))}/><Field label="Button destination" value={content.about.cta.link.href} onChange={value=>updateAbout(current=>({...current,cta:{...current.cta,link:{...current.cta.link,href:value}}}))}/></div></section>
      </div>}

      {active === 'services' && <div className="site-editor-fields">
        <section className="site-editor-group">
          <h4>Page introduction and section heading</h4>
          <div className="site-editor-grid">
            <Field label="Kicker" value={content.services.intro.kicker} onChange={value=>updateServices(current=>({...current,intro:{...current.intro,kicker:value}}))}/>
            <Field label="Page title" required value={content.services.intro.title} onChange={value=>updateServices(current=>({...current,intro:{...current.intro,title:value}}))}/>
            <Field label="Introduction" required multiline value={content.services.intro.description} onChange={value=>updateServices(current=>({...current,intro:{...current.intro,description:value}}))}/>
            <Field label="Services section eyebrow" value={content.services.heading.eyebrow} onChange={value=>updateServices(current=>({...current,heading:{...current.heading,eyebrow:value}}))}/>
            <Field label="Services heading" value={content.services.heading.title} onChange={value=>updateServices(current=>({...current,heading:{...current.heading,title:value}}))}/>
            <Field label="Highlighted phrase" value={content.services.heading.accent} onChange={value=>updateServices(current=>({...current,heading:{...current.heading,accent:value}}))}/>
            <Field label="Heading button label" value={content.services.heading.link.label} onChange={value=>updateServices(current=>({...current,heading:{...current.heading,link:{...current.heading.link,label:value}}}))}/>
            <Field label="Heading button destination" value={content.services.heading.link.href} onChange={value=>updateServices(current=>({...current,heading:{...current.heading,link:{...current.heading.link,href:value}}}))}/>
          </div>
        </section>
        <div className="site-collection-heading"><div><h4>Services ({serviceItems.length})</h4><p className="hint">Edits update the existing service list; reorder it below, then save once.</p></div><button type="button" className="button primary small" onClick={addService}>Add service</button></div>
        {serviceItems.map((service,index)=><article className="site-collection-card" key={`${service.title}-${index}`}><div className="site-collection-top"><strong>{String(index+1).padStart(2,'0')} · {service.title||'Untitled service'}</strong><div className="row-actions"><button type="button" className="button quiet small" disabled={index===0} onClick={()=>moveItem('service',index,-1)}>Move up</button><button type="button" className="button quiet small" disabled={index===serviceItems.length-1} onClick={()=>moveItem('service',index,1)}>Move down</button><button type="button" className="button danger small" onClick={()=>setDeleteTarget({type:'service',index})}>Delete</button></div></div><div className="site-editor-grid"><Field label="Title" required value={service.title} onChange={value=>updateService(index,{title:value})}/><Field label="Short descriptor" value={service.short} onChange={value=>updateService(index,{short:value})}/><label className="site-content-field">Icon<select value={service.icon} onChange={event=>updateService(index,{icon:event.target.value})}>{serviceIcons.map(icon=><option key={icon} value={icon}>{icon}</option>)}</select></label><Field label="Description" required multiline value={service.description} onChange={value=>updateService(index,{description:value})}/><Field label="Details (one per line)" multiline value={service.details.join('\n')} onChange={value=>updateService(index,{details:linesToList(value)})}/><label className="site-content-check"><input type="checkbox" checked={service.visible} onChange={event=>updateService(index,{visible:event.target.checked})}/>Visible on the public Services page</label></div><ImageField label="Service image" image={service.image} media={media} onChange={image=>updateService(index,{image})} onMediaSelected={item=>setMedia(current=>[item,...current.filter(candidate=>candidate.id!==item.id)])}/></article>)}
        <section className="site-editor-group">
          <h4>Technology and approach sections</h4>
          <div className="site-editor-grid">
            <Field label="Technology eyebrow" value={content.services.evidence.eyebrow} onChange={value=>updateServices(current=>({...current,evidence:{...current.evidence,eyebrow:value}}))}/>
            <Field label="Technology heading" value={content.services.evidence.title} onChange={value=>updateServices(current=>({...current,evidence:{...current.evidence,title:value}}))}/>
            <Field label="Technology heading accent" value={content.services.evidence.accent} onChange={value=>updateServices(current=>({...current,evidence:{...current.evidence,accent:value}}))}/>
            <Field label="Technology description" multiline value={content.services.evidence.body} onChange={value=>updateServices(current=>({...current,evidence:{...current.evidence,body:value}}))}/>
            <Field label="Approach eyebrow" value={content.services.approach.eyebrow} onChange={value=>updateServices(current=>({...current,approach:{...current.approach,eyebrow:value}}))}/>
            <Field label="Approach heading" value={content.services.approach.title} onChange={value=>updateServices(current=>({...current,approach:{...current.approach,title:value}}))}/>
            <Field label="Approach heading accent" value={content.services.approach.accent} onChange={value=>updateServices(current=>({...current,approach:{...current.approach,accent:value}}))}/>
          </div>
          {content.services.evidence.groups.map((group,index)=><div className="site-editor-row" key={index}>
            <Field label={`Technology group ${index+1}`} value={group.group} onChange={value=>updateServices(current=>({...current,evidence:{...current.evidence,groups:current.evidence.groups.map((item,itemIndex)=>itemIndex===index?{...item,group:value}:item)}}))}/>
            <Field label="Technologies (one per line)" multiline value={group.items.join('\n')} onChange={value=>updateServices(current=>({...current,evidence:{...current.evidence,groups:current.evidence.groups.map((item,itemIndex)=>itemIndex===index?{...item,items:linesToList(value)}:item)}}))}/>
            <button type="button" className="button danger small" onClick={()=>updateServices(current=>({...current,evidence:{...current.evidence,groups:current.evidence.groups.filter((_,itemIndex)=>itemIndex!==index)}}))}>Remove</button>
          </div>)}
          <button type="button" className="button quiet small" onClick={()=>updateServices(current=>({...current,evidence:{...current.evidence,groups:[...current.evidence.groups,{group:'',items:[]}]}}))}>Add technology group</button>
          {content.services.approach.steps.map((step,index)=><div className="site-editor-row" key={index}>
            <Field label={`Approach step ${index+1}`} value={step.title} onChange={value=>updateServices(current=>({...current,approach:{...current.approach,steps:current.approach.steps.map((item,itemIndex)=>itemIndex===index?{...item,title:value}:item)}}))}/>
            <Field label="Description" multiline value={step.body} onChange={value=>updateServices(current=>({...current,approach:{...current.approach,steps:current.approach.steps.map((item,itemIndex)=>itemIndex===index?{...item,body:value}:item)}}))}/>
            <button type="button" className="button danger small" onClick={()=>updateServices(current=>({...current,approach:{...current.approach,steps:current.approach.steps.filter((_,itemIndex)=>itemIndex!==index)}}))}>Remove</button>
          </div>)}
          <button type="button" className="button quiet small" onClick={()=>updateServices(current=>({...current,approach:{...current.approach,steps:[...current.approach.steps,{title:'',body:''}]}}))}>Add approach step</button>
        </section>
        <section className="site-editor-group">
          <h4>Contact call-to-action</h4>
          <div className="site-editor-grid">
            <Field label="Eyebrow" value={content.services.cta.eyebrow} onChange={value=>updateServices(current=>({...current,cta:{...current.cta,eyebrow:value}}))}/>
            <Field label="Heading" value={content.services.cta.title} onChange={value=>updateServices(current=>({...current,cta:{...current.cta,title:value}}))}/>
            <Field label="Highlighted phrase" value={content.services.cta.accent} onChange={value=>updateServices(current=>({...current,cta:{...current.cta,accent:value}}))}/>
            <Field label="Button label" value={content.services.cta.link.label} onChange={value=>updateServices(current=>({...current,cta:{...current.cta,link:{...current.cta.link,label:value}}}))}/>
            <Field label="Button destination" value={content.services.cta.link.href} onChange={value=>updateServices(current=>({...current,cta:{...current.cta,link:{...current.cta.link,href:value}}}))}/>
          </div>
        </section>
      </div>}

      {active === 'portfolio' && <div className="site-editor-fields">
        <section className="site-editor-group"><h4>Page introduction</h4><div className="site-editor-grid"><Field label="Kicker" value={content.portfolio.intro.kicker} onChange={value=>setContent(current=>({...current,portfolio:{...current.portfolio,intro:{...current.portfolio.intro,kicker:value}}}))}/><Field label="Page title" required value={content.portfolio.intro.title} onChange={value=>setContent(current=>({...current,portfolio:{...current.portfolio,intro:{...current.portfolio.intro,title:value}}}))}/><Field label="Introduction" required multiline value={content.portfolio.intro.description} onChange={value=>setContent(current=>({...current,portfolio:{...current.portfolio,intro:{...current.portfolio.intro,description:value}}}))}/><Field label="Portfolio note" multiline value={content.portfolio.note} onChange={value=>setContent(current=>({...current,portfolio:{...current.portfolio,note:value}}))}/><Field label="Filter categories (one per line)" multiline value={content.portfolio.filters.join('\n')} onChange={value=>setContent(current=>({...current,portfolio:{...current.portfolio,filters:linesToList(value)}}))}/></div></section>
        <div className="site-collection-heading"><div><h4>Projects ({projectItems.length})</h4><p className="hint">New projects appear on the existing Portfolio page. They link to a detail route only when that route already exists.</p></div><button type="button" className="button primary small" onClick={addProject}>Add project</button></div>
        {projectItems.map((project,index)=><article className="site-collection-card" key={`${project.slug}-${index}`}><div className="site-collection-top"><strong>{String(index+1).padStart(2,'0')} · {project.name||'Untitled project'}</strong><div className="row-actions"><button type="button" className="button quiet small" disabled={index===0} onClick={()=>moveItem('project',index,-1)}>Move up</button><button type="button" className="button quiet small" disabled={index===projectItems.length-1} onClick={()=>moveItem('project',index,1)}>Move down</button><button type="button" className="button danger small" onClick={()=>setDeleteTarget({type:'project',index})}>Delete</button></div></div><div className="site-editor-grid"><Field label="Project title" required value={project.name} onChange={value=>updateProject(index,{name:value})}/><Field label="Project slug" required value={project.slug} onChange={value=>updateProject(index,{slug:value.trim().toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')})}/><Field label="Category" required value={project.category} onChange={value=>updateProject(index,{category:value})}/><Field label="Industry / sector" value={project.sector} onChange={value=>updateProject(index,{sector:value})}/><Field label="Project type" value={project.platformType} onChange={value=>updateProject(index,{platformType:value})}/><Field label="Short mark" value={project.mark} onChange={value=>updateProject(index,{mark:value})}/><Field label="Description" required multiline value={project.description} onChange={value=>updateProject(index,{description:value})}/><Field label="Need addressed" multiline value={project.problem} onChange={value=>updateProject(index,{problem:value})}/><Field label="Capabilities (one per line)" multiline value={project.capabilities.join('\n')} onChange={value=>updateProject(index,{capabilities:linesToList(value)})}/><Field label="Technologies used (one per line)" multiline value={project.technologies.join('\n')} onChange={value=>updateProject(index,{technologies:linesToList(value)})}/><Field label="Project URL" value={project.url} onChange={value=>updateProject(index,{url:value})}/><label className="site-content-check"><input type="checkbox" checked={project.visible&&project.portfolioVisible===true} onChange={event=>updateProject(index,{visible:event.target.checked,portfolioVisible:event.target.checked})}/>Visible on the public Portfolio page</label></div><ImageField label="Project image" image={project.image} media={media} onChange={image=>updateProject(index,{image})} onMediaSelected={item=>setMedia(current=>[item,...current.filter(candidate=>candidate.id!==item.id)])}/></article>)}
        <section className="site-editor-group"><h4>Portfolio call-to-action</h4><div className="site-editor-grid"><Field label="Eyebrow" value={content.portfolio.cta.eyebrow} onChange={value=>setContent(current=>({...current,portfolio:{...current.portfolio,cta:{...current.portfolio.cta,eyebrow:value}}}))}/><Field label="Heading" value={content.portfolio.cta.title} onChange={value=>setContent(current=>({...current,portfolio:{...current.portfolio,cta:{...current.portfolio.cta,title:value}}}))}/><Field label="Button label" value={content.portfolio.cta.link.label} onChange={value=>setContent(current=>({...current,portfolio:{...current.portfolio,cta:{...current.portfolio.cta,link:{...current.portfolio.cta.link,label:value}}}}))}/><Field label="Button destination" value={content.portfolio.cta.link.href} onChange={value=>setContent(current=>({...current,portfolio:{...current.portfolio,cta:{...current.portfolio.cta,link:{...current.portfolio.cta.link,href:value}}}}))}/></div></section>
      </div>}

      <div className="site-editor-actions"><button type="button" className="button quiet" onClick={()=>setPreviewing(true)}>Preview changes</button><button type="button" className="button primary" disabled={saving} onClick={()=>void saveSection()}>{saving ? 'Saving…' : `Save ${sectionTabs.find(tab=>tab.id===active)?.label}`}</button></div>
    </section>

    <details className="panel advanced-site-content"><summary>Other website content <span className="hint">Home, Contact, footer, and navigation (advanced JSON)</span></summary><div className="website-content-panel">
      <p className="muted">The existing advanced editor remains available for sections outside About, Services, and Portfolio.</p>
      <div className="content-section-tabs">{otherSections.map(section=><button key={section} type="button" className={otherSection===section?'active':''} onClick={()=>setOtherSection(section)}>{section==='navigation'?'Footer and navigation':section[0].toUpperCase()+section.slice(1)}</button>)}</div>
      <label className="content-json-editor">Content JSON<textarea spellCheck={false} rows={18} value={otherDrafts[otherSection]} onChange={event=>setOtherDrafts(current=>({...current,[otherSection]:event.target.value}))}/></label>
      <div className="site-editor-actions"><button type="button" className="button primary" disabled={saving} onClick={()=>void saveOtherSection()}>{saving?'Saving…':`Save ${otherSection} content`}</button></div>
    </div></details>

    {previewing&&<Preview section={active} content={content} onClose={()=>setPreviewing(false)}/>}
    {deleteTarget&&<ConfirmDialog title={`Delete this ${deleteTarget.type}?`} message={<p>This removes the {deleteTarget.type} from the unsaved page draft. Save the page to publish the change.</p>} onCancel={()=>setDeleteTarget(null)} onConfirm={confirmDelete}/>}
  </>
}
