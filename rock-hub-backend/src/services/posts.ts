import type {z} from 'zod'
import {postInput} from '../lib/schemas.js'
export function newPostRecord(p:z.output<typeof postInput>,id:string,adminId:string){return {id,title:p.title,slug:p.slug,excerpt:p.excerpt,featured_image_id:p.featuredImage,category_id:p.category,author:p.author,published_at:p.publishedAt??(p._status==='published'?new Date().toISOString():null),content:p.content,seo:p.seo??{},destination:p.destination??'insights',_status:p._status,created_by:adminId,updated_by:adminId}}
