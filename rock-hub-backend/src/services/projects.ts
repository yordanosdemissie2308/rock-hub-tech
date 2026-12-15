import type {z} from 'zod'
import {projectInput,projectPatchInput} from '../lib/schemas.js'

function normalizeUrl(value:unknown){return typeof value==='string'&&value.trim()?value.trim():null}
function normalizeText(value:unknown){return typeof value==='string'&&value.trim()?value.trim():null}
function normalizeCapabilities(value:unknown){return Array.isArray(value)?value.map(v=>String(v).trim()).filter(Boolean):[]}

export function newProjectRecord(p:z.output<typeof projectInput>,adminId:string){
 const now=new Date().toISOString()
 return {
  name:p.name.trim(),
  slug:p.slug.trim(),
  short_description:normalizeText(p.shortDescription),
  description:normalizeText(p.description),
  sector:normalizeText(p.sector),
  platform_type:p.platformType,
  website_url:normalizeUrl(p.websiteUrl),
  android_url:normalizeUrl(p.androidUrl),
  ios_url:normalizeUrl(p.iosUrl),
  additional_url:normalizeUrl(p.additionalUrl),
  logo_url:normalizeUrl(p.logoUrl),
  cover_image_url:normalizeUrl(p.coverImageUrl),
  capabilities:normalizeCapabilities(p.capabilities),
  status:p.status,
  featured:Boolean(p.featured),
  display_order:Number.isFinite(p.displayOrder)?p.displayOrder:0,
  created_by:adminId,
  updated_by:adminId,
  created_at:now,
  updated_at:now,
 }
}

export function projectUpdateRecord(p:z.output<typeof projectPatchInput>,adminId:string){
 const b:any={updated_by:adminId,updated_at:new Date().toISOString()}
 if(p.name!==undefined)b.name=p.name.trim()
 if(p.slug!==undefined)b.slug=p.slug.trim()
 if(p.shortDescription!==undefined)b.short_description=normalizeText(p.shortDescription)
 if(p.description!==undefined)b.description=normalizeText(p.description)
 if(p.sector!==undefined)b.sector=normalizeText(p.sector)
 if(p.platformType!==undefined)b.platform_type=p.platformType
 if(p.websiteUrl!==undefined)b.website_url=normalizeUrl(p.websiteUrl)
 if(p.androidUrl!==undefined)b.android_url=normalizeUrl(p.androidUrl)
 if(p.iosUrl!==undefined)b.ios_url=normalizeUrl(p.iosUrl)
 if(p.additionalUrl!==undefined)b.additional_url=normalizeUrl(p.additionalUrl)
 if(p.logoUrl!==undefined)b.logo_url=normalizeUrl(p.logoUrl)
 if(p.coverImageUrl!==undefined)b.cover_image_url=normalizeUrl(p.coverImageUrl)
 if(p.capabilities!==undefined)b.capabilities=normalizeCapabilities(p.capabilities)
 if(p.status!==undefined)b.status=p.status
 if(p.featured!==undefined)b.featured=Boolean(p.featured)
 if(p.displayOrder!==undefined)b.display_order=p.displayOrder
 return b
}
