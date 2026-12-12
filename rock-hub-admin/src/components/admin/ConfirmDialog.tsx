import type {ReactNode} from 'react'
export function ConfirmDialog({title,message,confirmLabel='Delete',busy=false,danger=true,onCancel,onConfirm}:{title:string;message:ReactNode;confirmLabel?:string;busy?:boolean;danger?:boolean;onCancel:()=>void;onConfirm:()=>void}){
 return <div className="modal-backdrop" role="presentation" onMouseDown={event=>{if(event.target===event.currentTarget&&!busy)onCancel()}}>
  <section className="panel modal compact-modal confirm-dialog" role="alertdialog" aria-modal="true" aria-labelledby="confirm-title">
   <div className="panel-heading"><div><p className="eyebrow">CONFIRM ACTION</p><h3 id="confirm-title">{title}</h3></div></div>
   <div className="confirm-message">{message}</div>
   <div className="modal-actions">
    <button type="button" className="button quiet" disabled={busy} onClick={onCancel}>Cancel</button>
    <button type="button" className={danger?'button danger':'button primary'} disabled={busy} onClick={onConfirm}>{busy?'Working…':confirmLabel}</button>
   </div>
  </section>
 </div>
}
