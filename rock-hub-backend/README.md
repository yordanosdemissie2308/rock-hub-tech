# Rock Hub Backend

Fastify + TypeScript API using Supabase Auth, Postgres, and Storage. Admin sessions use HttpOnly cookies; administrator-only actions require a matching active `admins` record.

## Environment

Copy `.env.example` to a private `.env` and fill in the Supabase URL, publishable key, server-only secret key, and storage bucket. Never put the secret key in the admin dashboard. Set `ADMIN_PASSWORD_RESET_REDIRECT_URL` to the admin site origin; local default is `http://localhost:5173/`. Production startup requires an explicit redirect URL.

## Development and deploy

- `npm run dev` starts the local API on `PORT` (default 4000).
- `npm run typecheck` checks TypeScript.
- `npm test` runs unit tests.
- `npm run build` compiles to `dist/`.
- `npm start` starts the compiled server.
- `npm run admin:bootstrap` runs the explicit one-time administrator bootstrap. Set `BOOTSTRAP_ADMIN_PASSWORD` only in the private backend environment first. It will not change existing passwords.

Apply reviewed SQL migrations manually in Supabase; this application never runs migrations at startup. Do not run the bootstrap until the `admins` table exists.

## Authentication endpoints

- `POST /api/admins/login`
- `GET /api/admins/me`
- `POST /api/admins/refresh`
- `POST /api/admins/logout`
- `POST /api/admins/password-reset`
- `POST /api/admins/password-update`

The password-reset route only dispatches mail for active administrator records and returns the same confirmation for eligible and ineligible addresses. The password update requires a valid Supabase recovery access token and a still-active admin row. Requests are rate-limited.

## Supabase Auth recovery setup

Set the Supabase Site URL to the deployed admin origin. In Authentication → URL Configuration allow the exact production values of `ADMIN_PASSWORD_RESET_REDIRECT_URL` and `ADMIN_ACCOUNT_EMAIL_REDIRECT_URL` (or use the password recovery value as the account email callback), plus `http://localhost:5173/` for local development. Keep the recovery email template's `{{ .ConfirmationURL }}` hosted verification link so Supabase validates the recovery token before redirecting. Configure a production SMTP provider and recovery email template in Supabase; code cannot verify email delivery.

The deployed dashboard origin is infrastructure-specific and must be supplied by the deployer; do not replace the example with a guessed domain.


## Administrator settings

PATCH /api/admins/me/credentials requires the current password and accepts exactly one of email or password. The server reauthenticates the active administrator with Supabase Auth. Email changes use Supabase's standard confirmation flow; do not disable secure email confirmation. Password changes are never persisted by the dashboard. ADMIN_ACCOUNT_EMAIL_REDIRECT_URL should be added to Supabase Auth's allowed redirect URLs.

