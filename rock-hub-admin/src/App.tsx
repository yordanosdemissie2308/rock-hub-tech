import {useCallback,useEffect,useRef,useState} from 'react'
import {PayloadError,payloadApi} from './lib/payload-api'
import type {AdminUser,Category,Folder,Inquiry,Media,OverviewData,Post,Tag} from './lib/payload-api'
import {AccountView,CategoriesView,InquiriesView,MediaView,Overview,PostsView,TagsView} from './components/admin/ContentViews'
import {ProjectsView} from './components/admin/ProjectsView'
import {BrandLogo} from './components/admin/BrandLogo'
import {Login} from './components/admin/Login'
import {BrandLoader,SectionSkeleton} from './components/admin/Loading'
import {emptyData,sections,type LoadedData,type Notice,type Section} from './components/admin/admin-types'
const POSTS_QUERY='&draft=true&summary=true'
export default function App(){
 const [user,setUser]=useState<AdminUser|null>(null)
 const [authLoading,setAuthLoading]=useState(true)
 const [section,setSection]=useState<Section>(()=>sectionFromPath())
 const [data,setData]=useState<LoadedData>(emptyData)
 const [overview,setOverview]=useState<OverviewData|null>(null)
 const [loading,setLoading]=useState(false)
 const [loadError,setLoadError]=useState('')
 const [loaded,setLoaded]=useState<Set<Section>>(()=>new Set())
 const [notice,setNotice]=useState<Notice|null>(null)
 const loadedSections=useRef(new Map<Section,number>())
 const inflight=useRef(new Set<Section>())
 const authCheck=useRef<Promise<AdminUser|null>|null>(null)

 const notify=useCallback((message:string,kind:Notice['kind']='success')=>{setNotice({message,kind});window.setTimeout(()=>setNotice(current=>current?.message===message?null:current),4000)},[])
 const load=useCallback(async(target:Section,force=false)=>{
  if(!user)return
  const last=loadedSections.current.get(target)
  if(!force&&last&&Date.now()-last<20_000)return
  if(inflight.current.has(target))return
  inflight.current.add(target);setLoading(true);setLoadError('')
  try{
   if(target==='overview'){
    setOverview(await payloadApi.overview())
   }else if(target==='posts'){
    const [posts,categories,tags,media]=await Promise.all([payloadApi.listAll<Post>('posts',POSTS_QUERY),payloadApi.listAll<Category>('blog-categories'),payloadApi.listAll<Tag>('tags'),payloadApi.listAll<Media>('media')])
    setData(current=>({...current,posts,categories,tags,media}))
   }else if(target==='categories'){
    const [categories,posts]=await Promise.all([payloadApi.listAll<Category>('blog-categories'),payloadApi.listAll<Post>('posts',POSTS_QUERY)])
    setData(current=>({...current,categories,posts}))
   }else if(target==='tags'){
    const [tags,posts]=await Promise.all([payloadApi.listAll<Tag>('tags'),payloadApi.listAll<Post>('posts',POSTS_QUERY)])
    setData(current=>({...current,tags,posts}))
   }else if(target==='media'){
    const [media,folders,posts]=await Promise.all([payloadApi.listAll<Media>('media'),payloadApi.listAll<Folder>('folders'),payloadApi.listAll<Post>('posts',POSTS_QUERY)])
    setData(current=>({...current,media,folders,posts}))
   }else if(target==='inquiries'){
    const inquiries=await payloadApi.listAll<Inquiry>('inquiries')
    setData(current=>({...current,inquiries}))
   }else if(target==='projects'){
    // ProjectsView manages its own data.
   }
   loadedSections.current.set(target,Date.now())
   setLoaded(current=>{const next=new Set(current);next.add(target);return next})
  }catch(error){
   setLoadError(error instanceof Error?error.message:'Unable to load this section.')
   if(error instanceof PayloadError&&error.status===401){sessionStorage.removeItem('rh_admin_session');setUser(null)}
  }finally{
   inflight.current.delete(target)
   if(inflight.current.size===0)setLoading(false)
  }
 },[user])
 const refresh=useCallback(async(target:Section)=>{
  loadedSections.current.clear()
  loadedSections.current.set(target,Date.now())
  setLoaded(new Set([target]))
  await load(target,true)
 },[load])
 const refreshCategories=useCallback(async()=>{
  try{const categories=await payloadApi.listAll<Category>('blog-categories');setData(current=>({...current,categories}))}
  catch(error){notify(error instanceof Error?error.message:'Could not refresh categories.','error')}
 },[notify])

 useEffect(()=>{
  let active=true
  authCheck.current??=payloadApi.me().catch(()=>null)
  authCheck.current.then(current=>{
   if(!active)return
   if(current?.collection==='admins'){sessionStorage.setItem('rh_admin_session','1');setUser(current)}
   else{sessionStorage.removeItem('rh_admin_session');setUser(null)}
   setAuthLoading(false)
  })
  const onPopState=()=>setSection(sectionFromPath())
  window.addEventListener('popstate',onPopState)
  return()=>{active=false;window.removeEventListener('popstate',onPopState)}
 },[])
 useEffect(()=>{if(user&&section!=='account')void load(section)},[user,section,load])
 useEffect(()=>{if(user&&section==='account')setLoading(false)},[user,section])

 const navigate=(next:Section)=>{
  if(next===section){history.replaceState({},'',next==='overview'?'/':`/${next}`);return}
  setSection(next)
  history.pushState({},'',next==='overview'?'/':`/${next}`)
 }
 const logout=async()=>{
  try{await payloadApi.logout()}catch(error){notify(error instanceof Error?error.message:'Could not end the backend session.','error')}
  sessionStorage.removeItem('rh_admin_session')
  loadedSections.current.clear();inflight.current.clear()
  setUser(null);setData(emptyData);setOverview(null);setNotice(null);setLoaded(new Set())
  history.replaceState({},'','/login')
 }
 const signIn=(current:AdminUser)=>{
  loadedSections.current.clear();inflight.current.clear()
  setUser(current);setSection('overview');setLoadError('');setLoaded(new Set())
  history.replaceState({},'','/')
 }

 if(authLoading)return <BrandLoader full label="Connecting to Rock Hubâ€¦"/>
 if(!user)return <Login onLogin={signIn}/>

 const ready=section==='account'||loaded.has(section)
 return <div className="dashboard">
  <aside className="sidebar">
   <div className="brand"><BrandLogo className="sidebar-brand-logo"/></div>
   <p className="nav-heading">ROCK HUB WORKSPACE</p>
   <nav>{sections.map(item=><button key={item.id} className={section===item.id?'nav-link active':'nav-link'} onClick={()=>navigate(item.id)}>{item.label}</button>)}</nav>
   <div className="sidebar-user"><span className="avatar">{(user.email||'A').slice(0,1).toUpperCase()}</span><span className="user-label"><strong>{user.email||'Rock Hub administrator'}</strong><small>Authenticated by Rock Hub API</small></span></div>
  </aside>
  <div className="workspace">
   <header className="topbar"><div><span className="eyebrow">Administration</span><h1>{sections.find(item=>item.id===section)?.label}</h1></div><div className="top-actions"><span className="connection-pill"><i/> Backend connected</span><button className="button quiet" onClick={()=>void logout()}>Sign out</button></div></header>
   <main className="content">
    {loadError&&<div className="alert error" role="alert"><strong>Could not load backend data.</strong><span>{loadError}</span><button className="button quiet" onClick={()=>void refresh(section)}>Retry</button></div>}
    {loading&&ready&&<div className="refresh-bar"><BrandLoader compact label="Refreshing latest recordsâ€¦"/></div>}
    {loading&&!ready&&<SectionSkeleton section={section}/>}
    {ready&&section==='overview'&&<Overview overview={overview} navigate={navigate}/>}
    {ready&&section==='posts'&&<PostsView data={data} refresh={()=>refresh('posts')} refreshCategories={refreshCategories} notify={notify} manageCategories={()=>window.open('/categories','_blank','noopener,noreferrer')}/>}
    {ready&&section==='categories'&&<CategoriesView data={data} refresh={()=>refresh('categories')} notify={notify}/>}
    {ready&&section==='tags'&&<TagsView tags={data.tags} posts={data.posts} refresh={()=>refresh('tags')} notify={notify}/>}
    {ready&&section==='media'&&<MediaView media={data.media} folders={data.folders} posts={data.posts} refresh={()=>refresh('media')} notify={notify}/>}
    {ready&&section==='inquiries'&&<InquiriesView inquiries={data.inquiries} refresh={()=>refresh('inquiries')} notify={notify}/>}
    {section==='projects'&&<ProjectsView notify={notify}/>}
    {section==='account'&&<AccountView user={user} notify={notify}/>}
   </main>
  </div>
  {notice&&<div className={`toast ${notice.kind}`} role="status" aria-live="polite">{notice.message}</div>}
 </div>
}
function sectionFromPath():Section{const segment=location.pathname.split('/').filter(Boolean)[0];return sections.some(item=>item.id===segment)?segment as Section:'overview'}


