import {z} from 'zod'
export const slugSchema=z.string().min(1).max(190).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/)
export const postInput=z.object({title:z.string().trim().min(1).max(180),slug:slugSchema,excerpt:z.string().trim().min(1).max(320),featuredImage:z.string().min(1),category:z.string().min(1),tags:z.array(z.string()).default([]),author:z.string().trim().min(1).max(100),publishedAt:z.string().datetime().nullable().optional(),content:z.record(z.string(),z.unknown()),seo:z.object({title:z.string().max(180).optional(),description:z.string().max(320).optional()}).nullable().optional(),destination:z.enum(['blog','insights','both']).nullable().optional(),_status:z.enum(['draft','published']).default('draft')}).strict()
export const postPatchInput=postInput.partial().extend({tags:z.array(z.string()).optional(),_status:z.enum(['draft','published']).optional()}).strict()
export const categoryInput=z.object({name:z.string().trim().min(1).max(70),slug:z.string().min(1).max(90).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),description:z.string().max(280).optional()}).strict()
export const inquiryInput=z.object({name:z.string().trim().min(2).max(100),email:z.string().trim().email().max(254),phone:z.string().trim().max(30).regex(/^[+()\d\s.-]*$/).optional().or(z.literal('')),organization:z.string().trim().min(2).max(150),subject:z.string().trim().min(3).max(160).optional(),service:z.string().min(1),message:z.string().trim().min(30).max(5000),consent:z.literal(true)}).strict()
export const inquiryStatuses=['new','reviewing','responded','closed'] as const
export const inquiryStatusInput=z.object({status:z.enum(inquiryStatuses)}).strict()
export const externalMediaInput=z.object({url:z.string().trim().url().max(2048).refine(value=>{try{return ['http:','https:'].includes(new URL(value).protocol)}catch{return false}},{message:'Only HTTP and HTTPS image URLs are accepted'}),alt:z.string().trim().min(1).max(500)}).strict()
export const siteSections=['home','about','portfolio','services','contact','navigation'] as const
export type SiteSection=(typeof siteSections)[number]
function safeContentValue(value:unknown,depth=0):boolean{
 if(depth>8)return false
 if(typeof value==='string')return value.length<=5000
 if(typeof value==='number')return Number.isFinite(value)
 if(typeof value==='boolean'||value===null)return true
 if(Array.isArray(value))return value.length<=100&&value.every(item=>safeContentValue(item,depth+1))
 if(typeof value==='object')return Object.entries(value as Record<string,unknown>).length<=80&&Object.entries(value as Record<string,unknown>).every(([key,item])=>key.length<=80&&!key.startsWith('$')&&safeContentValue(item,depth+1))
 return false
}
const siteContentValue=z.custom<Record<string,unknown>>(value=>Boolean(value)&&typeof value==='object'&&!Array.isArray(value)&&safeContentValue(value)&&JSON.stringify(value).length<=250_000,{message:'Website content is not valid or is too large'})
export const siteContentInput=z.object({data:siteContentValue}).strict()
const optionalUrl=z.string().trim().url().max(2048).refine(value=>{try{return ['http:','https:'].includes(new URL(value).protocol)}catch{return false}},{message:'Only HTTP and HTTPS URLs are accepted'}).or(z.literal('')).optional().nullable()
const optionalText=(max:number)=>z.string().trim().max(max).optional().nullable().or(z.literal(''))
const capabilitiesSchema=z.array(z.string().trim().min(1).max(160)).max(50).default([])

export const projectStatusSchema=z.enum(['draft','published','archived'])
export const projectPlatformSchema=z.enum(['Website','Mobile Application','Website and Mobile Application','Digital Platform','Other'])

const projectBase={
 name:z.string().trim().min(1).max(180),
 slug:z.string().trim().min(1).max(190).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
 shortDescription:optionalText(500),
 description:optionalText(10000),
 sector:optionalText(120),
 platformType:projectPlatformSchema.default('Website'),
 websiteUrl:optionalUrl,
 androidUrl:optionalUrl,
 iosUrl:optionalUrl,
 additionalUrl:optionalUrl,
 logoUrl:optionalUrl,
 coverImageUrl:optionalUrl,
 capabilities:capabilitiesSchema,
 status:projectStatusSchema.default('draft'),
 featured:z.boolean().default(false),
 displayOrder:z.coerce.number().int().min(-9999).max(999999).default(0),
}

export const projectInput=z.object(projectBase).strict()
export const projectPatchInput=z.object({
 name:projectBase.name.optional(),
 slug:projectBase.slug.optional(),
 shortDescription:projectBase.shortDescription,
 description:projectBase.description,
 sector:projectBase.sector,
 platformType:projectPlatformSchema.optional(),
 websiteUrl:optionalUrl,
 androidUrl:optionalUrl,
 iosUrl:optionalUrl,
 additionalUrl:optionalUrl,
 logoUrl:optionalUrl,
 coverImageUrl:optionalUrl,
 capabilities:z.array(z.string().trim().min(1).max(160)).max(50).optional(),
 status:projectStatusSchema.optional(),
 featured:z.boolean().optional(),
 displayOrder:z.coerce.number().int().min(-9999).max(999999).optional(),
}).strict()
