import type { FastifyInstance, FastifyRequest } from "fastify"
import { table } from "../repositories/database.js"
import { fail } from "../lib/errors.js"
import { requireAdmin } from "./auth.js"
const tables: Record<string, string> = { posts: "posts", "blog-categories": "blog_categories", tags: "tags", media: "media", folders: "folders", inquiries: "inquiries" }
let destinationColumnAvailable: boolean | undefined
let destinationProbedAt = 0
export async function destinationEnabled() {
  if (destinationColumnAvailable === true) return true
  if (destinationColumnAvailable === false && Date.now() - destinationProbedAt < 60_000) return false
  const probe = await table("posts").select("destination").limit(1)
  if (!probe.error) destinationColumnAvailable = true
  else if (probe.error.code === "42703" || probe.error.code === "PGRST204") destinationColumnAvailable = false
  destinationProbedAt = Date.now()
  return destinationColumnAvailable === true
}
export const camel = (row: any): any => Array.isArray(row) ? row.map(camel) : row && typeof row === "object" ? Object.fromEntries(Object.entries(row).map(([k, v]) => [k === "_status" ? k : k.replace(/_([a-z])/g, (_, c) => c.toUpperCase()), camel(v)])) : row
const hydrate = (row: any) => { const d = camel(row); if (d?.postTags) d.tags = d.postTags.map((x: any) => x.tag).filter(Boolean); return d }

export function logDbError(context: string, error: any, reqLog?: any) {
  const payload = { context, code: error?.code, message: error?.message, details: error?.details, hint: error?.hint }
  if (reqLog?.error) reqLog.error(payload, "Database operation failed")
  else console.error("[db]", JSON.stringify(payload))
}

export function dbFail(error: any, context = "database"): never {
  logDbError(context, error)
  if (error?.code === "23505") fail(409, "A record with that value already exists", "CONFLICT")
  if (error?.code === "23503") fail(409, "A related record is missing or still in use", "RELATIONSHIP_ERROR")
  const msg = String(error?.message || "")
  if ((error?.code === "42703" || error?.code === "PGRST204") && msg.includes("destination")) fail(503, "Apply the reviewed post destinations migration before saving destination settings", "SCHEMA_MIGRATION_REQUIRED")
  if (error?.code === "42P01" || error?.code === "PGRST205" || (msg.toLowerCase().includes("relation") && msg.toLowerCase().includes("does not exist"))) fail(503, "A required database table is missing. Apply the reviewed Supabase migrations for this environment.", "DB_SCHEMA_MISSING")
  if (error?.code === "42703" || error?.code === "PGRST204") fail(503, "The database schema is out of date for this request. Apply the reviewed Supabase migrations.", "DB_SCHEMA_MISMATCH")
  fail(400, "Database operation failed", "DATABASE_ERROR")
}
export function checked<T>(result: { data: T | null; error: any }, context = "database"): T { if (result.error) dbFail(result.error, context); if (result.data === null) fail(404, "Record not found", "NOT_FOUND"); return result.data }
const response = (data: unknown, message = "OK") => ({ success: true, data, message })
const postSelect = "*,category:blog_categories(*),featuredImage:media(*),postTags:post_tags(tag:tags(*))"
const postSummaryFields = "id,title,slug,excerpt,author,_status,published_at,updated_at,created_at,category_id,featured_image_id,seo,created_by,updated_by"
async function postSummarySelect() { return postSummaryFields + ((await destinationEnabled()) ? ",destination" : "") + ",category:blog_categories(*),featuredImage:media(*),postTags:post_tags(tag:tags(*))" }
const sortColumns: Record<string, string> = { created: "created_at", updated: "updated_at", published: "published_at", title: "title" }
type Query = { page?: string; limit?: string; draft?: string; search?: string; category?: string; destination?: string; status?: string; sort?: string; order?: string; summary?: string }
export async function registerReadRoutes(app: FastifyInstance) {
  app.get("/api/:collection", async (req: FastifyRequest) => {
    const { collection } = req.params as { collection: string }; if (!tables[collection]) fail(404, "Collection not found", "NOT_FOUND"); if (["inquiries", "folders"].includes(collection)) await requireAdmin(req)
    const q = req.query as Query; const page = Math.max(1, Number(q.page) || 1), limit = Math.min(100, Math.max(1, Number(q.limit) || 50))
    const includeDrafts = Boolean(req.admin && q.draft === "true")
    const select = collection === "posts" ? (q.summary === "true" ? await postSummarySelect() : postSelect) : "*"
    let query = table(tables[collection]).select(select, { count: "exact" })
    const sort = q.sort ?? (collection === "posts" && !includeDrafts ? "published" : "updated")
    query = query.order(sortColumns[sort] ?? "updated_at", { ascending: q.order === "asc", nullsFirst: false })
    query = query.range((page - 1) * limit, page * limit - 1)
    if (collection === "posts") {
      const now = new Date().toISOString()
      if (!includeDrafts) {
        query = query.eq("_status", "published")
        if (q.status === "scheduled") query = query.gt("published_at", now)
        else query = query.or(`published_at.is.null,published_at.lte.${now}`)
      } else if (q.status === "draft") {
        query = query.eq("_status", "draft")
      } else if (q.status === "published") {
        query = query.eq("_status", "published").or(`published_at.is.null,published_at.lte.${now}`)
      } else if (q.status === "scheduled") {
        query = query.eq("_status", "published").gt("published_at", now)
      }
      if (q.category) query = query.eq("category_id", q.category)
      if (["blog", "insights"].includes(q.destination || "") && (await destinationEnabled())) query = query.or(`destination.eq.${q.destination},destination.eq.both,destination.is.null`)
      if (q.search) { const safe = q.search.replace(/[^a-zA-Z0-9 -]/g, " ").trim().slice(0, 100); if (safe) query = query.or("title.ilike.%" + safe + "%,excerpt.ilike.%" + safe + "%,author.ilike.%" + safe + "%") }
    }
    const result = await query; if (result.error) { logDbError(`list:${collection}`, result.error, req.log); dbFail(result.error, `list:${collection}`) } const docs = (result.data || []).map(hydrate); const totalDocs = result.count ?? docs.length
    return response({ docs, totalDocs, totalPages: Math.ceil(totalDocs / limit), page, limit })
  })
  app.get("/api/posts/slug/:slug", async (req: FastifyRequest) => { const slug = (req.params as { slug: string }).slug; const destination = (req.query as { destination?: string }).destination; let q = table("posts").select(postSelect).eq("slug", slug); if (!req.admin) { const now = new Date().toISOString(); q = q.eq("_status", "published").or(`published_at.is.null,published_at.lte.${now}`) } if (["blog", "insights"].includes(destination || "") && (await destinationEnabled())) q = q.or(`destination.eq.${destination},destination.eq.both,destination.is.null`); const r = await q.maybeSingle(); if (r.error) { logDbError("posts.bySlug", r.error, req.log); dbFail(r.error, "posts.bySlug") } if (!r.data) fail(404, "Post not found", "NOT_FOUND"); return response(hydrate(r.data)) })
  app.get("/api/posts/id/:id", { preHandler: requireAdmin }, async (req: FastifyRequest) => { const id = (req.params as { id: string }).id; const r = await table("posts").select(postSelect).eq("id", id).maybeSingle(); if (r.error) { logDbError("posts.byId", r.error, req.log); dbFail(r.error, "posts.byId") } if (!r.data) fail(404, "Post not found", "NOT_FOUND"); return response(hydrate(r.data)) })
}
