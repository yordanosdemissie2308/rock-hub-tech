import { redirect } from 'next/navigation'
import type { NextRequest } from 'next/server'

export function GET(request: NextRequest) {
  const host = request.headers.get('host')
  const origin = host ? `${request.nextUrl.protocol}//${host}` : process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'
  const logoutRedirect = new URL('/', origin).toString()
  redirect(`/api/admins/logout?redirect=${encodeURIComponent(logoutRedirect)}`)
}
