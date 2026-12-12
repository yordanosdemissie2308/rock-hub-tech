import {useEffect,useRef} from 'react'
import {htmlToLexical,lexicalToHtml} from '../../lib/rich-text'
type Props={initialContent:unknown;onChange:(content:unknown)=>void;label?:string}
export function RichTextEditor({initialContent,onChange,label='Post body'}:Props){
 const surface=useRef<HTMLDivElement>(null)
 const initialized=useRef(false)
 useEffect(()=>{
  if(!surface.current||initialized.current)return
  surface.current.innerHTML=lexicalToHtml(initialContent)
  initialized.current=true
 },[initialContent])
 function emit(){if(surface.current)onChange(htmlToLexical(surface.current.innerHTML))}
 function command(name:string,value?:string){document.execCommand(name,false,value);emit();surface.current?.focus()}
 function link(){const url=window.prompt('Link URL (https://… or /path)');if(url)command('createLink',url)}
 return <div className="rich-editor">
  <div className="rich-toolbar" role="toolbar" aria-label="Formatting options">
   <button type="button" title="Bold" aria-label="Bold" onMouseDown={event=>event.preventDefault()} onClick={()=>command('bold')}><strong>B</strong></button>
   <button type="button" title="Italic" aria-label="Italic" onMouseDown={event=>event.preventDefault()} onClick={()=>command('italic')}><em>I</em></button>
   <button type="button" title="Underline" aria-label="Underline" onMouseDown={event=>event.preventDefault()} onClick={()=>command('underline')}><u>U</u></button>
   <span className="rich-divider" aria-hidden="true"/>
   <button type="button" title="Heading 2" onMouseDown={event=>event.preventDefault()} onClick={()=>command('formatBlock','H2')}>H2</button>
   <button type="button" title="Heading 3" onMouseDown={event=>event.preventDefault()} onClick={()=>command('formatBlock','H3')}>H3</button>
   <button type="button" title="Paragraph" onMouseDown={event=>event.preventDefault()} onClick={()=>command('formatBlock','P')}>P</button>
   <button type="button" title="Quote" onMouseDown={event=>event.preventDefault()} onClick={()=>command('formatBlock','BLOCKQUOTE')}>Quote</button>
   <span className="rich-divider" aria-hidden="true"/>
   <button type="button" title="Bulleted list" aria-label="Bulleted list" onMouseDown={event=>event.preventDefault()} onClick={()=>command('insertUnorderedList')}>•</button>
   <button type="button" title="Numbered list" aria-label="Numbered list" onMouseDown={event=>event.preventDefault()} onClick={()=>command('insertOrderedList')}>1.</button>
   <button type="button" title="Link" onMouseDown={event=>event.preventDefault()} onClick={link}>Link</button>
   <button type="button" title="Clear formatting" onMouseDown={event=>event.preventDefault()} onClick={()=>command('removeFormat')}>Clear</button>
  </div>
  <div ref={surface} className="rich-surface" contentEditable suppressContentEditableWarning role="textbox" aria-multiline="true" aria-label={label} data-placeholder="Write the article body. Use the toolbar to add headings, lists, quotes, and links." onInput={emit} onBlur={emit}/>
 </div>
}
