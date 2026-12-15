import type {Category,Folder,Inquiry,Media,Post,PostStatus,Relation,Tag} from '../../lib/payload-api'

export type Section='overview'|'posts'|'categories'|'tags'|'media'|'inquiries'|'projects'|'account'
export type Notice={kind:'success'|'error';message:string}
export type LoadedData={posts:Post[];categories:Category[];tags:Tag[];media:Media[];inquiries:Inquiry[];folders:Folder[]}
export const emptyData:LoadedData={posts:[],categories:[],tags:[],media:[],inquiries:[],folders:[]}
export const sections:Array<{id:Section;label:string}>=[
 {id:'overview',label:'Overview'},{id:'posts',label:'Insights / Posts'},
 {id:'categories',label:'Categories'},{id:'tags',label:'Tags'},
 {id:'media',label:'Media library'},{id:'inquiries',label:'Inquiries'},{id:'projects',label:'Projects'},{id:'account',label:'Settings'},
]
export function relationId<T extends {id:string}>(value:Relation<T>):string{return typeof value==='string'?value:value?.id||''}
export function relationName<T extends {id:string;name:string}>(value:Relation<T>):string{return typeof value==='string'?value||'—':value?.name||'—'}
export function formatDate(value?:string|null){if(!value)return '—';const date=new Date(value);return Number.isNaN(date.getTime())?'—':new Intl.DateTimeFormat(undefined,{dateStyle:'medium'}).format(date)}
export function formatDateTime(value?:string|null){if(!value)return '—';const date=new Date(value);return Number.isNaN(date.getTime())?'—':new Intl.DateTimeFormat(undefined,{dateStyle:'medium',timeStyle:'short'}).format(date)}
export function slugify(value:string){return value.normalize('NFKD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')}
export function postStatus(post:Pick<Post,'_status'|'publishedAt'>):PostStatus{
 if(post._status==='draft')return 'draft'
 if(post.publishedAt&&new Date(post.publishedAt).getTime()>Date.now())return 'scheduled'
 return 'published'
}
export function statusLabel(status:PostStatus){return status==='scheduled'?'Scheduled':status==='published'?'Published':'Draft'}
export function plainTextContent(value:string){const children=value.split(/\n{2,}/).map((paragraph)=>({children:[{detail:0,format:0,mode:'normal',style:'',text:paragraph.trim(),type:'text',version:1}],direction:null,format:'',indent:0,type:'paragraph',version:1})).filter((paragraph)=>paragraph.children[0].text);return {root:{children,direction:null,format:'',indent:0,type:'root',version:1}}}

