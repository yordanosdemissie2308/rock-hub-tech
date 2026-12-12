type LexicalNode={
 type?:string
 text?:string
 format?:number|string
 style?:string
 tag?:string
 listType?:string
 url?:string
 detail?:number
 mode?:string
 version?:number
 relationTo?:string
 indent?:number
 direction?:string|null
 fields?:{url?:string;newTab?:boolean;linkType?:string}|null
 value?:{url?:string;alt?:string}|string|null
 children?:LexicalNode[]
}
type LexicalContent={root?:LexicalNode}
const BLOCK_TAGS=new Set(['P','DIV','SECTION','ARTICLE','MAIN','H1','H2','H3','H4','H5','H6','UL','OL','BLOCKQUOTE','PRE','HR'])
function escapeHtml(value:string){return value.replace(/[&<>"']/g,character=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[character] as string))}
function safeUrl(value:string){if(value.startsWith('/')||value.startsWith('#'))return escapeHtml(value);try{const parsed=new URL(value,typeof window==='undefined'?'http://localhost':window.location.origin);if(['http:','https:','mailto:'].includes(parsed.protocol))return escapeHtml(value)}catch{}return '#'}
function formatText(text:string,format:number){let html=escapeHtml(text).replace(/\n/g,'<br>');if(format&16)html=`<code>${html}</code>`;if(format&8)html=`<u>${html}</u>`;if(format&4)html=`<s>${html}</s>`;if(format&2)html=`<em>${html}</em>`;if(format&1)html=`<strong>${html}</strong>`;return html}
export function lexicalToHtml(content:unknown):string{
 const node=content as LexicalContent|null|undefined
 const convert=(current:LexicalNode|undefined):string=>{
  if(!current)return ''
  if(current.type==='text')return formatText(current.text||'',Number(current.format)||0)
  const children=(current.children||[]).map(convert).join('')
  switch(current.type){
   case 'root':return children
   case 'paragraph':return `<p>${children}</p>`
   case 'heading':{const tag=/^h[1-6]$/.test(current.tag||'')?current.tag!:'h2';return `<${tag}>${children}</${tag}>`}
   case 'list':{const tag=current.listType==='number'?'ol':'ul';return `<${tag}>${children}</${tag}>`}
   case 'listitem':return `<li>${children}</li>`
   case 'quote':return `<blockquote>${children}</blockquote>`
   case 'horizontalrule':return '<hr>'
   case 'linebreak':return '<br>'
   case 'link':{const value=current.fields?.url||current.url||'#';return `<a href="${safeUrl(value)}" target="_blank" rel="noreferrer">${children}</a>`}
   case 'upload':{const value=typeof current.value==='object'?current.value:null;const url=value?.url||current.url;if(!url)return '';return `<img src="${safeUrl(url)}" alt="${escapeHtml(value?.alt||'')}" loading="lazy">`}
   default:return children
  }
 }
 return convert(node?.root)
}
export function lexicalToPlainText(content:unknown):string{
 const node=content as LexicalContent|null|undefined
 const collect=(current:LexicalNode|undefined):string=>{
  if(!current)return ''
  if(current.type==='text')return current.text||''
  const children=(current.children||[]).map(collect).join(current.type==='listitem'?'':'')
  if(current.type==='paragraph'||current.type==='heading'||current.type==='listitem'||current.type==='quote')return children+'\n'
  return children
 }
 return collect(node?.root).replace(/\n{3,}/g,'\n\n').trim()
}
function makeTextNode(text:string,format:number):LexicalNode{return {detail:0,format,mode:'normal',style:'',text,type:'text',version:1} as LexicalNode}
function makeParagraph(children:LexicalNode[]):LexicalNode{return {type:'paragraph',version:1,format:'',indent:0,direction:null,children}}
function makeHeading(tag:string,children:LexicalNode[]):LexicalNode{return {type:'heading',tag,version:1,format:'',indent:0,direction:null,children}}
function makeListNode(element:Element):LexicalNode{
 return {type:'list',listType:element.tagName==='OL'?'number':'bullet',tag:element.tagName.toLowerCase(),version:1,format:'',indent:0,direction:null,children:Array.from(element.children).filter(child=>child.tagName==='LI').map(item=>({type:'listitem',version:1,format:'',indent:0,direction:null,children:inlineChildren(item)}))}
}
function inlineChildren(parent:Node,format=0):LexicalNode[]{
 const nodes:LexicalNode[]=[]
 parent.childNodes.forEach(node=>{
  if(node.nodeType===Node.TEXT_NODE){const text=node.textContent||'';if(text)nodes.push(makeTextNode(text,format));return}
  if(node.nodeType!==Node.ELEMENT_NODE)return
  const element=node as HTMLElement
  const tag=element.tagName
  if(tag==='BR'){nodes.push({type:'linebreak',version:1});return}
  if(tag==='IMG'){const url=element.getAttribute('src')||'';const alt=element.getAttribute('alt')||'';if(url)nodes.push({type:'upload',version:3,relationTo:'media',fields:null,value:{url,alt}});return}
  if(tag==='UL'||tag==='OL'){nodes.push(makeListNode(element));return}
  let nextFormat=format
  if(tag==='B'||tag==='STRONG')nextFormat|=1
  else if(tag==='I'||tag==='EM')nextFormat|=2
  else if(tag==='S'||tag==='STRIKE'||tag==='DEL')nextFormat|=4
  else if(tag==='U')nextFormat|=8
  else if(tag==='CODE')nextFormat|=16
  if(tag==='A'){
   const url=element.getAttribute('href')||''
   nodes.push({type:'link',version:3,format:'',indent:0,direction:null,fields:{url,newTab:true,linkType:'custom'},children:inlineChildren(element,nextFormat)})
   return
  }
  nodes.push(...inlineChildren(element,nextFormat))
 })
 return nodes
}
function hasBlockChild(element:Element){return Array.from(element.children).some(child=>BLOCK_TAGS.has(child.tagName))}
function blockChildren(parent:Node):LexicalNode[]{
 const nodes:LexicalNode[]=[]
 parent.childNodes.forEach(node=>{
  if(node.nodeType===Node.TEXT_NODE){const text=node.textContent||'';if(text.trim())nodes.push(makeParagraph([makeTextNode(text,0)]));return}
  if(node.nodeType!==Node.ELEMENT_NODE)return
  const element=node as HTMLElement
  const tag=element.tagName
  if(tag==='P'||tag==='PRE'){nodes.push(makeParagraph(inlineChildren(element)));return}
  if(/^H[1-6]$/.test(tag)){nodes.push(makeHeading(tag.toLowerCase(),inlineChildren(element)));return}
  if(tag==='UL'||tag==='OL'){nodes.push(makeListNode(element));return}
  if(tag==='BLOCKQUOTE'){nodes.push({type:'quote',version:1,format:'',indent:0,direction:null,children:blockChildren(element)});return}
  if(tag==='HR'){nodes.push({type:'horizontalrule',version:1});return}
  if(tag==='BR')return
  if(tag==='DIV'||tag==='SECTION'||tag==='ARTICLE'||tag==='MAIN'){
   if(hasBlockChild(element))nodes.push(...blockChildren(element))
   else nodes.push(makeParagraph(inlineChildren(element)))
   return
  }
  const inline=inlineChildren(element)
  if(inline.length)nodes.push(makeParagraph(inline))
 })
 return nodes
}
export function htmlToLexical(html:string):unknown{
 const document=typeof window==='undefined'?null:new window.DOMParser().parseFromString(html,'text/html')
 return {root:{type:'root',format:'',indent:0,version:1,direction:null,children:document?blockChildren(document.body):[]}}
}
