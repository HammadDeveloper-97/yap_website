import { NextResponse } from 'next/server';
import { callbackHtml, exchangeCode, isAllowedOrigin, randomHex, safeEqual } from '@/lib/oauth';

export const dynamic = 'force-dynamic';

// Step 2: validate state and origin, confirm the user may write to the repository, then hand the token only to our own origin.
export async function GET(req: Request) {
  const u = new URL(req.url);
  const origin = u.origin;
  const nonce = randomHex(16);
  const reply = (status: 'success' | 'error', content: Record<string, string>, code = 200) =>
    new NextResponse(callbackHtml(status, content, origin, nonce), {
      status: code,
      headers: {
        'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store', 'Referrer-Policy': 'no-referrer',
        'Content-Security-Policy': `default-src 'none'; script-src 'nonce-${nonce}'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'`,
        'Set-Cookie': 'oauth_state=; Max-Age=0; Path=/api; HttpOnly; SameSite=Lax'
      }
    });

  if (!isAllowedOrigin(origin, process.env)) return reply('error', { message: 'Origin not approved' }, 403);
  const code = u.searchParams.get('code'); const state = u.searchParams.get('state');
  const cookie = (req.headers.get('cookie') || '').split('; ').find((c) => c.startsWith('oauth_state='))?.slice('oauth_state='.length) || '';
  if (u.searchParams.get('error')) return reply('error', { message: 'Sign-in was cancelled' });
  if (!code || !state || !safeEqual(state, cookie)) return reply('error', { message: 'Invalid sign-in state. Please try again.' }, 400);

  const r = await exchangeCode(code, process.env);
  if (!r.ok) {
    const m = r.reason === 'no-write-access' ? 'Your GitHub account does not have write access to this website repository.' : 'Sign-in failed. Please try again.';
    return reply('error', { message: m }, r.reason === 'no-write-access' ? 403 : 502);
  }
  return reply('success', { token: r.token, provider: 'github' });
}
