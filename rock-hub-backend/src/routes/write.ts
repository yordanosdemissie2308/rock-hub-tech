import type {FastifyInstance,FastifyRequest} from 'fastify'
import {randomUUID} from 'node:crypto'
import {performance} from 'node:perf_hooks'
import sharp from 'sharp'
import {z} from 'zod'
import {supabaseAdmin} from '../config/supabase.js'
import {table} from '../repositories/database.js'
import {env} from '../config/env.js'
import {categoryInput,externalMediaInput,inquiryInput,inquiryStatusInput,postInput,postPatchInput} from '../lib/schemas.js'
import {createInquiry,inquiryServices} from '../services/inquiries.js'
import {newPostRecord,postUpdateRecord} from '../services/posts.js'
import {fail} from '../lib/errors.js'
import {checked,camel,dbFail,destinationEnabled} from './read.js'
import {requireAdmin} from './auth.js'

const ok=(data:unknown,message='OK')=>({success:true,data,message})
export async function registerWriteRoutes(app:FastifyInstance){
 app.post('/api/posts',{preHandler:requireAdmin},async(req:FastifyRequest)=>{const p=postInput.parse(req.body);if(!p.content)fail(400,'Post content is required','VALIDATION_ERROR');const destination=p.destination??'both',supportsDestination=await destinationEnabled();if(!supportsDestination&&destination!=='both')fail(503,'Apply the reviewed post destinations migration before targeting Blog or Insights','SCHEMA_MIGRATION_REQUIRED');const id=randomUUID();const record:any=newPostRecord(p,id,req.admin!.id);if(!supportsDestination)delete record.destination;const item=checked(await table('posts').insert(record).select('*').single());if(p.tags?.length){const r=await table('post_tags').insert(p.tags.map((tag_id,position)=>({post_id:id,tag_id,position})));if(r.error)dbFail(r.error)}return ok(camel(item),'Created')})
 app.patch('/api/posts/:id',{preHandler:requireAdmin},async(req:FastifyRequest)=>{
  const id=(req.params as {id:string}).id,p=postPatchInput.parse(req.body)
  const current=await table('posts').select('_status,published_at').eq('id',id).maybeSingle()
  if(current.error)dbFail(current.error);if(!current.data)fail(404,'Post not found','NOT_FOUND')
  const supportsDestination=await destinationEnabled()
  if(!supportsDestination&&p.destination&&p.destination!=='both')fail(503,'Apply the reviewed post destinations migration before targeting Blog or Insights','SCHEMA_MIGRATION_REQUIRED')
  const b:any=postUpdateRecord(current.data,p,req.admin!.id)
  if('destination'in b&&!supportsDestination)delete b.destination
  if(p.tags){const tags=await supabaseAdmin.rpc('replace_post_tags',{p_post_id:id,p_tag_ids:p.tags});if(tags.error)dbFail(tags.error)}
  return ok(camel(checked(await table('posts').update(b).eq('id',id).select('*').single())),'Updated')
 })
 app.delete('/api/posts/:id',{preHandler:requireAdmin},async(req:FastifyRequest)=>{const id=(req.params as any).id;let result=await table('posts').delete().eq('id',id).select('id').single();if(result.error?.code==='23503'){const tags=await table('post_tags').delete().eq('post_id',id);if(tags.error)dbFail(tags.error);result=await table('posts').delete().eq('id',id).select('id').single()}checked(result);return ok(null,'Deleted')})
 app.post('/api/blog-categories',{preHandler:requireAdmin},async(req:FastifyRequest)=>ok(camel(checked(await table('blog_categories').insert({id:randomUUID(),...categoryInput.parse(req.body)}).select('*').single())),'Created'))
 app.post('/api/tags',{preHandler:requireAdmin},async(req:FastifyRequest)=>{const p=z.object({name:z.string().trim().min(1).max(120),parentId:z.string().nullable().optional()}).strict().parse(req.body);return ok(camel(checked(await table('tags').insert({id:randomUUID(),name:p.name,parent_id:p.parentId??null}).select('*').single())),'Created')})
 app.post('/api/folders',{preHandler:requireAdmin},async(req:FastifyRequest)=>{const p=z.object({name:z.string().trim().min(1).max(120),parentId:z.string().nullable().optional()}).strict().parse(req.body);return ok(camel(checked(await table('folders').insert({id:randomUUID(),name:p.name,parent_id:p.parentId??null}).select('*').single())),'Created')})
 app.post('/api/inquiries',{config:{rateLimit:{max:5,timeWindow:'1 hour'}}},async(req,reply)=>{const p=inquiryInput.parse(req.body);if(!inquiryServices.includes(p.service))fail(400,'Invalid service selection','VALIDATION_ERROR');const item=checked(await createInquiry(p));return reply.code(201).send(ok({id:(item as unknown as {id:string}).id},'Inquiry received'))})
 app.patch('/api/inquiries/:id',{preHandler:requireAdmin},async(req:FastifyRequest)=>{const p=inquiryStatusInput.parse(req.body);return ok(camel(checked(await table('inquiries').update({status:p.status,updated_by:req.admin!.id,updated_at:new Date().toISOString()}).eq('id',(req.params as any).id).select('*').single())),'Updated')})
 app.post('/api/media',{preHandler:requireAdmin},async(req:FastifyRequest,reply)=>{
  const requestStarted=performance.now(),file=await req.file();if(!file)fail(400,'Image file required','VALIDATION_ERROR')
  const alt=String((file.fields.alt as any)?.value??'').trim();if(!alt)fail(400,'Image description is required','VALIDATION_ERROR')
  if(!['image/jpeg','image/png','image/webp','image/avif'].includes(file.mimetype))fail(415,'Only JPEG, PNG, WebP, and AVIF images are accepted','UNSUPPORTED_MEDIA')
  const headerKey=req.headers['idempotency-key'];if(headerKey!==undefined&&(typeof headerKey!=='string'||! /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(headerKey)))fail(400,'A valid upload retry key is required','VALIDATION_ERROR');const key=typeof headerKey==='string'?headerKey:null
  const bufferStarted=performance.now(),bytes=await file.toBuffer(),bufferMs=performance.now()-bufferStarted
  const metadataStarted=performance.now(),meta=await sharp(bytes).metadata(),metadataMs=performance.now()-metadataStarted
  if(!meta.format||!['jpeg','png','webp','avif'].includes(meta.format))fail(415,'Invalid image content','UNSUPPORTED_MEDIA')
  const id=randomUUID(),filename=file.filename.replace(/[^a-zA-Z0-9._-]/g,'_').slice(-120)||'upload',path=key?`uploads/${key}/${filename}`:id+'/'+filename
  const lookupStarted=performance.now(),existing=key?await table('media').select('*').eq('storage_bucket',env.SUPABASE_STORAGE_BUCKET).eq('storage_path',path).maybeSingle():{data:null,error:null},lookupMs=performance.now()-lookupStarted
  if(existing.error)dbFail(existing.error)
  if(existing.data){req.log.info({phase:'media_upload_replay',bytes:bytes.length,lookupMs,totalMs:performance.now()-requestStarted},'Reused completed media upload');return reply.code(201).send(ok(camel(existing.data),'Upload already completed'))}
  const storage=supabaseAdmin.storage.from(env.SUPABASE_STORAGE_BUCKET),storageStarted=performance.now(),upload=await storage.upload(path,bytes,{contentType:file.mimetype,upsert:false}),storageMs=performance.now()-storageStarted
  if(upload.error&&String(upload.error.statusCode??'')!=='409'){req.log.warn({phase:'media_upload_storage_failed',bytes:bytes.length,bufferMs,metadataMs,lookupMs,storageMs},'Media Storage upload failed');fail(502,'Media storage upload failed','STORAGE_ERROR')}
  const url=storage.getPublicUrl(path).data.publicUrl,insertStarted=performance.now()
  const inserted=await table('media').insert({id,alt,filename,mime_type:file.mimetype,filesize:bytes.length,width:meta.width??null,height:meta.height??null,url,storage_bucket:env.SUPABASE_STORAGE_BUCKET,storage_path:path,created_by:req.admin!.id,updated_by:req.admin!.id}).select('*').single()
  if(key&&inserted.error?.code==='23505'){const replay=await table('media').select('*').eq('storage_bucket',env.SUPABASE_STORAGE_BUCKET).eq('storage_path',path).maybeSingle();if(replay.error)dbFail(replay.error);if(replay.data)return reply.code(201).send(ok(camel(replay.data),'Upload already completed'))}
  const databaseMs=performance.now()-insertStarted
  if(inserted.error)req.log.warn({phase:'media_upload_database_failed',bytes:bytes.length,bufferMs,metadataMs,lookupMs,storageMs,databaseMs},'Media record insert failed')
  const item=checked(inserted)
  req.log.info({phase:'media_upload_complete',bytes:bytes.length,bufferMs,metadataMs,lookupMs,storageMs,databaseMs,totalMs:performance.now()-requestStarted},'Media upload phases completed')
  return reply.code(201).send(ok(camel(item),'Uploaded'))
 })
 app.post('/api/media/external',{preHandler:requireAdmin},async(req:FastifyRequest,reply)=>{const p=externalMediaInput.parse(req.body);let parsed:URL;try{parsed=new URL(p.url)}catch{fail(400,'A valid public image URL is required','VALIDATION_ERROR')}const hostname=parsed.hostname.toLowerCase();const privateIPv4=/^(10\.|127\.|169\.254\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)/.test(hostname);if(!['https:','http:'].includes(parsed.protocol)||parsed.username||parsed.password||hostname==='localhost'||hostname.endsWith('.localhost')||hostname==='::1'||hostname==='[::1]'||privateIPv4||hostname==='0.0.0.0')fail(400,'Use a public HTTP or HTTPS image URL','VALIDATION_ERROR');const existing=await table('media').select('*').eq('url',p.url).limit(1).maybeSingle();if(existing.error)dbFail(existing.error);if(existing.data)return reply.send(ok(camel(existing.data),'Existing media selected'));const id=randomUUID();const item=checked(await table('media').insert({id,alt:p.alt,url:p.url,created_by:req.admin!.id,updated_by:req.admin!.id}).select('*').single());return reply.code(201).send(ok(camel(item),'External image added'))})
}
