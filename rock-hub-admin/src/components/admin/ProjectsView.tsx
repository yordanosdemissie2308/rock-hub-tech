import {useEffect,useMemo,useState} from 'react'
import {payloadApi,type Project,type ProjectPlatform,type ProjectStatus} from '../../lib/payload-api'
import {ConfirmDialog} from './ConfirmDialog'
import {formatDate,slugify,type Notice} from './admin-types'

type Props={notify:(message:string,kind?:Notice['kind'])=>void}
const platforms:ProjectPlatform[]=['Website','Mobile Application','Website and Mobile Application','Digital Platform','Other']
const statuses:ProjectStatus[]=['draft','published','archived']
const empty:Project={id:'',name:'',slug:'',shortDescription:'',description:'',sector:'',platformType:'Website',websiteUrl:'',androidUrl:'',iosUrl:'',additionalUrl:'',logoUrl:'',coverImageUrl:'',capabilities:[],status:'draft',featured:false,displayOrder:0}

function normalizeUrl(v:string){const s=v.trim();if(!s)return '';try{const u=new URL(s);return ['http:','https:'].includes(u.protocol)?s:''}catch{return ''}}
function validOptionalUrl(v:string){if(!v.trim())return true;return Boolean(normalizeUrl(v))}

export function ProjectsView({notify}:Props){
 const [items,setItems]=useState<Project[]>([])
 const [loading,setLoading]=useState(true)
 const [search,setSearch]=useState('')
 const [statusFilter,setStatusFilter]=useState<'all'|ProjectStatus>('all')
 const [editing,setEditing]=useState<Project|null|undefined>(undefined)
 const [deleting,setDeleting]=useState<Project|null>(null)
 const [busyId,setBusyId]=useState('')
 const [busy,setBusy]=useState(false)
 async function load(){setLoading(true);try{const page=await payloadApi.adminListProjects();setItems(page.docs||[])}catch(e){notify(e instanceof Error?e.message:'Could not load projects.','error')}finally{setLoading(false)}}
 useEffect(()=>{void load()},[])
 const rows=useMemo(()=>{const q=search.trim().toLowerCase();return items.filter(p=>{if(statusFilter!=='all'&&p.status!==statusFilter)return false; if(q&&!`${p.name} ${p.slug} ${p.sector||''} ${p.shortDescription||''}`.toLowerCase().includes(q))return false; return true}).sort((a,b)=>(a.displayOrder??0)-(b.displayOrder??0)||String(b.updatedAt||'').localeCompare(String(a.updatedAt||'')))},[items,search,statusFilter])
 async function quickPatch(project:Project,data:Partial<Project>,message:string){if(busyId)return;setBusyId(project.id);try{const updated=await payloadApi.updateProject(project.id,data);setItems(current=>current.map(item=>item.id===project.id?{...item,...updated}:item));if(data.status==='published')notify('Project published. It will appear on the public portfolio.'); else if(data.status==='draft'||data.status==='archived')notify('Project is now hidden from the public portfolio.'); else notify(message)}catch(e){notify(e instanceof Error?e.message:'Project update failed.','error')}finally{setBusyId('')}}
 async function remove(){if(!deleting)return;setBusy(true);try{await payloadApi.removeProject(deleting.id);setItems(current=>current.filter(item=>item.id!==deleting.id));setDeleting(null);notify('Project deleted successfully.')}catch(e){notify(e instanceof Error?e.message:'Project could not be deleted.','error')}finally{setBusy(false)}}
 async function save(project:Project,isNew:boolean){setBusy(true);try{
  const payload={name:project.name.trim(),slug:slugify(project.slug||project.name),shortDescription:project.shortDescription?.trim()||'',description:project.description?.trim()||'',sector:project.sector?.trim()||'',platformType:project.platformType||'Website',websiteUrl:project.websiteUrl?.trim()||'',androidUrl:project.androidUrl?.trim()||'',iosUrl:project.iosUrl?.trim()||'',additionalUrl:project.additionalUrl?.trim()||'',logoUrl:project.logoUrl?.trim()||'',coverImageUrl:project.coverImageUrl?.trim()||'',capabilities:(project.capabilities||[]).map(v=>v.trim()).filter(Boolean),status:project.status,featured:Boolean(project.featured),displayOrder:Number(project.displayOrder||0)}
  for(const key of ['websiteUrl','androidUrl','iosUrl','additionalUrl','logoUrl','coverImageUrl'] as const){if(!validOptionalUrl(String(payload[key]||'')))throw new Error(`${key.replace(/([A-Z])/g,' $1')} must be a valid HTTP/HTTPS URL.`)}
  if(!payload.name)throw new Error('Project name is required.')
  if(!payload.slug)throw new Error('Project slug is required.')
  const saved=isNew?await payloadApi.createProject(payload):await payloadApi.updateProject(project.id,payload)
  setItems(current=>{const next=current.some(i=>i.id===saved.id)?current.map(i=>i.id===saved.id?saved:i):[saved,...current];return next})
  setEditing(undefined);notify(isNew?(payload.status==='published'?'Project created and published.':'Project saved as draft. Publish it to show on the public portfolio.'):(payload.status==='published'?'Project updated and published.':'Project updated. Draft/archived projects are hidden from the public portfolio.'))
 }catch(e){notify(e instanceof Error?e.message:'Project could not be saved.','error')}finally{setBusy(false)}}
 return <>
  <div className="intro"><div><p className="eyebrow">PORTFOLIO MANAGEMENT</p><h2>Projects</h2><p className="muted">Add, edit, publish, archive, and feature projects shown on the public website.</p></div><button className="button primary" onClick={()=>setEditing({...empty})}>New project</button></div>
  <div className="filter-bar panel"><label>Search projects<input type="search" value={search} onChange={e=>setSearch(e.target.value)} placeholder="Name, slug, sector, or description"/></label><label>Status<select value={statusFilter} onChange={e=>setStatusFilter(e.target.value as any)}><option value="all">All statuses</option>{statuses.map(s=><option key={s} value={s}>{s[0].toUpperCase()+s.slice(1)}</option>)}</select></label></div>
  {loading?<div className="panel section-panel">Loading projects...</div>:rows.length===0?<div className="panel empty"><strong>No projects found</strong><p>Create a project or adjust your filters.</p></div>:
  <div className="panel table-wrap"><table><thead><tr><th>Project</th><th>Platform</th><th>Status</th><th>Featured</th><th>Order</th><th>Updated</th><th>Actions</th></tr></thead><tbody>{rows.map(project=><tr key={project.id}><td><strong>{project.name}</strong><small>/{project.slug}</small></td><td>{project.platformType||'-'}</td><td><span className={`status ${project.status==='published'?'good':project.status==='draft'?'warm':''}`}>{project.status}</span></td><td>{project.featured?'Yes':'No'}</td><td>{project.displayOrder??0}</td><td>{formatDate(project.updatedAt)}</td><td><div className="row-actions"><button className="button quiet small" onClick={()=>setEditing({...project,capabilities:[...(project.capabilities||[])]})}>Edit</button><button className="button quiet small" disabled={busyId===project.id} onClick={()=>void quickPatch(project,{status:project.status==='published'?'draft':'published'},project.status==='published'?'Project unpublished.':'Project published.')}>{project.status==='published'?'Unpublish':'Publish'}</button><button className="button quiet small" disabled={busyId===project.id} onClick={()=>void quickPatch(project,{featured:!project.featured},project.featured?'Project removed from featured.':'Project marked as featured.')}>{project.featured?'Unfeature':'Feature'}</button><button className="button danger small" onClick={()=>setDeleting(project)}>Delete</button></div></td></tr>)}</tbody></table></div>}
  {editing!==undefined&&editing!==null&&<ProjectEditor project={editing} busy={busy} onClose={()=>setEditing(undefined)} onSave={(p)=>void save(p,!editing?.id)}/>}
  {deleting&&<ConfirmDialog title="Delete this project?" message={<p>Delete �{deleting.name}�? This action cannot be undone.</p>} busy={busy} onCancel={()=>setDeleting(null)} onConfirm={()=>void remove()}/>}
 </>
}

function ProjectEditor({project,busy,onClose,onSave}:{project:Project;busy:boolean;onClose:()=>void;onSave:(project:Project)=>void}){
 const [form,setForm]=useState<Project>({...empty,...project,capabilities:[...(project.capabilities||[])]})
 const [slugTouched,setSlugTouched]=useState(Boolean(project.id))
 const [capInput,setCapInput]=useState('')
 const set=(key:keyof Project,value:any)=>setForm(current=>({...current,[key]:value}))
 const addCap=()=>{const v=capInput.trim();if(!v)return;setForm(c=>({...c,capabilities:[...(c.capabilities||[]),v]}));setCapInput('')}
 const removeCap=(i:number)=>setForm(c=>({...c,capabilities:(c.capabilities||[]).filter((_,idx)=>idx!==i)}))
 return <div className="modal-backdrop" role="presentation" onMouseDown={e=>{if(e.target===e.currentTarget)onClose()}}>
  <div className="panel modal post-editor-modal" role="dialog" aria-modal="true">
   <div className="panel-heading"><div><p className="eyebrow">{project.id?'EDIT PROJECT':'NEW PROJECT'}</p><h3>{form.name||'Project details'}</h3></div><button type="button" className="button quiet" onClick={onClose}>Close</button></div>
   <form className="post-form" onSubmit={e=>{e.preventDefault();onSave(form)}}>
    <section className="editor-section"><h4>Basic information</h4>
     <label>Project name<input required maxLength={180} value={form.name||''} onChange={e=>{set('name',e.target.value); if(!slugTouched)set('slug',slugify(e.target.value))}}/></label>
     <label>Slug<input required maxLength={190} pattern="[a-z0-9]+(?:-[a-z0-9]+)*" value={form.slug||''} onChange={e=>{setSlugTouched(true);set('slug',e.target.value)}}/><small className="hint">Used in the public URL. Lowercase letters, numbers, and hyphens.</small></label>
     <label>Short description<textarea rows={2} maxLength={500} value={form.shortDescription||''} onChange={e=>set('shortDescription',e.target.value)}/></label>
     <label>Full description<textarea rows={5} maxLength={10000} value={form.description||''} onChange={e=>set('description',e.target.value)}/></label>
     <div className="form-grid">
      <label>Sector / category<input maxLength={120} value={form.sector||''} onChange={e=>set('sector',e.target.value)}/></label>
      <label>Platform type<select value={form.platformType||'Website'} onChange={e=>set('platformType',e.target.value as ProjectPlatform)}>{platforms.map(p=><option key={p} value={p}>{p}</option>)}</select></label>
     </div>
    </section>
    <section className="editor-section"><h4>Project links</h4>
     <div className="form-grid">
      <label>Website URL<input type="url" placeholder="https://..." value={form.websiteUrl||''} onChange={e=>set('websiteUrl',e.target.value)}/></label>
      <label>Android download URL<input type="url" placeholder="https://..." value={form.androidUrl||''} onChange={e=>set('androidUrl',e.target.value)}/></label>
      <label>iOS download URL<input type="url" placeholder="https://..." value={form.iosUrl||''} onChange={e=>set('iosUrl',e.target.value)}/></label>
      <label>Additional URL<input type="url" placeholder="https://..." value={form.additionalUrl||''} onChange={e=>set('additionalUrl',e.target.value)}/></label>
     </div>
     <small className="hint">Only valid HTTP/HTTPS URLs are saved. Leave empty for unavailable links.</small>
    </section>
    <section className="editor-section"><h4>Images</h4>
     <div className="form-grid">
      <label>Logo URL<input type="url" placeholder="https://..." value={form.logoUrl||''} onChange={e=>set('logoUrl',e.target.value)}/><small className="hint">Paste a media URL from the Media library, or use an external HTTPS image URL.</small></label>
      <label>Cover/banner image URL<input type="url" placeholder="https://..." value={form.coverImageUrl||''} onChange={e=>set('coverImageUrl',e.target.value)}/></label>
     </div>
    </section>
    <section className="editor-section"><h4>Capabilities / features</h4>
     <div className="row-actions" style={{marginBottom:8}}><input value={capInput} onChange={e=>setCapInput(e.target.value)} placeholder="Add a capability" maxLength={160}/><button type="button" className="button quiet" onClick={addCap}>Add</button></div>
     {(form.capabilities||[]).length===0?<p className="muted">No capabilities added yet.</p>:<ul style={{margin:0,paddingLeft:18}}>{(form.capabilities||[]).map((cap,i)=><li key={i} style={{marginBottom:6}}><span>{cap}</span> <button type="button" className="button quiet small" onClick={()=>removeCap(i)}>Remove</button></li>)}</ul>}
    </section>
    <section className="editor-section"><h4>Publishing</h4>
     <div className="form-grid">
      <label>Status<select value={form.status} onChange={e=>set('status',e.target.value as ProjectStatus)}>{statuses.map(s=><option key={s} value={s}>{s[0].toUpperCase()+s.slice(1)}</option>)}</select></label>
      <label>Display order<input type="number" value={form.displayOrder??0} onChange={e=>set('displayOrder',Number(e.target.value))}/></label>
     </div>
     <label style={{display:'flex',gap:8,alignItems:'center'}}><input type="checkbox" checked={Boolean(form.featured)} onChange={e=>set('featured',e.target.checked)}/> Featured project</label>
    </section>
    <div className="modal-actions"><button type="button" className="button quiet" onClick={onClose}>Cancel</button><button type="submit" className="button primary" disabled={busy}>{busy?'Saving...':project.id?'Save changes':'Create project'}</button></div>
   </form>
  </div>
 </div>
}
