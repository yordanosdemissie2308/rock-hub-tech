import {BrandLogo} from './BrandLogo'
import type {Section} from './admin-types'
export function BrandLoader({label='Loading Rock Hub…',full=false,compact=false}:{label?:string;full?:boolean;compact?:boolean}){
 return <div className={`brand-loader${full?' full':''}${compact?' compact':''}`} role="status" aria-live="polite">
  <div className="brand-loader-mark"><BrandLogo/><span className="loader-ring" aria-hidden="true"/></div>
  <div className="brand-loader-copy"><p>{label}</p></div>
 </div>
}
export function SectionSkeleton({section}:{section:Section}){
 const rows=section==='media'?6:8
 return <div className="section-skeleton" role="status" aria-label="Loading content">
  <div className="skeleton skeleton-title"/>
  <div className="skeleton skeleton-line short"/>
  {section==='overview'?<div className="skeleton-stats">{Array.from({length:4},(_,index)=><div className="skeleton skeleton-stat" key={index}/>)}</div>
   :section==='media'?<div className="skeleton-grid">{Array.from({length:6},(_,index)=><div className="skeleton skeleton-card" key={index}/>)}</div>
   :<div className="panel skeleton-table"><div className="skeleton skeleton-row header"/>{Array.from({length:rows},(_,index)=><div className="skeleton skeleton-row" key={index}/>)}</div>}
 </div>
}
