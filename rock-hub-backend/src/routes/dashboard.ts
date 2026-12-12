import type {FastifyInstance} from 'fastify'
import {table} from '../repositories/database.js'
import {requireAdmin} from './auth.js'
import {camel,dbFail} from './read.js'
type CountResult={count:number|null;error:any}
const count=(result:CountResult)=>{if(result.error)dbFail(result.error);return result.count??0}
export async function registerDashboardRoutes(app:FastifyInstance){
 app.get('/api/dashboard/overview',{preHandler:requireAdmin},async()=>{
  const now=new Date().toISOString()
  const [published,draft,scheduled,categories,media,inquiries,unread,recentPosts,recentInquiries]=await Promise.all([
   table('posts').select('id',{count:'exact',head:true}).eq('_status','published').or(`published_at.is.null,published_at.lte.${now}`),
   table('posts').select('id',{count:'exact',head:true}).eq('_status','draft'),
   table('posts').select('id',{count:'exact',head:true}).eq('_status','published').gt('published_at',now),
   table('blog_categories').select('id',{count:'exact',head:true}),
   table('media').select('id',{count:'exact',head:true}),
   table('inquiries').select('id',{count:'exact',head:true}),
   table('inquiries').select('id',{count:'exact',head:true}).eq('status','new'),
   table('posts').select('id,title,slug,_status,published_at,updated_at,created_at').order('updated_at',{ascending:false}).limit(6),
   table('inquiries').select('id,name,email,organization,service,subject,status,created_at').order('created_at',{ascending:false}).limit(6),
  ])
  if(recentPosts.error)dbFail(recentPosts.error)
  if(recentInquiries.error)dbFail(recentInquiries.error)
  const publishedCount=count(published),draftCount=count(draft),scheduledCount=count(scheduled)
  return {success:true,data:{counts:{posts:publishedCount+draftCount+scheduledCount,published:publishedCount,draft:draftCount,scheduled:scheduledCount,categories:count(categories),media:count(media),inquiries:count(inquiries),unread:count(unread)},recentPosts:(recentPosts.data||[]).map(camel),recentInquiries:(recentInquiries.data||[]).map(camel)}}
 })
}
