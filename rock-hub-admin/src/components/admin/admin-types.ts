import type {Category,Folder,Inquiry,Media,Post,Relation,Tag} from '../../lib/payload-api'

export type Section='overview'|'posts'|'categories'|'tags'|'media'|'inquiries'|'account'
export type Notice={kind:'success'|'error';message:string}
export type LoadedData={posts:Post[];categories:Category[];tags:Tag[];media:Media[];inquiries:Inquiry[];folders:Folder[]}
export const emptyData:LoadedData={posts:[],categories:[],tags:[],media:[],inquiries:[],folders:[]}
export const sections:Array<{id:Section;label:string}>=[
 {id:'overview',label:'Overview'},{id:'posts',label:'Insights / Posts'},
 {id:'categories',label:'Categories'},{id:'tags',label:'Tags'},
 {id:'media',label:'Media library'},{id:'inquiries',label:'Inquiries'},{id:'account',label:'Settings'},
]
export function relationId<T extends {id:string}>(value:Relation<T>):string{return typeof value==='string'?value:value?.id||''}
export function relationName<T extends {id:string;name:string}>(value:Relation<T>):string{return typeof value==='string'?value:value?.name||'â€”'}
export function formatDate(value?:string|null){if(!value)return 'â€”';return new Intl.DateTimeFormat(undefined,{dateStyle:'medium'}).format(new Date(value))}
export function slugify(value:string){return value.normalize('NFKD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')}
export function plainTextContent(value:string){const children=value.split(/\n{2,}/).map((paragraph)=>({children:[{detail:0,format:0,mode:'normal',style:'',text:paragraph.trim(),type:'text',version:1}],direction:null,format:'',indent:0,type:'paragraph',version:1})).filter((paragraph)=>paragraph.children[0].text);return {root:{children,direction:null,format:'',indent:0,type:'root',version:1}}}

