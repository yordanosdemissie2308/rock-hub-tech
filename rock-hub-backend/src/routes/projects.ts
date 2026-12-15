import type { FastifyInstance, FastifyRequest } from "fastify"
import { table } from "../repositories/database.js"
import { fail } from "../lib/errors.js"
import { projectInput, projectPatchInput } from "../lib/schemas.js"
import { newProjectRecord, projectUpdateRecord } from "../services/projects.js"
import { requireAdmin } from "./auth.js"
import { camel, checked, dbFail, logDbError } from "./read.js"

const ok = (data: unknown, message = "OK") => ({ success: true, data, message })
const projectSelect = "id,name,slug,short_description,description,sector,platform_type,website_url,android_url,ios_url,additional_url,logo_url,cover_image_url,capabilities,status,featured,display_order,created_at,updated_at,created_by,updated_by"
type Q = { page?: string; limit?: string; search?: string; status?: string; featured?: string; sort?: string; order?: string }

export async function registerProjectRoutes(app: FastifyInstance) {
  app.get("/api/projects", async (req: FastifyRequest) => {
    const q = req.query as Q; const page = Math.max(1, Number(q.page) || 1), limit = Math.min(100, Math.max(1, Number(q.limit) || 100))
    let query = table("projects").select(projectSelect, { count: "exact" }).eq("status", "published")
    if (q.featured === "true") query = query.eq("featured", true)
    if (q.search) { const safe = q.search.replace(/[^a-zA-Z0-9 -]/g, " ").trim().slice(0, 100); if (safe) query = query.or(`name.ilike.%${safe}%,short_description.ilike.%${safe}%,sector.ilike.%${safe}%`) }
    const sort = q.sort === "name" ? "name" : q.sort === "created" ? "created_at" : q.sort === "updated" ? "updated_at" : "display_order"
    query = query.order(sort, { ascending: q.order === "desc" ? false : true, nullsFirst: false }).order("updated_at", { ascending: false })
    const result = await query.range((page - 1) * limit, page * limit - 1)
    if (result.error) { logDbError("projects.listPublic", result.error, req.log); dbFail(result.error, "projects.listPublic") }
    const docs = (result.data || []).map(camel); const totalDocs = result.count ?? docs.length
    return ok({ docs, totalDocs, totalPages: Math.ceil(totalDocs / Math.max(limit, 1)), page, limit })
  })

  app.get("/api/projects/:slug", async (req: FastifyRequest) => {
    const slug = (req.params as { slug: string }).slug
    const r = await table("projects").select(projectSelect).eq("slug", slug).eq("status", "published").maybeSingle()
    if (r.error) { logDbError("projects.bySlug", r.error, req.log); dbFail(r.error, "projects.bySlug") }
    if (!r.data) fail(404, "Project not found", "NOT_FOUND")
    return ok(camel(r.data))
  })

  app.get("/api/admin/projects", { preHandler: requireAdmin }, async (req: FastifyRequest) => {
    const q = req.query as Q; const page = Math.max(1, Number(q.page) || 1), limit = Math.min(200, Math.max(1, Number(q.limit) || 200))
    let query = table("projects").select(projectSelect, { count: "exact" })
    if (q.status && ["draft", "published", "archived"].includes(q.status)) query = query.eq("status", q.status)
    if (q.featured === "true") query = query.eq("featured", true); if (q.featured === "false") query = query.eq("featured", false)
    if (q.search) { const safe = q.search.replace(/[^a-zA-Z0-9 -]/g, " ").trim().slice(0, 100); if (safe) query = query.or(`name.ilike.%${safe}%,slug.ilike.%${safe}%,short_description.ilike.%${safe}%,sector.ilike.%${safe}%`) }
    const sortMap: Record<string, string> = { name: "name", created: "created_at", updated: "updated_at", status: "status", order: "display_order" }
    const sort = sortMap[q.sort || "updated"] || "updated_at"
    query = query.order(sort, { ascending: q.order === "asc" ? true : sort === "display_order" || sort === "name" ? true : false, nullsFirst: false }).order("updated_at", { ascending: false })
    const result = await query.range((page - 1) * limit, page * limit - 1)
    if (result.error) { logDbError("projects.listAdmin", result.error, req.log); dbFail(result.error, "projects.listAdmin") }
    const docs = (result.data || []).map(camel); const totalDocs = result.count ?? docs.length
    return ok({ docs, totalDocs, totalPages: Math.ceil(totalDocs / Math.max(limit, 1)), page, limit })
  })

  app.get("/api/admin/projects/:id", { preHandler: requireAdmin }, async (req: FastifyRequest) => {
    const id = (req.params as { id: string }).id
    const r = await table("projects").select(projectSelect).eq("id", id).maybeSingle()
    if (r.error) { logDbError("projects.getAdmin", r.error, req.log); dbFail(r.error, "projects.getAdmin") }
    if (!r.data) fail(404, "Project not found", "NOT_FOUND")
    return ok(camel(r.data))
  })

  app.post("/api/admin/projects", { preHandler: requireAdmin }, async (req: FastifyRequest) => {
    const p = projectInput.parse(req.body)
    const row: any = newProjectRecord(p, req.admin!.id)
    const result = await table("projects").insert(row).select(projectSelect).single()
    if (result.error) { logDbError("projects.create", result.error, req.log); dbFail(result.error, "projects.create") }
    return ok(camel(result.data), "Created")
  })

  app.patch("/api/admin/projects/:id", { preHandler: requireAdmin }, async (req: FastifyRequest) => {
    const id = (req.params as { id: string }).id
    const p = projectPatchInput.parse(req.body)
    const b = projectUpdateRecord(p, req.admin!.id)
    if (Object.keys(b).length <= 2) fail(400, "No project changes provided", "VALIDATION_ERROR")
    const result = await table("projects").update(b).eq("id", id).select(projectSelect).single()
    if (result.error) { logDbError("projects.update", result.error, req.log); dbFail(result.error, "projects.update") }
    return ok(camel(result.data), "Updated")
  })

  app.delete("/api/admin/projects/:id", { preHandler: requireAdmin }, async (req: FastifyRequest) => {
    const id = (req.params as { id: string }).id
    const result = await table("projects").delete().eq("id", id).select("id").single()
    checked(result, "projects.delete")
    return ok(null, "Deleted")
  })
}
