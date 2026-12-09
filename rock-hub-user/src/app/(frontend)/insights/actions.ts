'use server'

import type {BlogPost} from '@/lib/blog-types'
export type BlogPageState={docs:BlogPost[];totalDocs:number;page:number;error?:string}
const base=(process.env.ROCK_HUB_BACKEND_URL||process.env.NEXT_PUBLIC_API_URL||'http://localhost:4000').replace(/\/$/,'')
export async function loadBlogPage(input:{page:number;search?:string;category?:string;destination?:'blog'|'insights'}):Promise<BlogPageState>{
 if(!Number.isInteger(input.page)||input.page<1||input.page>10000)return {docs:[],totalDocs:0,page:1,error:'That page number is not valid.'}
 const params=new URLSearchParams({page:String(input.page),limit:'12',destination:input.destination||'insights'})
 const search=typeof input.search==='string'?input.search.trim().slice(0,100):''
 const category=typeof input.category==='string'?input.category.trim().slice(0,100):''
 if(search)params.set('search',search)
 if(category)params.set('category',category)
 try{const response=await fetch(base+'/api/posts?'+params,{cache:'no-store'});if(!response.ok)throw new Error()
 const body=await response.json() as {success:boolean;data:{docs:BlogPost[];totalDocs:number}}
 if(!body.success)throw new Error()
 return {...body.data,page:input.page}
 }catch{return {docs:[],totalDocs:0,page:input.page,error:'Articles could not be loaded. Please try again.'}}
}
