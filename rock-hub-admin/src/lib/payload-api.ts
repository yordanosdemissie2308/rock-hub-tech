const API_URL=(import.meta.env.VITE_API_URL||'http://localhost:4000').replace(/\/$/,'').replace(/\/api$/,'')
import {shouldRetryUpload} from './image-upload-policy'
export type AdminUser={id:string;email?:string|null;collection:'admins'}
export type Relation<T>=string|T|null
export type Category={id:string;name:string;slug:string;description?:string|null;createdAt?:string|null;updatedAt?:string|null}
export type Tag={id:string;name:string;createdAt?:string|null;updatedAt?:string|null}
export type Folder={id:string;name:string;parentId?:string|null}
export type Media={id:string;alt:string;url?:string|null;filename?:string|null;mimeType?:string|null;filesize?:number|null;width?:number|null;height?:number|null;folderId?:string|null;createdAt?:string|null;updatedAt?:string|null}
export type PostStatus='draft'|'published'|'scheduled'
export type Post={id:string;title:string;slug:string;excerpt:string;author:string;category:Relation<Category>;featuredImage:Relation<Media>;_status?:'draft'|'published';publishedAt?:string|null;createdAt?:string|null;content?:unknown;updatedAt:string;seo?:{title?:string|null;description?:string|null}|null;tags?:Array<Relation<Tag>>;destination?:'blog'|'insights'|'both'|null}
export type InquiryStatus='new'|'reviewing'|'responded'|'closed'
export type Inquiry={id:string;name:string;email:string;organization:string;phone?:string|null;service:string;subject?:string|null;message:string;consent?:boolean|null;status:InquiryStatus;createdAt:string;updatedAt?:string|null}
export type Page<T>={docs:T[];totalDocs:number;totalPages:number;page?:number;limit?:number}
export type OverviewData={counts:{posts:number;published:number;draft:number;scheduled:number;categories:number;media:number;inquiries:number;unread:number};recentPosts:Post[];recentInquiries:Inquiry[]}
export class PayloadError extends Error{status:number;constructor(message:string,status:number){super(message);this.name='ApiError';this.status=status}}
type Envelope<T>={success:boolean;data:T;message?:string;error?:{message?:string}}
type CacheEntry={at:number;data:unknown}
const CACHE_TTL=20_000
const cache=new Map<string,CacheEntry>()
const inflight=new Map<string,Promise<unknown>>()
export function invalidateApiCache(){cache.clear();inflight.clear()}
async function request<T>(path:string,options:RequestInit={},retry=true):Promise<T>{
 const headers=new Headers(options.headers);if(options.body&&!(options.body instanceof FormData))headers.set('Content-Type','application/json')
 let response:Response
 try{response=await fetch(API_URL+'/api'+path,{...options,headers,credentials:'include'})}catch{throw new PayloadError('Cannot reach Rock Hub API at '+API_URL+'. Check VITE_API_URL and backend status.',0)}
 if(response.status===401&&retry&&!['/admins/login','/admins/refresh','/admins/logout','/admins/me'].includes(path.split('?')[0])){const refreshed=await fetch(API_URL+'/api/admins/refresh',{method:'POST',credentials:'include'});if(refreshed.ok)return request<T>(path,options,false)}
 const result=await response.json().catch(()=>null) as Envelope<T>|null
 if(!response.ok)throw new PayloadError(result?.error?.message||'Backend request failed ('+response.status+').',response.status)
 return result?.data as T
}
function cachedGet<T>(path:string):Promise<T>{
 const hit=cache.get(path);if(hit&&Date.now()-hit.at<CACHE_TTL)return Promise.resolve(hit.data as T)
 const pending=inflight.get(path);if(pending)return pending as Promise<T>
 const promise=request<T>(path).then(data=>{cache.set(path,{at:Date.now(),data});return data}).finally(()=>{inflight.delete(path)})
 inflight.set(path,promise);return promise
}
async function mutate<T>(operation:()=>Promise<T>):Promise<T>{const result=await operation();invalidateApiCache();return result}
export const payloadApi={
 apiUrl:API_URL,
 siteContent:()=>request<Record<string,unknown>>('/site-content'),
 updateSiteContent:(section:string,data:unknown)=>mutate(()=>request<{section:string;data:unknown}>('/site-content/'+encodeURIComponent(section),{method:'PUT',body:JSON.stringify({data})})),
 me:()=>request<AdminUser|null>('/admins/me').catch((e)=>{if(e instanceof PayloadError&&e.status===401){sessionStorage.removeItem('rh_admin_session');return null}throw e}),
 updateAdminEmail:(email:string,currentPassword:string)=>request<{emailChangePending:boolean}>('/admins/me/credentials',{method:'PATCH',body:JSON.stringify({email,currentPassword})}),
 updateAdminPassword:(currentPassword:string,password:string)=>request<{emailChangePending:boolean}>('/admins/me/credentials',{method:'PATCH',body:JSON.stringify({currentPassword,password})}),

 login:async(email:string,password:string)=>{const user=await request<AdminUser>('/admins/login',{method:'POST',body:JSON.stringify({email,password})});sessionStorage.setItem('rh_admin_session','1');invalidateApiCache();return user},
 requestPasswordReset:(email:string)=>request<null>('/admins/password-reset',{method:'POST',body:JSON.stringify({email})}),
 completePasswordReset:(token:string,password:string)=>request<null>('/admins/password-update',{method:'POST',body:JSON.stringify(token.startsWith('eyJ')?{accessToken:token,password}:{token,password})}),
 logout:async()=>{try{return await request<{message:string}>('/admins/logout',{method:'POST'})}finally{sessionStorage.removeItem('rh_admin_session');invalidateApiCache()}},
 list:<T,>(collection:string,query='')=>cachedGet<Page<T>>('/'+collection+'?limit=100'+query),
 listAll:async<T,>(collection:string,query='')=>{const first=await payloadApi.list<T>(collection,query);if(!first.totalPages||first.totalPages<=1)return first.docs;const rest=await Promise.all(Array.from({length:first.totalPages-1},(_,index)=>payloadApi.list<T>(collection,query+'&page='+(index+2))));return [...first.docs,...rest.flatMap(page=>page.docs)]},
 getPost:(id:string)=>cachedGet<Post>('/posts/id/'+encodeURIComponent(id)),
 overview:()=>cachedGet<OverviewData>('/dashboard/overview'),
 create:<T,>(collection:string,data:unknown)=>mutate(()=>request<T>('/'+collection,{method:'POST',body:JSON.stringify(data)})),
 update:<T,>(collection:string,id:string,data:unknown)=>mutate(()=>request<T>('/'+collection+'/'+encodeURIComponent(id),{method:'PATCH',body:JSON.stringify(data)})),
 remove:<T,>(collection:string,id:string)=>mutate(()=>request<T>('/'+collection+'/'+encodeURIComponent(id),{method:'DELETE'})),
 adminListProjects:(query='')=>cachedGet<Page<Project>>('/admin/projects?limit=200'+query),
 adminGetProject:(id:string)=>request<Project>('/admin/projects/'+encodeURIComponent(id)),
 createProject:(data:unknown)=>mutate(()=>request<Project>('/admin/projects',{method:'POST',body:JSON.stringify(data)})),
 updateProject:(id:string,data:unknown)=>mutate(()=>request<Project>('/admin/projects/'+encodeURIComponent(id),{method:'PATCH',body:JSON.stringify(data)})),
 removeProject:(id:string)=>mutate(()=>request<null>('/admin/projects/'+encodeURIComponent(id),{method:'DELETE'})),
 upload:(formData:FormData,onProgress?:(percent:number,phase:'uploading'|'processing'|'retrying')=>void,idempotencyKey:string=crypto.randomUUID())=>new Promise<Media>((resolve,reject)=>{
  const send=(networkRetry:boolean,authRetry:boolean)=>{const xhr=new XMLHttpRequest();xhr.open('POST',API_URL+'/api/media');xhr.withCredentials=true;xhr.timeout=120_000;xhr.setRequestHeader('Idempotency-Key',idempotencyKey)
   const retry=(message:string,status=0)=>{if(shouldRetryUpload(status,networkRetry?0:1)){onProgress?.(0,'retrying');window.setTimeout(()=>send(false,authRetry),350)}else reject(new PayloadError(message,status))}
   xhr.upload.onprogress=event=>{if(event.lengthComputable)onProgress?.(Math.min(100,Math.round(event.loaded/event.total*100)),'uploading')}
   xhr.upload.onload=()=>onProgress?.(100,'processing')
   xhr.onerror=()=>retry('Upload connection was interrupted. Please check your connection and retry.',0)
   xhr.ontimeout=()=>retry('Upload timed out after two minutes. Please retry when the connection is stable.',0)
   xhr.onabort=()=>retry('Upload was interrupted before it completed.',0)
   xhr.onload=async()=>{if(xhr.status===401&&authRetry){try{const refreshed=await fetch(API_URL+'/api/admins/refresh',{method:'POST',credentials:'include'});if(refreshed.ok){send(networkRetry,false);return}}catch{}reject(new PayloadError('Your session expired. Sign in again.',401));return}
    let result:Envelope<Media>|null=null;try{result=JSON.parse(xhr.responseText) as Envelope<Media>}catch{}
    if(xhr.status>=500&&networkRetry){retry(result?.error?.message||'The backend could not complete the upload. Retrying once…',xhr.status);return}
    if(xhr.status<200||xhr.status>=300){reject(new PayloadError(result?.error?.message||'Backend request failed ('+xhr.status+').',xhr.status));return}onProgress?.(100,'processing');invalidateApiCache();resolve(result?.data as Media)
   };xhr.send(formData)
  };onProgress?.(0,'uploading');send(true,true)
 }),
 addExternalMedia:(url:string,alt:string)=>mutate(()=>request<Media>('/media/external',{method:'POST',body:JSON.stringify({url,alt})})),
}
export type ProjectStatus='draft'|'published'|'archived'
export type ProjectPlatform='Website'|'Mobile Application'|'Website and Mobile Application'|'Digital Platform'|'Other'
export type Project={id:string;name:string;slug:string;shortDescription?:string|null;description?:string|null;sector?:string|null;platformType?:ProjectPlatform|string|null;websiteUrl?:string|null;androidUrl?:string|null;iosUrl?:string|null;additionalUrl?:string|null;logoUrl?:string|null;coverImageUrl?:string|null;capabilities?:string[]|null;status:ProjectStatus;featured?:boolean;displayOrder?:number;createdAt?:string|null;updatedAt?:string|null}


