import {useCallback,useEffect,useState} from 'react'
import {PayloadError,payloadApi} from './lib/payload-api'
import type {AdminUser,Inquiry,Media,Post,Category,Tag} from './lib/payload-api'
import {AccountView,CategoriesView,InquiriesView,MediaView,Overview,PostsView,TagsView} from './components/admin/ContentViews'
import {Login} from './components/admin/Login'
import {emptyData,sections,type LoadedData,type Notice,type Section} from './components/admin/admin-types'
export default function App() {
  const [user, setUser] = useState<AdminUser | null>(null)
  const [authLoading, setAuthLoading] = useState(true)
  const [section, setSection] = useState<Section>(() => sectionFromPath())
  const [data, setData] = useState<LoadedData>(emptyData)
  const [loading, setLoading] = useState(false)
  const [loadError, setLoadError] = useState('')
  const [notice, setNotice] = useState<Notice | null>(null)

  const notify = (message: string, kind: Notice['kind'] = 'success') => {
    setNotice({ message, kind })
    window.setTimeout(() => setNotice((current) => current?.message === message ? null : current), 4000)
  }
  const load = useCallback(async (target = section) => {
    if (!user) return
    setLoading(true)
    setLoadError('')
    try {
      const fetchDocs = async <T,>(name: string, query = '') => (await payloadApi.list<T>(name, query)).docs
      const result: LoadedData = await (async () => {
        switch (target) {
          case 'overview': {
            const [posts, categories, tags, media, inquiries] = await Promise.all([
              fetchDocs<Post>('posts', '&draft=true'), fetchDocs<Category>('blog-categories'),
              fetchDocs<Tag>('tags'), fetchDocs<Media>('media'), fetchDocs<Inquiry>('inquiries'),
            ])
            return { posts, categories, tags, media, inquiries, folders: [] }
          }
          case 'posts': { const [posts,categories,tags,media]=await Promise.all([fetchDocs<Post>('posts','&draft=true'),fetchDocs<Category>('blog-categories'),fetchDocs<Tag>('tags'),fetchDocs<Media>('media')]); return {...emptyData,posts,categories,tags,media} }
          case 'categories': return { ...emptyData, categories: await fetchDocs<Category>('blog-categories') }
          case 'tags': return { ...emptyData, tags: await fetchDocs<Tag>('tags') }
          case 'media': { const [media,folders]=await Promise.all([fetchDocs<Media>('media'),fetchDocs<import('./lib/payload-api').Folder>('folders')]); return {...emptyData,media,folders} }
          case 'inquiries': return { ...emptyData, inquiries: await fetchDocs<Inquiry>('inquiries') }
          default: return emptyData
        }
      })()
      setData(result)
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unable to load this section.'
      setLoadError(message)
      if (error instanceof PayloadError && error.status === 401) setUser(null)
    } finally { setLoading(false) }
  }, [section, user])

  useEffect(() => {
    let mounted = true
    payloadApi.me().then((current) => { if (mounted && current?.collection === 'admins') setUser(current) })
      .catch(() => { if (mounted) setUser(null) }).finally(() => { if (mounted) setAuthLoading(false) })
    const onPopState = () => setSection(sectionFromPath())
    window.addEventListener('popstate', onPopState)
    return () => { mounted = false; window.removeEventListener('popstate', onPopState) }
  }, [])

  useEffect(() => { if (user) void load(section) }, [user, section, load])

  const navigate = (next: Section) => {
    setSection(next)
    history.pushState({}, '', next === 'overview' ? '/' : `/${next}`)
  }
  const logout = async () => {
    try { await payloadApi.logout() } catch (error) { notify(error instanceof Error ? error.message : 'Could not end the backend session.', 'error') }
    setUser(null)
    history.replaceState({}, '', '/login')
  }

  if (authLoading) return <main className="auth-shell"><div className="panel auth-panel"><p className="eyebrow">Rock Hub Technologies</p><h1>Connecting to Rock Hub APIâ€¦</h1></div></main>
  if (!user) return <Login onLogin={setUser} />

  return <div className="dashboard">
    <aside className="sidebar">
      <div className="brand"><span className="brand-mark">RH</span><span><strong>ROCK HUB</strong><small>TECHNOLOGIES</small></span></div>
      <p className="nav-heading">ROCK HUB WORKSPACE</p>
      <nav>{sections.map((item) => <button key={item.id} className={section === item.id ? 'nav-link active' : 'nav-link'} onClick={() => navigate(item.id)}>{item.label}</button>)}</nav>
      <div className="sidebar-user"><span className="avatar">{(user.email || 'A').slice(0, 1).toUpperCase()}</span><span className="user-label"><strong>{user.email || 'Rock Hub administrator'}</strong><small>Authenticated by Rock Hub API</small></span></div>
    </aside>
    <div className="workspace">
      <header className="topbar"><div><span className="eyebrow">Administration</span><h1>{sections.find((item) => item.id === section)?.label}</h1></div><div className="top-actions"><span className="connection-pill"><i /> Backend connected</span><button className="button quiet" onClick={() => void logout()}>Sign out</button></div></header>
      <main className="content">
        {loadError && <div className="alert error" role="alert"><strong>Could not load backend data.</strong><span>{loadError}</span><button className="button quiet" onClick={() => void load()}>Retry</button></div>}
        {loading && <div className="loading" role="status">Loading from backendâ€¦</div>}
        {!loading && !loadError && section === 'overview' && <Overview data={data} navigate={navigate} />}
        {!loading && !loadError && section === 'posts' && <PostsView data={data} refresh={() => load('posts')} refreshCategories={async () => { try { const result = await payloadApi.list<Category>('blog-categories'); setData(current => ({ ...current, categories: result.docs })) } catch (error) { notify(error instanceof Error ? error.message : 'Could not refresh categories.', 'error') } }} notify={notify} manageCategories={() => { window.open('/categories', '_blank', 'noopener,noreferrer') }} />}
        {!loading && !loadError && section === 'categories' && <CategoriesView data={data} refresh={() => load('categories')} notify={notify} />}
        {!loading && !loadError && section === 'tags' && <TagsView tags={data.tags} refresh={() => load('tags')} notify={notify} />}
        {!loading && !loadError && section === 'media' && <MediaView media={data.media} folders={data.folders} refresh={() => load('media')} notify={notify} />}
        {!loading && !loadError && section === 'inquiries' && <InquiriesView inquiries={data.inquiries} refresh={() => load('inquiries')} notify={notify} />}
        {!loading && section === 'account' && <AccountView user={user} />}
      </main>
    </div>
    {notice && <div className={`toast ${notice.kind}`} role="status">{notice.message}</div>}
  </div>
}

function sectionFromPath(): Section {
  const segment = location.pathname.split('/').filter(Boolean)[0]
  return sections.some((item) => item.id === segment) ? segment as Section : 'overview'
}





