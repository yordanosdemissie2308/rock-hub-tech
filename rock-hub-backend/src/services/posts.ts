import type {z} from 'zod'
import {postInput,postPatchInput} from '../lib/schemas.js'
export function newPostRecord(p:z.output<typeof postInput>,id:string,adminId:string){return {id,title:p.title,slug:p.slug,excerpt:p.excerpt,featured_image_id:p.featuredImage,category_id:p.category,author:p.author,published_at:p.publishedAt??(p._status==='published'?new Date().toISOString():null),content:p.content,seo:p.seo??{},destination:p.destination??'both',_status:p._status,created_by:adminId,updated_by:adminId}}
export function postUpdateRecord(current:{_status:string;published_at:string|null},p:z.output<typeof postPatchInput>,adminId:string){
 const nextStatus=p._status??current._status
 const b:any={updated_by:adminId,updated_at:new Date().toISOString()}
 for(const[k,v]of Object.entries(p)){const key=({featuredImage:'featured_image_id',category:'category_id',publishedAt:'published_at'} as any)[k]??k;if(!['tags','_status'].includes(k))b[key]=v}
 if(p._status!==undefined)b._status=p._status
 if(nextStatus==='published'&&(p.publishedAt===null||(p.publishedAt===undefined&&!current.published_at)))b.published_at=new Date().toISOString()
 return b
}
