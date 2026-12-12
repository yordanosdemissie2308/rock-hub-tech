import type {FastifyInstance,FastifyRequest} from 'fastify'
import {table} from '../repositories/database.js'
import {fail} from '../lib/errors.js'
import {siteContentInput,siteSections,type SiteSection} from '../lib/schemas.js'
import {requireAdmin} from './auth.js'

const ok=(data:unknown,message='OK')=>({success:true,data,message})
function missingTable(error:any){return error?.code==='42P01'||error?.code==='PGRST205'}
function validSection(value:string):value is SiteSection{return (siteSections as readonly string[]).includes(value)}
export async function registerSiteContentRoutes(app:FastifyInstance){
 app.get('/api/site-content',async(req:FastifyRequest)=>{
  const result=await table('site_content').select('section,data')
  if(result.error){
   if(missingTable(result.error)){req.log.warn('Website content table is not available; apply the site content migration');return ok({},'Website content migration required')}
   fail(500,'Website content could not be loaded','SITE_CONTENT_READ_FAILED')
  }
  const sections=Object.fromEntries((result.data||[]).filter((row:any)=>validSection(row.section)).map((row:any)=>[row.section,row.data]))
  return ok(sections)
 })
 app.put('/api/site-content/:section',{preHandler:requireAdmin},async(req:FastifyRequest)=>{
  const section=(req.params as {section:string}).section
  if(!validSection(section))fail(404,'Website content section not found','NOT_FOUND')
  const p=siteContentInput.parse(req.body)
  const result=await table('site_content').upsert({section,data:p.data,updated_at:new Date().toISOString(),updated_by:req.admin!.id},{onConflict:'section'}).select('section,data,updated_at').single()
  if(result.error){
   if(missingTable(result.error))fail(503,'Apply the reviewed website content migration before saving website content','SCHEMA_MIGRATION_REQUIRED')
   fail(400,'Website content could not be saved','SITE_CONTENT_WRITE_FAILED')
  }
  const item=result.data as {section:string;data:unknown;updated_at:string}
  return ok({section:item.section,data:item.data,updatedAt:item.updated_at},'Website content updated')
 })
}
