// Run: node --experimental-strip-types scripts/test-oauth.mjs
import assert from 'node:assert/strict';
import vm from 'node:vm';
const o = await import('../lib/oauth.ts');
let n = 0; const ok = (name, fn) => Promise.resolve(fn()).then(() => { n++; console.log('  ✓', name); });

const env = { NODE_ENV: 'production', VERCEL_URL: 'yap-abc.vercel.app', NEXT_PUBLIC_SITE_URL: 'https://youthalliancepakistan.org/', CMS_GITHUB_REPO: 'acme/yap-website', OAUTH_GITHUB_CLIENT_ID: 'id', OAUTH_GITHUB_CLIENT_SECRET: 'sec' };
await ok('allows only configured origins', () => {
  assert.ok(o.isAllowedOrigin('https://youthalliancepakistan.org', env));
  assert.ok(o.isAllowedOrigin('https://yap-abc.vercel.app', env));
  assert.ok(!o.isAllowedOrigin('https://evil.example', env));
  assert.ok(!o.isAllowedOrigin('https://youthalliancepakistan.org.evil.example', env));
  assert.ok(!o.isAllowedOrigin('http://localhost:3000', env), 'localhost not allowed in production');
});
await ok('repo placeholder or missing values fail closed', () => {
  assert.deepEqual(o.missingConfig({}), ['CMS_GITHUB_REPO', 'OAUTH_GITHUB_CLIENT_ID', 'OAUTH_GITHUB_CLIENT_SECRET']);
  assert.ok(!o.repoConfigured({ CMS_GITHUB_REPO: 'YOUR-GITHUB-ACCOUNT/yap-website' }));
  assert.ok(!o.repoConfigured({ CMS_GITHUB_REPO: 'not a repo' }));
  assert.deepEqual(o.missingConfig(env), []);
});
await ok('state comparison', () => { assert.ok(o.safeEqual('abc', 'abc')); assert.ok(!o.safeEqual('abc', 'abd')); assert.ok(!o.safeEqual('', '')); assert.ok(!o.safeEqual('a', 'ab')); });
await ok('random state is long and unique', () => { const a = o.randomHex(24), b = o.randomHex(24); assert.equal(a.length, 48); assert.notEqual(a, b); });
await ok('inline JSON cannot break out of the script', () => assert.ok(!/[<>&]/.test(o.scriptJson({ a: '</script><img src=x onerror=alert(1)>&' }))));

const html = o.callbackHtml('success', { token: 'TOKEN123', provider: 'github' }, 'https://youthalliancepakistan.org', 'NONCE');
await ok('callback page never uses a wildcard target and carries the nonce', () => {
  assert.ok(!/postMessage\([^)]*'\*'/.test(html)); assert.ok(html.includes('nonce="NONCE"')); assert.ok(html.includes('"https://youthalliancepakistan.org"'));
});
function run(htmlText, hasOpener = true) {
  const script = htmlText.match(/<script[^>]*>([\s\S]*)<\/script>/)[1];
  const posted = []; const listeners = [];
  const opener = { postMessage: (m, t) => posted.push([m, t]) };
  const win = { opener: hasOpener ? opener : null, addEventListener: (t, f) => listeners.push(f), removeEventListener() {}, close() {} };
  const document = { body: { textContent: '' } };
  vm.runInNewContext(script, { window: win, document, setTimeout: (f) => f(), JSON });
  return { posted, listeners, opener, document };
}
await ok('popup handshake: only the opener on our origin receives the token', () => {
  const r = run(html);
  assert.deepEqual(r.posted[0], ['authorizing:github', 'https://youthalliancepakistan.org']);
  const send = r.listeners[0];
  send({ origin: 'https://evil.example', source: r.opener, data: 'authorizing:github' });
  send({ origin: 'https://youthalliancepakistan.org', source: { other: 1 }, data: 'authorizing:github' });
  send({ origin: 'https://youthalliancepakistan.org', source: r.opener, data: 'something else' });
  assert.equal(r.posted.length, 1, 'no token sent for wrong origin, wrong sender or wrong message');
  send({ origin: 'https://youthalliancepakistan.org', source: r.opener, data: 'authorizing:github' });
  assert.equal(r.posted.length, 2);
  assert.ok(r.posted[1][0].startsWith('authorization:github:success:') && r.posted[1][0].includes('TOKEN123'));
  assert.equal(r.posted[1][1], 'https://youthalliancepakistan.org');
});
await ok('popup without opener sends nothing', () => { const r = run(html, false); assert.equal(r.posted.length, 0); assert.ok(r.document.body.textContent.length > 0); });

const mk = (steps) => { let i = 0; return async (url) => { const s = steps[i++]; assert.ok(url.startsWith(s.url), `unexpected ${url}`); return { ok: s.ok ?? true, json: async () => s.body }; }; };
await ok('token issued only to users with push access', async () => {
  assert.deepEqual(await o.exchangeCode('c', env, mk([{ url: 'https://github.com/login/oauth/access_token', body: { access_token: 'T' } }, { url: 'https://api.github.com/repos/acme/yap-website', body: { permissions: { push: true } } }])), { ok: true, token: 'T' });
  assert.deepEqual(await o.exchangeCode('c', env, mk([{ url: 'https://github.com/login/oauth/access_token', body: { access_token: 'T' } }, { url: 'https://api.github.com/repos/', body: { permissions: { push: false } } }])), { ok: false, reason: 'no-write-access' });
  assert.deepEqual(await o.exchangeCode('c', env, mk([{ url: 'https://github.com/login/oauth/access_token', body: { error: 'bad_verification_code' } }])), { ok: false, reason: 'exchange' });
  assert.deepEqual(await o.exchangeCode('c', {}, mk([])), { ok: false, reason: 'misconfigured' });
});
console.log(`\n${n} OAuth tests passed`);
