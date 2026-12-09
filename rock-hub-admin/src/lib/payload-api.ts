const API_URL=(import.meta.env.VITE_API_URL||'http://localhost:4000').replace(/\/$/,'')
import {shouldRetryUpload} from './image-upload-policy'
export type AdminUser={id:string;email?:string|null;collection:'admins'}
export type Relation<T>=string|T|null
export type Category={id:string;name:string;slug:string;description?:string|null}
export type Tag={id:string;name:string}
export type Folder={id:string;name:string;parentId?:string|null}
export type Media={id:string;alt:string;url?:string|null;filename?:string|null;mimeType?:string|null;filesize?:number|null;width?:number|null;height?:number|null;folderId?:string|null}
export type Post={id:string;title:string;slug:string;excerpt:string;author:string;category:Relation<Category>;featuredImage:Relation<Media>;_status?:'draft'|'published';publishedAt?:string|null;content:unknown;updatedAt:string;tags?:Array<Relation<Tag>>;seo?:{title?:string|null;description?:string|null}|null;destination?:'blog'|'insights'|'both'|null}
export type Inquiry={id:string;name:string;email:string;organization:string;service:string;subject?:string|null;message:string;status:'new'|'reviewing'|'responded'|'closed';createdAt:string}
export type Page<T>={docs:T[];totalDocs:number;totalPages:number}
export class PayloadError extends Error{status:number;constructor(message:string,status:number){super(message);this.name='ApiError';this.status=status}}
type Envelope<T>={success:boolean;data:T;message?:string;error?:{message?:string}}
async function request<T>(path:string,options:RequestInit={},retry=true):Promise<T>{
 const headers=new Headers(options.headers);if(options.body&&!(options.body instanceof FormData))headers.set('Content-Type','application/json')
 let response:Response
 try{response=await fetch(API_URL+'/api'+path,{...options,headers,credentials:'include'})}catch{throw new PayloadError('Cannot reach Rock Hub API at '+API_URL+'. Check VITE_API_URL and backend status.',0)}
 if(response.status===401&&retry&&!['/admins/login','/admins/refresh','/admins/logout'].includes(path.split('?')[0])){const refreshed=await fetch(API_URL+'/api/admins/refresh',{method:'POST',credentials:'include'});if(refreshed.ok)return request<T>(path,options,false)}
 const result=await response.json().catch(()=>null) as Envelope<T>|null
 if(!response.ok)throw new PayloadError(result?.error?.message||'Backend request failed ('+response.status+').',response.status)
 return result?.data as T
}
export const payloadApi={
 apiUrl:API_URL,
 me:()=>request<AdminUser>('/admins/me'),
 updateAdminEmail:(email:string,currentPassword:string)=>request<{emailChangePending:boolean}>('/admins/me/credentials',{method:'PATCH',body:JSON.stringify({email,currentPassword})}),
 updateAdminPassword:(currentPassword:string,password:string)=>request<{emailChangePending:boolean}>('/admins/me/credentials',{method:'PATCH',body:JSON.stringify({currentPassword,password})}),

 login:(email:string,password:string)=>request<AdminUser>('/admins/login',{method:'POST',body:JSON.stringify({email,password})}),
 requestPasswordReset:(email:string)=>request<null>('/admins/password-reset',{method:'POST',body:JSON.stringify({email})}),
 completePasswordReset:(accessToken:string,password:string)=>request<null>('/admins/password-update',{method:'POST',body:JSON.stringify({accessToken,password})}),
 logout:()=>request<{message:string}>('/admins/logout',{method:'POST'}),
 list:<T,>(collection:string,query='')=>request<Page<T>>('/'+collection+'?limit=100'+query),
 create:<T,>(collection:string,data:unknown)=>request<T>('/'+collection,{method:'POST',body:JSON.stringify(data)}),
 update:<T,>(collection:string,id:string,data:unknown)=>request<T>('/'+collection+'/'+encodeURIComponent(id),{method:'PATCH',body:JSON.stringify(data)}),
 remove:<T,>(collection:string,id:string)=>request<T>('/'+collection+'/'+encodeURIComponent(id),{method:'DELETE'}),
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
    if(xhr.status<200||xhr.status>=300){reject(new PayloadError(result?.error?.message||'Backend request failed ('+xhr.status+').',xhr.status));return}onProgress?.(100,'processing');resolve(result?.data as Media)
   };xhr.send(formData)
  };onProgress?.(0,'uploading');send(true,true)
 }),
 addExternalMedia:(url:string,alt:string)=>request<Media>('/media/external',{method:'POST',body:JSON.stringify({url,alt})}),
}




