import type {FastifyInstance,FastifyRequest} from 'fastify'
import {table} from '../repositories/database.js'
import {fail} from '../lib/errors.js'
import {requireAdmin} from './auth.js'
const tables:Record<string,string>={posts:'posts','blog-categories':'blog_categories',tags:'tags',media:'media',folders:'folders',inquiries:'inquiries'}
let destinationColumnAvailable:boolean|undefined
export const camel=(row:any):any=>Array.isArray(row)?row.map(camel):row&&typeof row==='object'?Object.fromEntries(Object.entries(row).map(([k,v])=>[k.replace(/_([a-z])/g,(_,c)=>c.toUpperCase()),camel(v)])):row
const hydrate=(row:any)=>{const d=camel(row);if(d?.postTags)d.tags=d.postTags.map((x:any)=>x.tag).filter(Boolean);return d}
export function dbFail(error:any):never{if(error?.code==='23505')fail(409,'A record with that value already exists','CONFLICT');if(error?.code==='23503')fail(409,'A related record is missing or still in use','RELATIONSHIP_ERROR');if(error?.code==='42703'&&String(error?.message||'').includes('destination'))fail(503,'Apply the reviewed post destinations migration before saving destination settings','SCHEMA_MIGRATION_REQUIRED');fail(400,'Database operation failed','DATABASE_ERROR')}
export function checked<T>(result:{data:T|null;error:any}):T{if(result.error)dbFail(result.error);if(result.data===null)fail(404,'Record not found','NOT_FOUND');return result.data}
const response=(data:unknown,message='OK')=>({success:true,data,message})
const postSelect='*,category:blog_categories(*),featuredImage:media(*),postTags:post_tags(tag:tags(*))'
export async function registerReadRoutes(app:FastifyInstance){
 app.get('/api/:collection',async(req:FastifyRequest)=>{const {collection}=req.params as {collection:string};if(!tables[collection])fail(404,'Collection not found','NOT_FOUND');if(['inquiries','folders'].includes(collection))await requireAdmin(req)
 const q=req.query as {page?:string;limit?:string;draft?:string;search?:string;category?:string;destination?:string};const page=Math.max(1,Number(q.page)||1),limit=Math.min(100,Math.max(1,Number(q.limit)||50));let query=table(tables[collection]).select(collection==='posts'?postSelect:'*',{count:'exact'});query=collection==='posts'&&(!req.admin||q.draft!=='true')?query.order('published_at',{ascending:false}):query.order('updated_at',{ascending:false});query=query.range((page-1)*limit,page*limit-1)
 if(collection==='posts'&&(!req.admin||q.draft!=='true'))query=query.eq('_status','published').lte('published_at',new Date().toISOString())
 if(collection==='posts'&&q.category)query=query.eq('category_id',q.category)
 if(collection==='posts'&&['blog','insights'].includes(q.destination||'')){
  if(destinationColumnAvailable===undefined){const probe=await table('posts').select('destination').limit(1);if(probe.error?.code==='42703')destinationColumnAvailable=false;else if(!probe.error)destinationColumnAvailable=true}
  if(destinationColumnAvailable)query=query.or(`destination.eq.${q.destination},destination.eq.both,destination.is.null`)
 }
 if(collection==='posts'&&q.search){const safe=q.search.replace(/[^a-zA-Z0-9 -]/g,' ').trim().slice(0,100);if(safe)query=query.or('title.ilike.%'+safe+'%,excerpt.ilike.%'+safe+'%,author.ilike.%'+safe+'%')}
 const result=await query;if(result.error)dbFail(result.error);const docs=(result.data||[]).map(hydrate);const totalDocs=result.count??docs.length
 return response({docs,totalDocs,totalPages:Math.ceil(totalDocs/limit),page,limit})
 })
 app.get('/api/posts/slug/:slug',async(req:FastifyRequest)=>{const slug=(req.params as {slug:string}).slug;const destination=(req.query as {destination?:string}).destination;let q=table('posts').select(postSelect).eq('slug',slug);if(!req.admin)q=q.eq('_status','published').lte('published_at',new Date().toISOString());if(['blog','insights'].includes(destination||'')){if(destinationColumnAvailable===undefined){const probe=await table('posts').select('destination').limit(1);if(probe.error?.code==='42703')destinationColumnAvailable=false;else if(!probe.error)destinationColumnAvailable=true}if(destinationColumnAvailable)q=q.or(`destination.eq.${destination},destination.eq.both,destination.is.null`)}const r=await q.maybeSingle();if(r.error)dbFail(r.error);if(!r.data)fail(404,'Post not found','NOT_FOUND');return response(hydrate(r.data))})
}
