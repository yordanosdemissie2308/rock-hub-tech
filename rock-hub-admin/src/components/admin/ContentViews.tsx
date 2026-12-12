import {useEffect,useMemo,useRef,useState,type FormEvent} from 'react'
import {payloadApi} from '../../lib/payload-api'
import type {AdminUser,Category,Folder,Inquiry,InquiryStatus,Media,OverviewData,Post,PostStatus,Tag} from '../../lib/payload-api'
import {formatDate,formatDateTime,postStatus,relationId,relationName,slugify,type LoadedData,type Notice,type Section} from './admin-types'
import {ImagePicker} from './ImagePicker'
import {ConfirmDialog} from './ConfirmDialog'
import {RichTextEditor} from './RichTextEditor'
import {BrandLoader} from './Loading'
import {lexicalToHtml,lexicalToPlainText} from '../../lib/rich-text'
import {WebsiteContentManager} from './WebsiteContentManager'

const inquiryStatuses:InquiryStatus[]=['new','reviewing','responded','closed']
const inquiryStatusLabel=(status:InquiryStatus)=>status==='new'?'New':status==='reviewing'?'Reviewing':status==='responded'?'Responded':'Closed'

export function Overview({overview,navigate}:{overview:OverviewData|null;navigate:(section:Section)=>void}){
 if(!overview)return <Empty title="Overview unavailable" description="Reload the dashboard to fetch live records."/>
 const {counts}=overview
 const stats=[
  {label:'Published posts',value:counts.published,section:'posts' as const,hint:'Live on the website'},
  {label:'Draft posts',value:counts.draft,section:'posts' as const,hint:'Not published'},
  {label:'Scheduled posts',value:counts.scheduled,section:'posts' as const,hint:'Queued for publication'},
  {label:'Total posts',value:counts.posts,section:'posts' as const,hint:'All records'},
  {label:'Categories',value:counts.categories,section:'categories' as const,hint:'Content taxonomy'},
  {label:'Media files',value:counts.media,section:'media' as const,hint:'Supabase storage'},
  {label:'Inquiries',value:counts.inquiries,section:'inquiries' as const,hint:'Incoming messages'},
  {label:'Unread messages',value:counts.unread,section:'inquiries' as const,hint:'Status: new'},
 ]
 return <>
  <div className="intro"><div><p className="eyebrow">LIVE CONTENT</p><h2>Overview</h2><p className="muted">Real counts and recent records loaded from the Rock Hub database.</p></div></div>
  <div className="stat-grid">{stats.map(item=><button className="stat-card" key={item.label} onClick={()=>navigate(item.section)}><span>{item.label}</span><strong>{item.value}</strong><small>{item.hint} →</small></button>)}</div>
  <div className="overview-grid">
   <section className="panel section-panel">
    <div className="panel-heading"><div><h3>Recent posts</h3><p className="muted">Latest updates across drafts, schedules, and published stories</p></div><button className="button quiet" onClick={()=>navigate('posts')}>Manage posts</button></div>
    {overview.recentPosts.length===0?<Empty title="No posts yet" description="Posts created in the admin will appear here."/>:<div className="table-wrap"><table><thead><tr><th>Title</th><th>Status</th><th>Updated</th></tr></thead><tbody>{overview.recentPosts.map(post=><tr key={post.id}><td><strong>{post.title}</strong><small>/{post.slug}</small></td><td><Status value={postStatus(post)}/></td><td>{formatDate(post.updatedAt)}</td></tr>)}</tbody></table></div>}
   </section>
   <section className="panel section-panel">
    <div className="panel-heading"><div><h3>Recent inquiries</h3><p className="muted">Most recently submitted contact requests</p></div><button className="button quiet" onClick={()=>navigate('inquiries')}>View inquiries</button></div>
    {overview.recentInquiries.length===0?<Empty title="No inquiries yet" description="Submitted public contact forms appear here."/>:<div className="table-wrap"><table><thead><tr><th>Contact</th><th>Subject</th><th>Received</th><th>Status</th></tr></thead><tbody>{overview.recentInquiries.map(item=><tr key={item.id}><td><strong>{item.name}</strong><small>{item.email}</small></td><td>{item.subject||item.service}</td><td>{formatDate(item.createdAt)}</td><td><Status value={item.status}/></td></tr>)}</tbody></table></div>}
   </section>
  </div>
  <div className="panel section-panel activity-note"><div><p className="eyebrow">ADMINISTRATIVE ACTIVITY</p><h3>Recent content activity</h3><p className="muted">The database records who last updated each post. A dedicated audit log is not configured, so recent updates are shown from live post records.</p></div></div>
 </>
}

export function PostsView({data,refresh,refreshCategories,notify,manageCategories}:{data:LoadedData;refresh:()=>Promise<void>;refreshCategories:()=>Promise<void>;notify:(message:string,kind?:Notice['kind'])=>void;manageCategories:()=>void}){
 const [editing,setEditing]=useState<Post|null|undefined>(undefined)
 const [preview,setPreview]=useState<Post|null>(null)
 const [deleting,setDeleting]=useState<Post|null>(null)
 const [busyId,setBusyId]=useState('')
 const [search,setSearch]=useState('')
 const [statusFilter,setStatusFilter]=useState<'all'|PostStatus>('all')
 const [categoryFilter,setCategoryFilter]=useState('')
 const [sort,setSort]=useState<'updated'|'created'|'published'|'title'>('updated')
 const rows=useMemo(()=>{
  const needle=search.trim().toLowerCase()
  return data.posts.filter(post=>{
   if(statusFilter!=='all'&&postStatus(post)!==statusFilter)return false
   if(categoryFilter&&relationId(post.category)!==categoryFilter)return false
   if(needle&&!`${post.title} ${post.slug} ${post.excerpt} ${post.author}`.toLowerCase().includes(needle))return false
   return true
  }).sort((a,b)=>{
   if(sort==='title')return a.title.localeCompare(b.title)
   if(sort==='created')return (b.createdAt||'').localeCompare(a.createdAt||'')
   if(sort==='published')return (b.publishedAt||'').localeCompare(a.publishedAt||'')
   return (b.updatedAt||'').localeCompare(a.updatedAt||'')
  })
 },[data.posts,search,statusFilter,categoryFilter,sort])
 async function quickStatus(post:Post,next:'published'|'draft'){
  if(busyId)return
  setBusyId(post.id)
  try{
   await payloadApi.update('posts',post.id,{_status:next,publishedAt:next==='published'?new Date().toISOString():null})
   notify(next==='published'?'Post published successfully.':'Post unpublished and saved as a draft.')
   await refresh()
  }catch(error){notify(error instanceof Error?error.message:'The post status could not be updated.','error')}
  finally{setBusyId('')}
 }
 async function remove(){if(!deleting)return;const post=deleting;setBusyId(post.id);try{await payloadApi.remove('posts',post.id);setDeleting(null);notify('Post deleted successfully.');await refresh()}catch(error){notify(error instanceof Error?error.message:'The post could not be deleted.','error')}finally{setBusyId('')}}
 async function openPreview(post:Post){setBusyId(post.id);try{setPreview(await payloadApi.getPost(post.id))}catch(error){notify(error instanceof Error?error.message:'The post preview could not be loaded.','error')}finally{setBusyId('')}}
 return <>
  <div className="intro"><div><p className="eyebrow">PUBLISHED AND DRAFT CONTENT</p><h2>Insights / Posts</h2><p className="muted">Create, edit, preview, publish, schedule, and delete posts. Changes persist through the Rock Hub backend.</p></div><button className="button primary" onClick={()=>setEditing(null)}>New post</button></div>
  <div className="filter-bar panel">
   <label>Search posts<input type="search" value={search} onChange={event=>setSearch(event.target.value)} placeholder="Title, slug, excerpt, or author"/></label>
   <label>Status<select value={statusFilter} onChange={event=>setStatusFilter(event.target.value as 'all'|PostStatus)}><option value="all">All statuses</option><option value="published">Published</option><option value="draft">Draft</option><option value="scheduled">Scheduled</option></select></label>
   <label>Category<select value={categoryFilter} onChange={event=>setCategoryFilter(event.target.value)}><option value="">All categories</option>{data.categories.map(category=><option key={category.id} value={category.id}>{category.name}</option>)}</select></label>
   <label>Sort by<select value={sort} onChange={event=>setSort(event.target.value as typeof sort)}><option value="updated">Last updated</option><option value="created">Newest created</option><option value="published">Publication date</option><option value="title">Title A–Z</option></select></label>
  </div>
  {data.posts.length===0?<Empty title="No posts found" description="Posts created through the admin will appear here."/>:rows.length===0?<Empty title="No matching posts" description="Adjust the search or filters to find posts."/>:
   <div className="panel table-wrap"><table><thead><tr><th>Title</th><th>Category</th><th>Status</th><th>Published</th><th>Updated</th><th>Actions</th></tr></thead><tbody>{rows.map(post=>{const state=postStatus(post);return <tr key={post.id}><td><strong>{post.title}</strong><small>/{post.slug}</small></td><td>{relationName(post.category)}</td><td><Status value={state}/></td><td>{formatDate(post.publishedAt)}</td><td>{formatDate(post.updatedAt)}</td><td><div className="row-actions"><button className="button quiet small" onClick={()=>setEditing(post)}>Edit</button><button className="button quiet small" onClick={()=>void openPreview(post)}>Preview</button><button className="button quiet small" disabled={busyId===post.id} onClick={()=>void quickStatus(post,state==='published'||state==='scheduled'?'draft':'published')}>{state==='draft'?'Publish':'Unpublish'}</button><button className="button danger small" disabled={busyId===post.id} onClick={()=>setDeleting(post)}>Delete</button></div></td></tr>})}</tbody></table></div>}
  {editing!==undefined&&<PostEditor post={editing} categories={data.categories} tags={data.tags} media={data.media} manageCategories={manageCategories} refreshCategories={refreshCategories} onMediaUploaded={(form,progress,key)=>payloadApi.upload(form,progress,key)} onExternalMediaAdded={(url,alt)=>payloadApi.addExternalMedia(url,alt)} onClose={()=>setEditing(undefined)} onSaved={async message=>{setEditing(undefined);notify(message);await refresh()}} onError={message=>notify(message,'error')}/>}
  {preview&&<PostPreview post={preview} onClose={()=>setPreview(null)}/>}
  {deleting&&<ConfirmDialog title="Delete this post?" message={<><p>Delete “{deleting.title}”? This removes the post record and its tag links. This action cannot be undone.</p></>} busy={busyId===deleting.id} onCancel={()=>setDeleting(null)} onConfirm={()=>void remove()}/>}
 </>
}

export function PostEditor({post,categories,tags,media,manageCategories,refreshCategories,onClose,onSaved,onError,onMediaUploaded,onExternalMediaAdded}:{post:Post|null;categories:Category[];tags:Tag[];media:Media[];manageCategories:()=>void;refreshCategories:()=>Promise<void>;onClose:()=>void;onSaved:(message:string)=>Promise<void>;onError:(message:string)=>void;onMediaUploaded:(form:FormData,progress:(percent:number,phase:'uploading'|'processing'|'retrying')=>void,key:string)=>Promise<Media>;onExternalMediaAdded:(url:string,alt:string)=>Promise<Media>}){
 const [full,setFull]=useState<Post|null>(post)
 const [loading,setLoading]=useState(Boolean(post))
 const [error,setError]=useState('')
 useEffect(()=>{
  if(!post){setFull(null);setLoading(false);setError('');return}
  let active=true
  setFull(null);setLoading(true);setError('')
  payloadApi.getPost(post.id).then(item=>{if(active)setFull(item)}).catch(reason=>{if(active)setError(reason instanceof Error?reason.message:'Could not load the saved post content.')}).finally(()=>{if(active)setLoading(false)})
  return()=>{active=false}
 },[post])
 return <div className="modal-backdrop"><div className="panel modal post-editor-modal" role="dialog" aria-modal="true" aria-labelledby="post-editor-title">
  <div className="panel-heading"><div><p className="eyebrow">{post?'EDIT POST':'NEW POST'}</p><h3 id="post-editor-title">{post?post.title:'Create a post'}</h3></div><button type="button" className="button quiet" onClick={onClose}>Close</button></div>
  {loading?<BrandLoader compact label="Loading saved post content…"/>:error?<div className="alert error" role="alert"><strong>Could not load this post.</strong><span>{error}</span><button type="button" className="button quiet" onClick={onClose}>Close</button></div>:<PostForm key={full?.id??'new'} post={full} categories={categories} tags={tags} media={media} manageCategories={manageCategories} refreshCategories={refreshCategories} onClose={onClose} onSaved={onSaved} onError={onError} onMediaUploaded={onMediaUploaded} onExternalMediaAdded={onExternalMediaAdded}/>}
 </div></div>
}

function localDateTime(value?:string|null){if(!value)return '';const date=new Date(value);if(Number.isNaN(date.getTime()))return '';return new Date(date.getTime()-date.getTimezoneOffset()*60000).toISOString().slice(0,16)}

function PostForm({post,categories,tags,media,manageCategories,refreshCategories,onClose,onSaved,onError,onMediaUploaded,onExternalMediaAdded}:{post:Post|null;categories:Category[];tags:Tag[];media:Media[];manageCategories:()=>void;refreshCategories:()=>Promise<void>;onClose:()=>void;onSaved:(message:string)=>Promise<void>;onError:(message:string)=>void;onMediaUploaded:(form:FormData,progress:(percent:number,phase:'uploading'|'processing'|'retrying')=>void,key:string)=>Promise<Media>;onExternalMediaAdded:(url:string,alt:string)=>Promise<Media>}){
 const [title,setTitle]=useState(post?.title||'')
 const [slug,setSlug]=useState(post?.slug||'')
 const [slugTouched,setSlugTouched]=useState(Boolean(post))
 const [excerpt,setExcerpt]=useState(post?.excerpt||'')
 const [author,setAuthor]=useState(post?.author||'')
 const [category,setCategory]=useState(relationId(post?.category||null))
 const [image,setImage]=useState(relationId(post?.featuredImage||null))
 const [selectedTags,setSelectedTags]=useState((post?.tags||[]).map(tag=>relationId(tag)))
 const [status,setStatus]=useState<'draft'|'published'>(post?._status||'draft')
 const [publishedAt,setPublishedAt]=useState(localDateTime(post?.publishedAt))
 const [seoTitle,setSeoTitle]=useState(post?.seo?.title||'')
 const [seoDescription,setSeoDescription]=useState(post?.seo?.description||'')
 const [destination,setDestination]=useState(post?.destination??'both')
 const [bodyContent,setBodyContent]=useState<unknown>(post?.content??null)
 const [bodyDirty,setBodyDirty]=useState(false)
 const [showNewCategory,setShowNewCategory]=useState(false)
 const [newCategory,setNewCategory]=useState('')
 const [newCategoryDescription,setNewCategoryDescription]=useState('')
 const [categoryBusy,setCategoryBusy]=useState(false)
 const [busy,setBusy]=useState(false)
 const [previewOpen,setPreviewOpen]=useState(false)
 async function createCategory(){if(!newCategory.trim()||categoryBusy)return;setCategoryBusy(true);try{const created=await payloadApi.create<Category>('blog-categories',{name:newCategory.trim(),slug:slugify(newCategory),description:newCategoryDescription.trim()});setCategory(created.id);setNewCategory('');setNewCategoryDescription('');setShowNewCategory(false);await refreshCategories()}catch(error){onError(error instanceof Error?error.message:'The category could not be created.')}finally{setCategoryBusy(false)}}
 async function save(event:FormEvent){
  event.preventDefault();if(busy)return
  if(!category){onError('Choose a category for this post.');return}
  if(!image){onError('Choose a featured image before saving this post.');return}
  const useBody=!post||bodyDirty
  const content=bodyContent
  if(useBody&&!lexicalToPlainText(content).trim()){onError('Add the post body before saving this post.');return}
  setBusy(true)
  const doc:Record<string,unknown>={title:title.trim(),slug:slugify(slug||title||'post'),excerpt:excerpt.trim(),author:author.trim(),category,featuredImage:image,tags:selectedTags,_status:status,publishedAt:publishedAt?new Date(publishedAt).toISOString():null,seo:{title:seoTitle.trim(),description:seoDescription.trim()},destination}
  if(useBody)doc.content=content
  try{
   if(post)await payloadApi.update('posts',post.id,doc);else await payloadApi.create('posts',doc)
   const scheduled=status==='published'&&publishedAt&&new Date(publishedAt).getTime()>Date.now()
   const action=status==='draft'?'saved as a draft':scheduled?'scheduled for publication':'published'
   await onSaved(`${post?'Post updated':'Post created'} and ${action}.`)
  }catch(error){onError(error instanceof Error?error.message:'The post could not be saved.')}finally{setBusy(false)}
 }
 const previewPost:Post={id:post?.id||'preview',title:title||'Untitled post',slug:slug||slugify(title||'untitled'),excerpt,author,category:categories.find(item=>item.id===category)||null,featuredImage:media.find(item=>item.id===image)||null,_status:status,publishedAt:publishedAt?new Date(publishedAt).toISOString():null,createdAt:post?.createdAt||null,updatedAt:post?.updatedAt||'',content:(bodyDirty||!post?bodyContent:post?.content),seo:{title:seoTitle,description:seoDescription},tags:selectedTags.map(id=>tags.find(tag=>tag.id===id)||null).filter((tag):tag is Tag=>Boolean(tag)),destination}
 return <>
  <form className="post-form" onSubmit={event=>void save(event)}>
   <section className="editor-section"><h4>Basic information</h4>
    <label>Title<input required maxLength={180} value={title} onChange={event=>{setTitle(event.target.value);if(!slugTouched)setSlug(slugify(event.target.value))}}/></label>
    <label>Slug<input required maxLength={190} pattern="[a-z0-9]+(?:-[a-z0-9]+)*" value={slug} onChange={event=>{setSlug(event.target.value);setSlugTouched(true)}}/><small className="hint">Used in the public URL. Lowercase letters, numbers, and hyphens.</small></label>
    <label>Excerpt<textarea required maxLength={320} rows={3} value={excerpt} onChange={event=>setExcerpt(event.target.value)}/></label>
    <label>Author<input required maxLength={100} value={author} onChange={event=>setAuthor(event.target.value)}/></label>
   </section>
   <section className="editor-section"><h4>Classification</h4>
    <div className="form-grid">
     <div>
      <CategorySelector categories={categories} value={category} onChange={setCategory} onManage={manageCategories} onCreate={()=>setShowNewCategory(value=>!value)}/>
      {showNewCategory&&<div className="category-create-inline"><label>New category name<input maxLength={70} required value={newCategory} onChange={event=>setNewCategory(event.target.value)} placeholder="Category name"/></label><label>Description<input maxLength={280} value={newCategoryDescription} onChange={event=>setNewCategoryDescription(event.target.value)} placeholder="Optional"/></label><button type="button" className="button primary small" disabled={!newCategory.trim()||categoryBusy} onClick={()=>void createCategory()}>{categoryBusy?'Creating…':'Create and select category'}</button></div>}
     </div>
     <label>Publication destination<select value={destination} onChange={event=>setDestination(event.target.value as 'blog'|'insights'|'both')}><option value="insights">Insights</option><option value="blog">Blog</option><option value="both">Blog &amp; Insights</option></select><small className="hint">Controls the public section where this post appears.</small></label>
    </div>
    <fieldset className="tag-select"><legend>Tags</legend>{tags.length?tags.map(tag=><label key={tag.id}><input type="checkbox" checked={selectedTags.includes(tag.id)} onChange={event=>setSelectedTags(current=>event.target.checked?[...current,tag.id]:current.filter(id=>id!==tag.id))}/>{tag.name}</label>):<small>Create tags in the Tags section, then assign them here.</small>}</fieldset>
   </section>
   <section className="editor-section"><h4>Featured image</h4><ImagePicker media={media} selectedId={image} onSelect={setImage} onUpload={onMediaUploaded} onAddExternal={onExternalMediaAdded}/></section>
   <section className="editor-section"><h4>Article body</h4><RichTextEditor key={post?.id||'new'} initialContent={post?.content??null} onChange={content=>{setBodyContent(content);setBodyDirty(true)}}/><small className="hint">Formatting is saved as rich text. Existing content is loaded from the database and only replaced when you edit it.</small></section>
   <section className="editor-section"><h4>Publishing</h4>
    <div className="form-grid">
     <label>Status<select value={status} onChange={event=>setStatus(event.target.value as 'draft'|'published')}><option value="draft">Draft</option><option value="published">Published</option></select></label>
     <label>Publication date<input type="datetime-local" value={publishedAt} onChange={event=>setPublishedAt(event.target.value)}/><small className="hint">Leave empty to publish immediately. A future date schedules the post.</small></label>
    </div>
    <label>SEO title<input maxLength={180} value={seoTitle} onChange={event=>setSeoTitle(event.target.value)} placeholder="Defaults to the post title"/></label>
    <label>SEO description<textarea rows={2} maxLength={320} value={seoDescription} onChange={event=>setSeoDescription(event.target.value)} placeholder="Defaults to the excerpt"/></label>
   </section>
   <div className="modal-actions"><button type="button" className="button quiet" onClick={()=>setPreviewOpen(true)}>Preview</button><button type="button" className="button quiet" onClick={onClose}>Cancel</button><button type="submit" className="button primary" disabled={busy}>{busy?'Saving…':post?'Save changes':'Create post'}</button></div>
  </form>
  {previewOpen&&<PostPreview post={previewPost} onClose={()=>setPreviewOpen(false)}/>}
 </>
}

export function PostPreview({post,onClose}:{post:Post;onClose:()=>void}){
 const image=typeof post.featuredImage==='object'?post.featuredImage:null
 return <div className="modal-backdrop" role="presentation" onMouseDown={event=>{if(event.target===event.currentTarget)onClose()}}>
  <article className="panel modal post-preview" role="dialog" aria-modal="true" aria-labelledby="preview-title">
   <div className="panel-heading"><div><p className="eyebrow">POST PREVIEW</p><h3 id="preview-title">{post.title||'Untitled post'}</h3></div><button type="button" className="button quiet" onClick={onClose}>Close preview</button></div>
   <div className="post-preview-meta"><span>{relationName(post.category)}</span><span>{post.author||'Unknown author'}</span><span>{post.publishedAt?formatDateTime(post.publishedAt):'No publication date'}</span><Status value={postStatus(post)}/></div>
   {post.excerpt&&<p className="post-preview-excerpt">{post.excerpt}</p>}
   {image?.url&&<img className="post-preview-image" src={image.url} alt={image.alt||''}/>}
   {lexicalToPlainText(post.content)?<div className="post-preview-body" dangerouslySetInnerHTML={{__html:lexicalToHtml(post.content)}}/>:<p className="muted">No body content yet.</p>}
   <p className="hint">This is an administrator preview. Drafts and scheduled posts stay hidden from the public website until they are published.</p>
  </article>
 </div>
}

export function CategorySelector({categories,value,onChange,onManage,onCreate}:{categories:Category[];value:string;onChange:(value:string)=>void;onManage:()=>void;onCreate:()=>void}){return <div className="category-field"><label>Post category<select required value={value} onChange={event=>onChange(event.target.value)}><option value="">{categories.length?'Choose a category':'No categories available'}</option>{categories.map(category=><option key={category.id} value={category.id}>{category.name}</option>)}</select></label><small className="hint">{value?`Selected: ${categories.find(item=>item.id===value)?.name||'Category unavailable'}`:'Required. Choose an existing category or create one.'}</small><div className="row-actions"><button type="button" className="button quiet small" onClick={onCreate}>Add category</button><button type="button" className="button quiet small" onClick={onManage}>Open category manager</button></div></div>}

export function CategoriesView({data,refresh,notify}:{data:LoadedData;refresh:()=>Promise<void>;notify:(message:string,kind?:Notice['kind'])=>void}){
 const [name,setName]=useState('');const [description,setDescription]=useState('');const [busy,setBusy]=useState(false);const [editing,setEditing]=useState<Category|null>(null);const [deleting,setDeleting]=useState<Category|null>(null);const [deleteBusy,setDeleteBusy]=useState(false);const [search,setSearch]=useState('')
 const countFor=(id:string)=>data.posts.filter(post=>relationId(post.category)===id).length
 const postsFor=(id:string)=>data.posts.filter(post=>relationId(post.category)===id)
 async function create(event:FormEvent){event.preventDefault();if(busy)return;setBusy(true);try{await payloadApi.create('blog-categories',{name:name.trim(),slug:slugify(name),description:description.trim()});setName('');setDescription('');notify('Category created successfully.');await refresh()}catch(error){notify(error instanceof Error?error.message:'The category could not be created.','error')}finally{setBusy(false)}}
 async function saveEdit(event:FormEvent){event.preventDefault();if(!editing||busy)return;setBusy(true);try{await payloadApi.update('blog-categories',editing.id,{name:editing.name.trim(),slug:slugify(editing.slug||editing.name),description:editing.description||''});setEditing(null);notify('Category updated successfully.');await refresh()}catch(error){notify(error instanceof Error?error.message:'The category could not be updated.','error')}finally{setBusy(false)}}
 async function remove(){if(!deleting)return;setDeleteBusy(true);try{await payloadApi.remove('blog-categories',deleting.id);notify('Category deleted successfully.');setDeleting(null);await refresh()}catch(error){notify(error instanceof Error?error.message:'The category could not be deleted.','error')}finally{setDeleteBusy(false)}}
 const visible=data.categories.filter(item=>`${item.name} ${item.slug} ${item.description||''}`.toLowerCase().includes(search.toLowerCase()))
 return <>
  <div className="intro"><div><p className="eyebrow">CONTENT TAXONOMY</p><h2>Blog categories</h2><p className="muted">Manage categories without changing existing IDs or post relationships.</p></div></div>
  <form className="panel inline-form" onSubmit={event=>void create(event)}><label>New category<input required maxLength={70} value={name} onChange={event=>setName(event.target.value)} placeholder="Category name"/></label><label>Description<input maxLength={280} value={description} onChange={event=>setDescription(event.target.value)} placeholder="Optional description"/></label><button className="button primary" disabled={busy}>{busy?'Saving…':'Add category'}</button></form>
  <label className="search-field">Search categories<input type="search" value={search} onChange={event=>setSearch(event.target.value)} placeholder="Name, slug, or description"/></label>
  {visible.length===0?<Empty title="No matching categories" description="Create a category or adjust your search."/>:<div className="panel table-wrap"><table><thead><tr><th>Name</th><th>Slug</th><th>Posts</th><th>Description</th><th>Actions</th></tr></thead><tbody>{visible.map(item=>{const count=countFor(item.id);return <tr key={item.id}><td><strong>{item.name}</strong></td><td>{item.slug}</td><td>{count===0?<span className="muted">Unused</span>:<details className="relation-details"><summary>{count} post{count===1?'':'s'}</summary><ul>{postsFor(item.id).slice(0,8).map(post=><li key={post.id}>{post.title}</li>)}{count>8&&<li>+{count-8} more</li>}</ul></details>}</td><td>{item.description||'—'}</td><td className="row-actions"><button className="button quiet small" onClick={()=>setEditing({...item})}>Edit</button><button className="button danger small" disabled={count>0} title={count>0?'Move or remove posts in this category first':undefined} onClick={()=>setDeleting(item)}>Delete</button></td></tr>})}</tbody></table></div>}
  {editing&&<div className="modal-backdrop"><form className="panel modal compact-modal" onSubmit={event=>void saveEdit(event)}><div className="panel-heading"><div><p className="eyebrow">EDIT CATEGORY</p><h3>{editing.name}</h3></div><button type="button" className="button quiet" onClick={()=>setEditing(null)}>Close</button></div><label>Name<input required maxLength={70} value={editing.name} onChange={event=>setEditing({...editing,name:event.target.value})}/></label><label>Slug<input required maxLength={90} value={editing.slug} onChange={event=>setEditing({...editing,slug:event.target.value})}/></label><label>Description<textarea maxLength={280} value={editing.description||''} onChange={event=>setEditing({...editing,description:event.target.value})}/></label><div className="modal-actions"><button type="button" className="button quiet" onClick={()=>setEditing(null)}>Cancel</button><button className="button primary" disabled={busy}>{busy?'Saving…':'Save changes'}</button></div></form></div>}
  {deleting&&<ConfirmDialog title="Delete this category?" message={<p>Delete “{deleting.name}”? No posts are using this category.</p>} busy={deleteBusy} onCancel={()=>setDeleting(null)} onConfirm={()=>void remove()}/>}
 </>
}

export function TagsView({tags,posts,refresh,notify}:{tags:Tag[];posts:Post[];refresh:()=>Promise<void>;notify:(message:string,kind?:Notice['kind'])=>void}){
 const [name,setName]=useState('');const [search,setSearch]=useState('');const [editing,setEditing]=useState<Tag|null>(null);const [deleting,setDeleting]=useState<Tag|null>(null);const [busy,setBusy]=useState(false);const [deleteBusy,setDeleteBusy]=useState(false)
 const usage=(id:string)=>posts.filter(post=>(post.tags||[]).some(tag=>relationId(tag)===id)).length
 async function create(event:FormEvent){event.preventDefault();if(busy)return;setBusy(true);try{await payloadApi.create('tags',{name:name.trim()});setName('');notify('Tag created successfully.');await refresh()}catch(error){notify(error instanceof Error?error.message:'The tag could not be created.','error')}finally{setBusy(false)}}
 async function save(event:FormEvent){event.preventDefault();if(!editing||busy)return;setBusy(true);try{await payloadApi.update('tags',editing.id,{name:editing.name.trim()});setEditing(null);notify('Tag updated successfully.');await refresh()}catch(error){notify(error instanceof Error?error.message:'The tag could not be updated.','error')}finally{setBusy(false)}}
 async function remove(){if(!deleting)return;setDeleteBusy(true);try{await payloadApi.remove('tags',deleting.id);notify('Tag deleted successfully.');setDeleting(null);await refresh()}catch(error){notify(error instanceof Error?error.message:'The tag could not be deleted.','error')}finally{setDeleteBusy(false)}}
 const visible=tags.filter(tag=>tag.name.toLowerCase().includes(search.toLowerCase()))
 return <>
  <div className="intro"><div><p className="eyebrow">CONTENT TAXONOMY</p><h2>Tags</h2><p className="muted">Manage tags used by posts and media. Existing tag relationships are preserved.</p></div></div>
  <form className="panel inline-form" onSubmit={event=>void create(event)}><label>New tag<input required maxLength={120} value={name} onChange={event=>setName(event.target.value)} placeholder="Tag name"/></label><button className="button primary" disabled={busy}>{busy?'Saving…':'Add tag'}</button></form>
  <label className="search-field">Search tags<input type="search" value={search} onChange={event=>setSearch(event.target.value)} placeholder="Tag name"/></label>
  {visible.length===0?<Empty title="No tags found" description="Create a tag or adjust your search."/>:<div className="panel table-wrap"><table><thead><tr><th>Name</th><th>Used in posts</th><th>ID</th><th>Actions</th></tr></thead><tbody>{visible.map(tag=>{const count=usage(tag.id);return <tr key={tag.id}><td><strong>{tag.name}</strong></td><td>{count}</td><td><small>{tag.id}</small></td><td className="row-actions"><button className="button quiet small" onClick={()=>setEditing({...tag})}>Edit</button><button className="button danger small" disabled={count>0} title={count>0?'Remove this tag from posts before deleting it':undefined} onClick={()=>setDeleting(tag)}>Delete</button></td></tr>})}</tbody></table></div>}
  {editing&&<div className="modal-backdrop"><form className="panel modal compact-modal" onSubmit={event=>void save(event)}><div className="panel-heading"><h3>Edit tag</h3><button type="button" className="button quiet" onClick={()=>setEditing(null)}>Close</button></div><label>Name<input required maxLength={120} value={editing.name} onChange={event=>setEditing({...editing,name:event.target.value})}/></label><div className="modal-actions"><button type="button" className="button quiet" onClick={()=>setEditing(null)}>Cancel</button><button className="button primary" disabled={busy}>{busy?'Saving…':'Save changes'}</button></div></form></div>}
  {deleting&&<ConfirmDialog title="Delete this tag?" message={<p>Delete “{deleting.name}”? No posts are using this tag.</p>} busy={deleteBusy} onCancel={()=>setDeleting(null)} onConfirm={()=>void remove()}/>}
 </>
}

export function MediaView({media,folders,posts,refresh,notify}:{media:Media[];folders:Folder[];posts:Post[];refresh:()=>Promise<void>;notify:(message:string,kind?:Notice['kind'])=>void}){
 const [file,setFile]=useState<File|null>(null);const [alt,setAlt]=useState('');const [busy,setBusy]=useState(false);const [uploadProgress,setUploadProgress]=useState(0);const [uploadPhase,setUploadPhase]=useState<'idle'|'preparing'|'uploading'|'processing'|'retrying'|'complete'|'failed'>('idle');const uploadIdentity=useRef<{file:File;key:string}|null>(null);const [search,setSearch]=useState('');const [folder,setFolder]=useState('');const [type,setType]=useState('');const [editing,setEditing]=useState<Media|null>(null);const [preview,setPreview]=useState<Media|null>(null);const [deleting,setDeleting]=useState<Media|null>(null);const [deleteBusy,setDeleteBusy]=useState(false);const [folderName,setFolderName]=useState('')
 const usage=(id:string)=>posts.filter(post=>relationId(post.featuredImage)===id).length
 const types=Array.from(new Set(media.map(item=>item.mimeType).filter((item):item is string=>Boolean(item))))
 async function upload(event:FormEvent){event.preventDefault();if(!file||busy)return;const body=new FormData();body.set('alt',alt.trim());body.set('file',file);const identity=uploadIdentity.current?.file===file?uploadIdentity.current:{file,key:crypto.randomUUID()};uploadIdentity.current=identity;setBusy(true);setUploadPhase('preparing');setUploadProgress(0);try{await new Promise<void>(resolve=>requestAnimationFrame(()=>resolve()));setUploadPhase('uploading');await payloadApi.upload(body,(percent,phase)=>{setUploadProgress(percent);setUploadPhase(phase)},identity.key);setUploadProgress(100);setUploadPhase('complete');setFile(null);setAlt('');uploadIdentity.current=null;notify('Media uploaded successfully.');await new Promise(resolve=>window.setTimeout(resolve,500));await refresh()}catch(error){setUploadPhase('failed');notify(error instanceof Error?error.message:'The media upload failed.','error')}finally{setBusy(false)}}
 async function saveMedia(event:FormEvent){event.preventDefault();if(!editing||busy)return;setBusy(true);try{await payloadApi.update('media',editing.id,{alt:editing.alt,folderId:editing.folderId||null});setEditing(null);notify('Media details updated successfully.');await refresh()}catch(error){notify(error instanceof Error?error.message:'The media details could not be updated.','error')}finally{setBusy(false)}}
 async function remove(){if(!deleting)return;setDeleteBusy(true);try{await payloadApi.remove('media',deleting.id);notify('Media deleted successfully.');setDeleting(null);await refresh()}catch(error){notify(error instanceof Error?error.message:'The media file could not be deleted.','error')}finally{setDeleteBusy(false)}}
 async function createFolder(event:FormEvent){event.preventDefault();if(!folderName.trim())return;try{await payloadApi.create('folders',{name:folderName.trim()});setFolderName('');notify('Folder created successfully.');await refresh()}catch(error){notify(error instanceof Error?error.message:'The folder could not be created.','error')}}
 const filtered=useMemo(()=>media.filter(item=>(!folder||item.folderId===folder)&&(!type||item.mimeType===type)&&`${item.filename||''} ${item.alt}`.toLowerCase().includes(search.toLowerCase())),[media,folder,type,search])
 return <>
  <div className="intro"><div><p className="eyebrow">BACKEND STORAGE</p><h2>Media library</h2><p className="muted">Browse, upload, organize, preview, and update shared media stored in Supabase.</p></div></div>
  <form className="panel inline-form upload-form" onSubmit={event=>void upload(event)}><label>Image description<input required maxLength={500} value={alt} onChange={event=>setAlt(event.target.value)} placeholder="Describe the image"/></label><label>Image file<input required type="file" accept="image/jpeg,image/png,image/webp,image/avif" onChange={event=>{const next=event.target.files?.[0]||null;if(uploadIdentity.current?.file!==next)uploadIdentity.current=null;setFile(next);setUploadPhase('idle')}}/><small className="hint">JPEG, PNG, WebP, or AVIF · 5 MB maximum</small></label><button type="submit" className="button primary" disabled={busy||!file}>{busy?'Uploading…':uploadPhase==='failed'?'Retry image upload':'Upload image'}</button></form>
  {uploadPhase!=='idle'&&<div className={`upload-progress panel ${uploadPhase==='failed'?'failed':''}`} role={uploadPhase==='failed'?'alert':'status'}>{uploadPhase!=='failed'&&<progress max={100} value={uploadProgress}/>}<span>{uploadPhase==='preparing'?'Preparing image…':uploadPhase==='uploading'?'Uploading image… '+uploadProgress+'%':uploadPhase==='processing'?'Image sent. Processing and saving…':uploadPhase==='retrying'?'Connection interrupted. Retrying safely…':uploadPhase==='complete'?'Upload complete.':'Upload failed.'}</span></div>}
  <form className="panel inline-form folder-form" onSubmit={event=>void createFolder(event)}><label>Create media folder<input maxLength={120} required value={folderName} onChange={event=>setFolderName(event.target.value)} placeholder="Folder name"/></label><button className="button quiet">Add folder</button></form>
  <div className="media-filters"><label>Search media<input type="search" value={search} onChange={event=>setSearch(event.target.value)} placeholder="Filename or description"/></label><label>Filter by folder<select value={folder} onChange={event=>setFolder(event.target.value)}><option value="">All folders</option>{folders.map(item=><option key={item.id} value={item.id}>{item.name}</option>)}</select></label><label>Filter by type<select value={type} onChange={event=>setType(event.target.value)}><option value="">All types</option>{types.map(item=><option key={item} value={item}>{item}</option>)}</select></label></div>
  {filtered.length===0?<Empty title="No media found" description={media.length===0?'Upload an image to build the media library.':'Adjust the search, folder, or type filters.'}/>:<div className="media-grid">{filtered.map(item=>{const usedBy=usage(item.id);return <article className="panel media-card" key={item.id}>{item.url?<button type="button" className="media-preview-button" onClick={()=>setPreview(item)} title="Preview image"><img src={item.url} alt={item.alt} loading="lazy"/></button>:<div className="image-missing">No preview</div>}<div><strong>{item.alt}</strong><small>{item.filename||item.id}</small><small>{item.width&&item.height?`${item.width} × ${item.height}`:''}{item.filesize?` · ${(item.filesize/1024).toFixed(0)} KB`:item.mimeType||''}</small><small>{folders.find(folderItem=>folderItem.id===item.folderId)?.name||'Unfiled'} · {usedBy>0?`Used by ${usedBy} post${usedBy===1?'':'s'}`:'Unused'}</small><div className="row-actions"><button className="button quiet small" onClick={()=>setPreview(item)}>Preview</button><button className="button quiet small" onClick={()=>setEditing({...item})}>Edit</button><button className="button danger small" disabled={usedBy>0} title={usedBy>0?'Remove this image from posts before deleting it':undefined} onClick={()=>setDeleting(item)}>Delete</button></div></div></article>})}</div>}
  {editing&&<div className="modal-backdrop"><form className="panel modal compact-modal" onSubmit={event=>void saveMedia(event)}><div className="panel-heading"><h3>Edit media details</h3><button type="button" className="button quiet" onClick={()=>setEditing(null)}>Close</button></div><label>Description<input required maxLength={500} value={editing.alt} onChange={event=>setEditing({...editing,alt:event.target.value})}/></label><label>Folder<select value={editing.folderId||''} onChange={event=>setEditing({...editing,folderId:event.target.value||null})}><option value="">No folder</option>{folders.map(item=><option key={item.id} value={item.id}>{item.name}</option>)}</select></label><div className="modal-actions"><button type="button" className="button quiet" onClick={()=>setEditing(null)}>Cancel</button><button className="button primary" disabled={busy}>{busy?'Saving…':'Save changes'}</button></div></form></div>}
  {preview&&<div className="modal-backdrop" role="presentation" onMouseDown={event=>{if(event.target===event.currentTarget)setPreview(null)}}><section className="panel modal media-preview-modal" role="dialog" aria-modal="true"><div className="panel-heading"><div><p className="eyebrow">MEDIA PREVIEW</p><h3>{preview.filename||preview.alt}</h3></div><button type="button" className="button quiet" onClick={()=>setPreview(null)}>Close</button></div>{preview.url?<img className="media-preview-image" src={preview.url} alt={preview.alt}/>:<div className="image-missing">No preview</div>}<dl className="media-meta"><div><dt>Description</dt><dd>{preview.alt}</dd></div><div><dt>File</dt><dd>{preview.filename||'—'}</dd></div><div><dt>Type</dt><dd>{preview.mimeType||'—'}</dd></div><div><dt>Dimensions</dt><dd>{preview.width&&preview.height?`${preview.width} × ${preview.height}`:'—'}</dd></div><div><dt>Size</dt><dd>{preview.filesize?`${(preview.filesize/1024).toFixed(0)} KB`:'—'}</dd></div><div><dt>Used by</dt><dd>{usage(preview.id)} post(s)</dd></div></dl></section></div>}
  {deleting&&<ConfirmDialog title="Delete this media file?" message={<p>Delete “{deleting.filename||deleting.alt}”? This removes the stored image from Supabase Storage and cannot be undone.</p>} busy={deleteBusy} onCancel={()=>setDeleting(null)} onConfirm={()=>void remove()}/>}
 </>
}

export function InquiriesView({inquiries,refresh,notify}:{inquiries:Inquiry[];refresh:()=>Promise<void>;notify:(message:string,kind?:Notice['kind'])=>void}){
 const [search,setSearch]=useState('');const [statusFilter,setStatusFilter]=useState<'all'|InquiryStatus>('all');const [selected,setSelected]=useState<Inquiry|null>(null);const [deleting,setDeleting]=useState<Inquiry|null>(null);const [busyId,setBusyId]=useState('')
 const filtered=useMemo(()=>{const needle=search.trim().toLowerCase();return inquiries.filter(item=>(statusFilter==='all'||item.status===statusFilter)&&(!needle||`${item.name} ${item.email} ${item.subject||''} ${item.service} ${item.organization}`.toLowerCase().includes(needle))).sort((a,b)=>(b.createdAt||'').localeCompare(a.createdAt||''))},[inquiries,search,statusFilter])
 async function setStatus(inquiry:Inquiry,status:InquiryStatus,message?:string){if(busyId)return;setBusyId(inquiry.id);try{const updated=await payloadApi.update<Inquiry>('inquiries',inquiry.id,{status});setSelected(current=>current&&current.id===inquiry.id?{...current,...updated}:current);notify(message||'Message status updated successfully.');await refresh()}catch(error){notify(error instanceof Error?error.message:'The message could not be updated.','error')}finally{setBusyId('')}}
 async function remove(){if(!deleting)return;setBusyId(deleting.id);try{await payloadApi.remove('inquiries',deleting.id);setDeleting(null);setSelected(null);notify('Message deleted successfully.');await refresh()}catch(error){notify(error instanceof Error?error.message:'The message could not be deleted.','error')}finally{setBusyId('')}}
 return <>
  <div className="intro"><div><p className="eyebrow">PRIVATE INQUIRY RECORDS</p><h2>Contact inquiries</h2><p className="muted">Read, respond to, mark, and manage messages submitted through the public website. Only administrators can access these records.</p></div></div>
  <div className="filter-bar panel"><label>Search messages<input type="search" value={search} onChange={event=>setSearch(event.target.value)} placeholder="Name, email, subject, or organization"/></label><label>Filter by status<select value={statusFilter} onChange={event=>setStatusFilter(event.target.value as 'all'|InquiryStatus)}><option value="all">All messages</option>{inquiryStatuses.map(status=><option key={status} value={status}>{inquiryStatusLabel(status)}</option>)}</select></label></div>
  {inquiries.length===0?<Empty title="No inquiries" description="New submissions from the public website will appear here."/>:filtered.length===0?<Empty title="No matching messages" description="Adjust the search or status filter."/>:<div className="panel table-wrap"><table><thead><tr><th>Contact</th><th>Organization</th><th>Message</th><th>Received</th><th>Status</th><th>Actions</th></tr></thead><tbody>{filtered.map(item=><tr key={item.id} className={item.status==='new'?'unread-row':''}><td><strong>{item.name}</strong><small><a href={`mailto:${item.email}`}>{item.email}</a></small></td><td>{item.organization}</td><td><strong>{item.subject||item.service}</strong><small className="message-preview">{item.message}</small></td><td>{formatDate(item.createdAt)}</td><td><select aria-label={`Status for ${item.name}`} value={item.status} disabled={busyId===item.id} onChange={event=>void setStatus(item,event.target.value as InquiryStatus)}>{inquiryStatuses.map(status=><option key={status} value={status}>{inquiryStatusLabel(status)}</option>)}</select></td><td><div className="row-actions"><button className="button quiet small" onClick={()=>setSelected(item)}>Open</button><button className="button danger small" disabled={busyId===item.id} onClick={()=>setDeleting(item)}>Delete</button></div></td></tr>)}</tbody></table></div>}
  {selected&&<div className="modal-backdrop" role="presentation" onMouseDown={event=>{if(event.target===event.currentTarget)setSelected(null)}}><section className="panel modal inquiry-detail" role="dialog" aria-modal="true" aria-labelledby="inquiry-title"><div className="panel-heading"><div><p className="eyebrow">INQUIRY DETAILS</p><h3 id="inquiry-title">{selected.subject||selected.service}</h3></div><button type="button" className="button quiet" onClick={()=>setSelected(null)}>Close</button></div><div className="inquiry-meta"><div><span>From</span><strong>{selected.name}</strong><a href={`mailto:${selected.email}`}>{selected.email}</a></div><div><span>Organization</span><strong>{selected.organization}</strong>{selected.phone&&<a href={`tel:${selected.phone}`}>{selected.phone}</a>}</div><div><span>Service</span><strong>{selected.service}</strong></div><div><span>Received</span><strong>{formatDateTime(selected.createdAt)}</strong>{selected.updatedAt&&<small>Updated {formatDateTime(selected.updatedAt)}</small>}</div></div><div className="inquiry-message"><p className="eyebrow">MESSAGE</p><p>{selected.message}</p></div><div className="inquiry-actions"><label>Status<select value={selected.status} disabled={busyId===selected.id} onChange={event=>void setStatus(selected,event.target.value as InquiryStatus)}>{inquiryStatuses.map(status=><option key={status} value={status}>{inquiryStatusLabel(status)}</option>)}</select></label><button type="button" className="button primary" disabled={busyId===selected.id} onClick={()=>void setStatus(selected,selected.status==='new'?'reviewing':'new',selected.status==='new'?'Message marked as read.':'Message marked as unread.')}>{selected.status==='new'?'Mark as read':'Mark as unread'}</button><button type="button" className="button danger" disabled={busyId===selected.id} onClick={()=>setDeleting(selected)}>Delete message</button></div></section></div>}
  {deleting&&<ConfirmDialog title="Delete this message?" message={<p>Delete the inquiry from “{deleting.name}”? This permanently removes the message from the database.</p>} busy={busyId===deleting.id} onCancel={()=>setDeleting(null)} onConfirm={()=>void remove()}/>}
 </>
}

export function AccountView({user,notify}:{user:AdminUser;notify:(message:string,kind?:Notice["kind"])=>void}){
 const [email,setEmail]=useState(user.email||'')
 const [emailPassword,setEmailPassword]=useState('')
 const [newPassword,setNewPassword]=useState('')
 const [currentPassword,setCurrentPassword]=useState('')
 const [confirmPassword,setConfirmPassword]=useState('')
 const [emailBusy,setEmailBusy]=useState(false)
 const [passwordBusy,setPasswordBusy]=useState(false)
 const [show,setShow]=useState(false)
 const [error,setError]=useState('')
 const [success,setSuccess]=useState('')
 async function changeEmail(event:FormEvent){event.preventDefault();setError('');setSuccess('');setEmailBusy(true);try{await payloadApi.updateAdminEmail(email.trim(),emailPassword);setEmailPassword('');setSuccess('Check your current and new inboxes for confirmation instructions. Your login email changes after verification.')}catch(reason){setError(reason instanceof Error?reason.message:'The login email could not be changed.')}finally{setEmailBusy(false)}}
 async function changePassword(event:FormEvent){event.preventDefault();setError('');setSuccess('');if(newPassword.length<8){setError('Use at least 8 characters for the new password.');return}if(newPassword!==confirmPassword){setError('The new passwords do not match.');return}setPasswordBusy(true);try{await payloadApi.updateAdminPassword(currentPassword,newPassword);setCurrentPassword('');setNewPassword('');setConfirmPassword('');setSuccess('Your password has been updated.')}catch(reason){setError(reason instanceof Error?reason.message:'The password could not be changed.')}finally{setPasswordBusy(false)}}
 return <><div className="intro"><div><p className="eyebrow">ADMINISTRATOR ACCOUNT</p><h2>Settings</h2><p className="muted">Manage website content and your login credentials.</p></div></div>
  <WebsiteContentManager notify={notify}/>
  {error&&<div className="alert error" role="alert">{error}</div>}{success&&<div className="settings-success" role="status">{success}</div>}
  <div className="settings-grid"><section className="panel settings-card"><div><p className="eyebrow">LOGIN IDENTITY</p><h3>Change username</h3><p className="muted">Your email address is also the username used to sign in. Supabase will ask you to confirm the change.</p></div><form className="settings-form" onSubmit={event=>void changeEmail(event)}><label>Current email<input value={user.email||''} readOnly/></label><label>New email<input type="email" autoComplete="email" maxLength={320} required value={email} onChange={event=>setEmail(event.target.value)}/></label><label>Current password<input type={show?'text':'password'} autoComplete="current-password" required value={emailPassword} onChange={event=>setEmailPassword(event.target.value)}/></label><button className="button primary" disabled={emailBusy}>{emailBusy?'Sending confirmation…':'Update login email'}</button></form></section>
  <section className="panel settings-card"><div><p className="eyebrow">ACCOUNT SECURITY</p><h3>Change password</h3><p className="muted">Choose a password with at least eight characters.</p></div><form className="settings-form" onSubmit={event=>void changePassword(event)}><label>Current password<input type={show?'text':'password'} autoComplete="current-password" required value={currentPassword} onChange={event=>setCurrentPassword(event.target.value)}/></label><label>New password<input type={show?'text':'password'} autoComplete="new-password" minLength={8} required value={newPassword} onChange={event=>setNewPassword(event.target.value)}/></label><label>Confirm new password<input type={show?'text':'password'} autoComplete="new-password" minLength={8} required value={confirmPassword} onChange={event=>setConfirmPassword(event.target.value)}/></label><label className="settings-check"><input type="checkbox" checked={show} onChange={event=>setShow(event.target.checked)}/>Show passwords</label><button className="button primary" disabled={passwordBusy}>{passwordBusy?'Updating password…':'Update password'}</button></form></section></div>
  <div className="panel account-card"><span className="avatar large">{(user.email||'A').slice(0,1).toUpperCase()}</span><div><h3>{user.email||'Rock Hub administrator'}</h3><p>{user.collection} · ID {user.id}</p><span className="connection-pill"><i/> Authenticated session</span></div></div></>
}

function Status({value}:{value:string}){const good=value==='published'||value==='responded';const warm=value==='new'||value==='reviewing'||value==='scheduled';return <span className={`status ${good?'good':warm?'warm':''}`}>{value==='scheduled'?'Scheduled':value==='new'?'Unread':value==='reviewing'?'Read':value}</span>}
function Empty({title,description}:{title:string;description:string}){return <div className="panel empty"><strong>{title}</strong><p>{description}</p></div>}
