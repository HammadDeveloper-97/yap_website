// Dependency-free helpers for the GitHub OAuth flow used by the CMS login. Unit-tested in scripts/test-oauth.mjs.

export type Env = Record<string, string | undefined>;

const norm = (u: string) => u.trim().replace(/\/+$/, '').toLowerCase();

/** Origins that may receive an authentication token. Never derived from request headers alone. */
export function allowedOrigins(env: Env): string[] {
  const out = new Set<string>();
  (env.OAUTH_ALLOWED_ORIGINS || '').split(',').filter(Boolean).forEach((o) => out.add(norm(o)));
  if (env.NEXT_PUBLIC_SITE_URL) out.add(norm(env.NEXT_PUBLIC_SITE_URL));
  if (env.VERCEL_PROJECT_PRODUCTION_URL) out.add(norm(`https://${env.VERCEL_PROJECT_PRODUCTION_URL}`));
  if (env.VERCEL_URL) out.add(norm(`https://${env.VERCEL_URL}`));
  if (env.NODE_ENV !== 'production') { out.add('http://localhost:3000'); out.add('http://localhost:3111'); }
  return [...out];
}
export const isAllowedOrigin = (origin: string, env: Env) => allowedOrigins(env).includes(norm(origin));

export function repoConfigured(env: Env): boolean {
  const r = (env.CMS_GITHUB_REPO || '').trim();
  return /^[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+$/.test(r) && !/YOUR|EXAMPLE/i.test(r);
}
export function missingConfig(env: Env): string[] {
  const m: string[] = [];
  if (!repoConfigured(env)) m.push('CMS_GITHUB_REPO');
  if (!env.OAUTH_GITHUB_CLIENT_ID) m.push('OAUTH_GITHUB_CLIENT_ID');
  if (!env.OAUTH_GITHUB_CLIENT_SECRET) m.push('OAUTH_GITHUB_CLIENT_SECRET');
  return m;
}

export function safeEqual(a: string, b: string): boolean {
  if (a.length !== b.length || a.length === 0) return false;
  let r = 0;
  for (let i = 0; i < a.length; i++) r |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return r === 0;
}
export function randomHex(bytes = 16): string {
  const a = new Uint8Array(bytes); crypto.getRandomValues(a);
  return [...a].map((b) => b.toString(16).padStart(2, '0')).join('');
}

/** JSON safe to embed inside an inline <script>. */
export const scriptJson = (v: unknown) => JSON.stringify(v).replace(/[<>&\u2028\u2029]/g, (c) => '\\u' + c.charCodeAt(0).toString(16).padStart(4, '0'));

/**
 * Page returned to the popup window. It only ever posts the result to `origin` (our own site) and only after
 * receiving the handshake message from the window that opened it (the CMS), from that same origin.
 */
export function callbackHtml(status: 'success' | 'error', content: Record<string, string>, origin: string, nonce: string): string {
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="robots" content="noindex"><title>Signing in</title></head><body><p>Signing in…</p>
<script nonce="${nonce}">(function(){
var origin=${scriptJson(origin)},msg='authorization:github:${status}:'+JSON.stringify(${scriptJson(content)});
var opener=window.opener;
if(!opener){document.body.textContent='Sign-in window lost its parent. Close this window and try again from /admin.';return;}
function onMessage(e){
  if(e.origin!==origin||e.source!==opener||e.data!=='authorizing:github')return;
  window.removeEventListener('message',onMessage);
  opener.postMessage(msg,origin);
  setTimeout(function(){window.close()},300);
}
window.addEventListener('message',onMessage);
opener.postMessage('authorizing:github',origin);
})();</script></body></html>`;
}

export type ExchangeResult = { ok: true; token: string } | { ok: false; reason: 'exchange' | 'no-write-access' | 'misconfigured' | 'timeout' };

/** Swap the OAuth code for a token, then refuse to hand it over unless the user can push to the CMS repository. */
export async function exchangeCode(code: string, env: Env, f: typeof fetch = fetch): Promise<ExchangeResult> {
  if (missingConfig(env).length) return { ok: false, reason: 'misconfigured' };
  const timed = async (url: string, init: RequestInit) => {
    const c = new AbortController(); const t = setTimeout(() => c.abort(), 8000);
    try { return await f(url, { ...init, signal: c.signal }); } finally { clearTimeout(t); }
  };
  try {
    const r = await timed('https://github.com/login/oauth/access_token', {
      method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ client_id: env.OAUTH_GITHUB_CLIENT_ID, client_secret: env.OAUTH_GITHUB_CLIENT_SECRET, code })
    });
    const d = (await r.json()) as { access_token?: string };
    if (!r.ok || !d.access_token) return { ok: false, reason: 'exchange' };
    const repo = await timed(`https://api.github.com/repos/${env.CMS_GITHUB_REPO}`, { headers: { Authorization: `Bearer ${d.access_token}`, Accept: 'application/vnd.github+json', 'User-Agent': 'yap-cms-login' } });
    const info = (await repo.json()) as { permissions?: { push?: boolean } };
    if (!repo.ok || !info.permissions?.push) return { ok: false, reason: 'no-write-access' };
    return { ok: true, token: d.access_token };
  } catch { return { ok: false, reason: 'timeout' }; }
}
