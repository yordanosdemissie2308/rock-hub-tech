# Rock Hub Technology

Corporate website for Rock Hub Technology, built with Next.js App Router, React, TypeScript, Tailwind CSS v4, and Payload CMS on Figma Make.

## Development

The Figma Make lifecycle manages the development server and backend environment. In a standard local environment, install dependencies with `pnpm install`, then run `pnpm dev`.

## Build

Run `pnpm build` to build the Payload and Next.js application. Payload/Figma platform environment values are injected by the Make lifecycle and should not be added as local placeholders.

## Website routes

- `/` — Home
- `/about` — Company story, vision, mission, and principles
- `/technologies` — Seven-platform portfolio
- `/technologies/[slug]` — Platform detail pages
- `/partners` — Strategic partner companies
- `/founders` — Co-founder profiles
- `/brand` — Brand identity concept and palette
- `/insights` — Published articles with search, category filters, and load-more navigation
- `/insights/[slug]` — Individual article, reading time, contents navigation, sharing, and related stories
- `/contact` — Contact information and inquiry form
- `/privacy` and `/terms` — Website privacy notice and terms

## Blog administration

Authorized CMS admins manage content at `/admin` using the native Payload collections:

- **Posts** — title, unique slug, excerpt, Media upload relationship, category, tags, author, rich-text body, publication date, and SEO fields. Payload drafts and scheduled publication are enabled.
- **Blog categories** — managed category names, slugs, and descriptions.
- **Tags** — the existing Payload Tags collection.
- **Media** — the existing Media collection, limited to JPEG, PNG, WebP, and AVIF uploads up to 5 MB.

Post create, update, and delete operations require a Payload admin. Public reads are constrained to published posts whose publication time has arrived. Draft articles and scheduled content remain private. Category deletion is rejected while posts still reference that category. Collection hooks invalidate the Insights list, homepage preview, and both old and current article paths after edits; related Media changes invalidate the articles that use the image.

No sample articles or categories are seeded. Content is managed in Payload and the public Insights page has an empty state until an authorized editor publishes the first article.

## Standalone admin dashboard (Phase 1)

`rock-hub-admin/` is a separate Vite application. It authenticates administrators against the existing Payload `admins` collection and uses the Payload REST API; it does not use Supabase Auth or keep a role/session in browser storage. Payload issues its normal HttpOnly session cookie. Collection access rules remain the authorization boundary.

The dashboard currently reads live Posts, blog categories, Tags, Media, inquiries, and the signed-in administrator. It can create/update posts, create categories, change inquiry status, and upload images to the existing Payload Media collection. It does not delete records. Existing post rich-text bodies are preserved when metadata is edited; use Payload's native editor to change formatted bodies. Services, projects, team, site settings, and audit records do not yet have Payload collections and are intentionally not represented as editable demo data.

### Configure and run

1. Copy `.env.example` to the server's environment configuration and set `PAYLOAD_CORS_ORIGINS` to a comma-separated allowlist of exact dashboard origins. Do not use `*`. Keep `https://admin.example.com` and the Payload API on the same site (for example `https://api.example.com`) so the existing Payload auth cookie can be sent by the browser.
2. Copy `rock-hub-admin/.env.example` to `rock-hub-admin/.env.local` and set `VITE_PAYLOAD_API_URL` to the Payload site's origin. This is public endpoint configuration, not a key.
3. Start the existing Payload/Next.js app and the admin separately (`pnpm dev` at the project root and `npm run dev` from `rock-hub-admin`). Sign in with an existing Payload admin account.

`PAYLOAD_CORS_ORIGINS` is server-only configuration. `VITE_PAYLOAD_API_URL` is intentionally public. Never place Payload, Supabase, or SMTP credentials in a `VITE_*` variable. The `.env.example` files contain placeholders only; no existing environment files are modified by this setup.

The CORS and CSRF allowlists must include the same exact dashboard origin. For a production dashboard, configure the actual HTTPS origin in the Payload deployment environment. If the admin and API are deployed on different sites, review Payload cookie `SameSite`/`Secure` configuration before deployment; this local implementation does not weaken the existing cookie defaults.

### Phase 1 verification scope

The dashboard uses the existing Payload endpoints: `POST /api/admins/login`, `GET /api/admins/me`, `POST /api/admins/logout`, and the Posts, Blog Categories, Tags, Media, and Inquiries REST collection endpoints. Requests use browser credentials and rely on Payload access controls. Validate sign-in, session restoration, post/category create and post update, upload, and inquiry status updates against a connected Payload environment before production use. No delete operation is exposed. This phase does not configure Supabase or transactional email.

## Project structure

- `src/app/(frontend)/` — Public site routes, layouts, contact form, and server action
- `src/components/CompanySite.tsx` — Shared navigation, footer, logo, page intro, and technology cards
- `src/lib/company.ts` — Centralized company and portfolio content
- `src/collections/Inquiries.ts` — Private Payload inquiry records
- `public/` — Figma-exported and project assets

## Content and assets

Company, founder, partner, and product information lives in `src/lib/company.ts`. Founder photos, partner marks, and final approved logo artwork were not supplied; the site labels these as placeholders. Product URLs are included only where provided.

## Contact form

Inquiries are validated server-side and stored in the existing Payload `inquiries` collection. The confirmation is shown only after Payload confirms the record was saved. The collection is private to admins for reading and management.

## Deployment

Use the Figma Make Publish/deploy flow for this generated app. Preview and production delivery depend on the platform-provided Payload/Figma runtime configuration.
