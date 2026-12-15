# Rock Hub Backend

Fastify + TypeScript API using Supabase Auth, Postgres, and Storage. Admin sessions use HttpOnly cookies; administrator-only actions require a matching active `admins` record.

## Environment

Copy `.env.example` to a private `.env` and fill in the Supabase URL, publishable key, server-only secret key, and storage bucket. Never put the secret key in the admin dashboard. Set `ADMIN_PASSWORD_RESET_REDIRECT_URL` to the admin site origin; local default is `http://localhost:5173/`. Production startup requires an explicit redirect URL.

### SMTP (password reset email)

Password reset email is sent by the backend using SMTP (`nodemailer`). Configure:

- `SMTP_HOST` - SMTP server host
- `SMTP_PORT` - SMTP port (usually `587` for STARTTLS, `465` for implicit TLS)
- `SMTP_SECURE` - `true` for port 465/implicit TLS, `false` for STARTTLS on 587 (default inferred from port)
- `SMTP_USER` - SMTP username (provider-specific)
- `SMTP_PASS` - SMTP password/authorization secret (**server-side only**)
- `SMTP_FROM_EMAIL` - sender/from email address
- `SMTP_FROM_NAME` - sender display name
- `SMTP_TLS_REJECT_UNAUTHORIZED` - keep `true` unless you trust a local dev cert

Important provider authorization notes:
- Many providers reject normal mailbox passwords for SMTP. Use the provider's SMTP authorization credential (for Gmail/Google Workspace/Outlook this is typically an **App Password** after enabling required account security settings).
- `SMTP_PASS` is never the admin dashboard password and is never the password being reset.
- The admin reset request can be for any email registered to an active admin account; the reset link is sent to that registered address. SMTP sender credentials are separate server configuration.
- Credentials are never exposed to frontend responses or logs. Backend logs only redacted/diagnostic codes.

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
- `POST /api/admins/password-reset` (rate-limited; generic response to prevent email enumeration)
- `POST /api/admins/password-update` (rate-limited; accepts secure single-use reset token, or legacy Supabase recovery access token)
- `GET /api/admins/email-health` (admin-only; verifies SMTP connection without exposing secrets)

The password-reset route only dispatches mail for active administrator records and returns the same confirmation for eligible and ineligible addresses. Tokens are cryptographically random, stored hashed, single-use, and time-limited. The password update validates the token server-side, updates the Supabase Auth password via admin API, then invalidates reset tokens.

## Supabase Auth recovery setup

Set the Supabase Site URL to the deployed admin origin. Configure `ADMIN_PASSWORD_RESET_REDIRECT_URL` to the admin origin/route that renders the admin login/reset UI (the reset link contains a URL hash token). Legacy Supabase recovery links with `access_token` are also accepted.

The deployed dashboard origin is infrastructure-specific and must be supplied by the deployer; do not replace the example with a guessed domain.

## Administrator settings

`PATCH /api/admins/me/credentials` requires the current password and accepts exactly one of email or password. The server reauthenticates the active administrator with Supabase Auth. Email changes use Supabase's standard confirmation flow; do not disable secure email confirmation. Password changes are never persisted by the dashboard. `ADMIN_ACCOUNT_EMAIL_REDIRECT_URL` should be added to Supabase Auth's allowed redirect URLs.
