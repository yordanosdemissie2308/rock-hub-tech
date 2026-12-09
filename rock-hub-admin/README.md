# Rock Hub Tech Admin

Standalone React + Vite administrator dashboard for the Fastify backend.

## Local development

1. Install dependencies with `npm install`.
2. Set `VITE_API_URL` to the backend origin only (no trailing `/api`); local development uses `http://localhost:4000`.
3. Start `rock-hub-backend`, then run `npm run dev` here. The backend CORS allowlist must include the dashboard origin, normally `http://localhost:5173`.

The dashboard sends passwords and reset tokens only to the backend over the configured API origin. It uses backend-managed HttpOnly cookies for sessions and never stores credentials or tokens in browser storage. The Settings page changes the administrator login email (with Supabase email confirmation) or password after reauthenticating with the current password.

## Administrator authentication

- Login: `POST /api/admins/login`; the backend rejects accounts that do not have an active `admins` row.
- Session: `GET /api/admins/me`, `POST /api/admins/refresh`, and `POST /api/admins/logout`.
- Forgot password: `POST /api/admins/password-reset`. The confirmation is deliberately the same for eligible and ineligible email addresses.
- Password update: `POST /api/admins/password-update` with the recovery access token and new password. The recovery access token is held in component memory only and removed from the URL fragment before display.

## Settings and account changes

The admin login email is the username. `PATCH /api/admins/me/credentials` accepts the current password and exactly one new email or password. Email changes use Supabase confirmation and update the `admins.email` mirror on the next authenticated request. Configure `ADMIN_ACCOUNT_EMAIL_REDIRECT_URL` to the same approved dashboard callback origin as the password recovery redirect. Password changes require the current password and never use the Supabase secret in Vite.

## Password recovery configuration

Set `ADMIN_PASSWORD_RESET_REDIRECT_URL` in the backend environment to the admin dashboard origin that should receive the Supabase recovery callback. Local value: `http://localhost:5173/`. Production value: `https://<production-admin-origin>/` (replace with the deployed dashboard origin; do not include an API path).

In Supabase Dashboard → Authentication → URL Configuration:

- Set the Site URL to the deployed admin dashboard origin used as the project default.
- Add the exact production admin reset URL and `http://localhost:5173/` to Redirect URLs.
- The recovery email template should retain Supabase's hosted `{{ .ConfirmationURL }}` verification link so Supabase can validate the recovery token and redirect to the configured URL. Do not put a raw token in application logs or email links you construct yourself.
- Configure and verify an SMTP sender/provider and the Reset Password template. Email delivery is not confirmed by this repository.

## One-time initial administrator bootstrap

After the reviewed Supabase schema is applied, set `BOOTSTRAP_ADMIN_PASSWORD` in the backend's private environment and run `npm run admin:bootstrap` from `rock-hub-backend`. It creates or links the single `RockHub@gmail.com` Supabase Auth account to one active `admins` row. The operation checks for existing accounts, preserves an existing row ID, and never changes an existing password. Do not run it repeatedly as routine deployment setup.

No Supabase service or secret key belongs in Vite variables. Keep all privileged credentials in the backend environment.


## Content tools

Posts load category, tag, and media records when opened. The featured-image picker supports selecting an existing media record, uploading and selecting an image, and previewing an external URL. External URLs cannot be saved as featured images because the current backend schema requires a media.id relationship. Categories and tags use the existing create, update, and delete endpoints; deletion prompts for confirmation. Media can be searched, filtered by folders, edited, and deleted through existing backend endpoints. Upload feedback is an in-progress state rather than a percentage because the existing API client uses fetch without upload progress events.


