import { NextResponse } from 'next/server';
import { isAllowedOrigin, missingConfig, randomHex } from '@/lib/oauth';

export const dynamic = 'force-dynamic';
const page = (msg: string, status: number) => new NextResponse(`<!doctype html><meta charset="utf-8"><title>CMS login</title><p>${msg}</p>`, { status, headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' } });

// Step 1: send the editor to GitHub. Fails closed if the CMS is not configured or the origin is not approved.
export async function GET(req: Request) {
  const missing = missingConfig(process.env);
  if (missing.length) return page(`The CMS login is not configured yet. Missing environment variables: ${missing.join(', ')}. See docs/CMS-SETUP.md.`, 503);
  const origin = new URL(req.url).origin;
  if (!isAllowedOrigin(origin, process.env)) return page('This address is not an approved CMS origin. Add it to OAUTH_ALLOWED_ORIGINS (see docs/CMS-SETUP.md).', 403);
  const state = randomHex(24);
  const url = new URL('https://github.com/login/oauth/authorize');
  url.searchParams.set('client_id', process.env.OAUTH_GITHUB_CLIENT_ID!);
  url.searchParams.set('redirect_uri', `${origin}/api/callback`);
  url.searchParams.set('scope', 'repo');
  url.searchParams.set('state', state);
  url.searchParams.set('allow_signup', 'false');
  const res = NextResponse.redirect(url);
  res.cookies.set('oauth_state', state, { httpOnly: true, secure: origin.startsWith('https'), sameSite: 'lax', maxAge: 600, path: '/api' });
  res.headers.set('Cache-Control', 'no-store');
  return res;
}
