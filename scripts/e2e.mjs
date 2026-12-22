// End-to-end checks. Needs: npm i -D puppeteer-core @sparticuz/chromium ; run against a started server.
// Usage: node e2e.mjs <baseUrl-unconfigured> <baseUrl-configured>
import chromium from '@sparticuz/chromium'; import puppeteer from 'puppeteer-core';
const [,, A, B] = process.argv; const results = []; const t = (n, ok, d = '') => { results.push(ok); console.log(`${ok ? '✓' : '✗ FAIL'} ${n}${d ? ' — ' + d : ''}`); };
const b = await puppeteer.launch({ args: chromium.args, executablePath: await chromium.executablePath(), headless: true });
const mk = async (w = 1440, h = 900) => { const p = await b.newPage(); await p.setViewport({ width: w, height: h }); p.errs = []; p.on('pageerror', (e) => p.errs.push(String(e))); p.on('console', (m) => m.type() === 'error' && p.errs.push(m.text())); return p; };
const txt = (p) => p.evaluate(() => document.body.innerText);

// 1 CMS fail-closed when unconfigured
let p = await mk(); await p.goto(A + '/admin', { waitUntil: 'networkidle0' });
let body = await txt(p);
t('CMS /admin unconfigured: login disabled with clear missing-variable list', /not configured yet/.test(body) && /CMS_GITHUB_REPO/.test(body) && /OAUTH_GITHUB_CLIENT_ID/.test(body) && !/Login with GitHub/i.test(body));
let r = await fetch(A + '/api/auth', { redirect: 'manual' }); t('/api/auth unconfigured returns 503 (no redirect to GitHub)', r.status === 503, `status ${r.status}`);

// 2 CMS configured: Decap loads from self-hosted bundle, shows login
p = await mk(); const reqs = []; p.on('request', (q) => reqs.push(q.url())); await p.goto(B + '/admin', { waitUntil: 'load' }); await new Promise((r) => setTimeout(r, 5000));
body = await txt(p);
t('CMS /admin configured: Decap login screen renders', /Login with GitHub/i.test(body), body.replace(/\s+/g, ' ').slice(0, 90));
t('CMS loads no third-party scripts (self-hosted, pinned)', reqs.filter((u) => !u.startsWith(B) && !u.startsWith('data:') && !u.startsWith('blob:')).length === 0, reqs.filter((u) => !u.startsWith(B) && !u.startsWith('data:')).join(', ') || 'none');
t('CMS page has no script errors', p.errs.length === 0, p.errs.slice(0, 2).join(' | '));
r = await fetch(B + '/api/cms-config').then((x) => x.json()); t('/api/cms-config: ready, 5 collections, no secrets', r.ready && r.config.collections.length === 5 && !JSON.stringify(r).includes('testsecret') && r.config.backend.repo === 'acme/yap-website');

// 3 OAuth routes
r = await fetch(B + '/api/auth', { redirect: 'manual' }); const loc = new URL(r.headers.get('location')); const ck = r.headers.get('set-cookie') || '';
t('/api/auth redirects to GitHub with scope=repo, state, callback on same origin', r.status === 307 && loc.host === 'github.com' && loc.searchParams.get('scope') === 'repo' && loc.searchParams.get('state')?.length === 48 && loc.searchParams.get('redirect_uri') === B + '/api/callback');
t('state cookie is HttpOnly, SameSite=Lax, short-lived, path-scoped', /HttpOnly/i.test(ck) && /SameSite=lax/i.test(ck) && /Max-Age=600/i.test(ck) && /Path=\/api/i.test(ck) && ck.includes(loc.searchParams.get('state')));
const http = await import('node:http');
const evil = await new Promise((res) => { const q = http.request({ host: 'localhost', port: new URL(B).port, path: '/api/auth', headers: { Host: 'evil.example', 'X-Forwarded-Host': 'evil.example' } }, (x) => { x.resume(); res([x.statusCode, x.headers.location || '']); }); q.on('error', () => res([0, ''])); q.end(); });
t('spoofed Host / X-Forwarded-Host never yields a redirect or token target on the spoofed origin', evil[0] === 403 || (evil[0] === 307 && !/evil\.example/.test(evil[1])), `status ${evil[0]}`);
r = await fetch(B + '/api/callback?code=abc&state=forged', { headers: { Cookie: 'oauth_state=other' } }); let h = await r.text();
t('/api/callback with forged state: 400, error message, no token, strict CSP', r.status === 400 && /authorization:github:error/.test(h) && !/token/.test(h.replace(/message/g, '')) && /script-src 'nonce-/.test(r.headers.get('content-security-policy') || '') && /no-store/.test(r.headers.get('cache-control') || ''));
r = await fetch(B + '/api/callback'); t('/api/callback without parameters: 400', r.status === 400);
r = await fetch(B + '/api/callback?error=access_denied'); t('/api/callback user-cancelled: error page', /error/.test(await r.text()));

// 4 Navigation, language switch, mobile menu
p = await mk(1440, 900); await p.goto(B + '/en/about', { waitUntil: 'networkidle0' });
await p.click('a.lang'); await p.waitForFunction(() => location.pathname === '/ur/about'); t('language switcher keeps the page (/en/about → /ur/about)', true);
t('Urdu page is RTL with Nastaliq font loaded', await p.evaluate(async () => { await document.fonts.ready; return document.documentElement.dir === 'rtl' && getComputedStyle(document.body).fontFamily.includes('Noto Nastaliq') && document.fonts.check('16px "Noto Nastaliq Urdu"'); }));
p = await mk(390, 844); await p.goto(B + '/en', { waitUntil: 'networkidle0' });
t('mobile: desktop nav hidden, menu button visible', await p.evaluate(() => getComputedStyle(document.querySelector('#primary-nav')).display === 'none' && getComputedStyle(document.querySelector('.burger')).display !== 'none'));
await p.click('.burger'); await new Promise((r) => setTimeout(r, 200));
const links = await p.$$eval('#primary-nav a', (a) => a.map((x) => x.getAttribute('href')));
t('mobile menu opens with all 9 destinations', links.length === 9 && links.includes('/en/documents') && links.includes('/en/gallery') && links.includes('/en/join'), links.join(' '));
t('menu button reports expanded state', await p.$eval('.burger', (e) => e.getAttribute('aria-expanded') === 'true'));
await Promise.all([p.waitForNavigation(), p.click('#primary-nav a[href="/en/leadership"]')]); t('mobile menu link navigates', p.url().endsWith('/en/leadership'));
t('mobile menu closes after navigation', await p.$eval('#primary-nav', (e) => !e.classList.contains('open')));

// 5 Buttons and external links
p = await mk(); await p.goto(B + '/en', { waitUntil: 'networkidle0' });
const hero = await p.$$eval('.hero .btns a', (a) => a.map((x) => x.getAttribute('href'))); t('hero buttons: Discover → About, Become a member → Join', hero[0] === '/en/about' && hero[1] === '/en/join', hero.join(' '));
const form = await p.$eval('a.btn.solid[target=_blank]', (a) => [a.href, a.rel]); t('Apply button opens the official Google Form in a new tab with rel=noopener', form[0] === 'https://docs.google.com/forms/d/e/1FAIpQLSdOKQR7fDLVLsPIH5w7RKYHhm51KztJZaOlOpYn0Obr3LO6Kw/viewform' && /noopener/.test(form[1]));
t('homepage has no placeholder text or invented contact details', !/lorem|TODO|TBD|YOUR-/i.test(await txt(p)) && !/\+92|whatsapp/i.test(await txt(p)));
t('homepage sections present in the required order', await p.evaluate(() => { const ids = [...document.querySelectorAll('main section')].map((s) => s.getAttribute('aria-labelledby') || s.className); const want = ['h-hero', 'strip', 'h-founder', 'h-about', 'h-vm', 'h-obj', 'h-pr', 'h-focus', 'h-news', 'h-join', 'h-docs', 'h-gal', 'h-contact']; return JSON.stringify(ids.map((x) => x.split(' ')[0])) === JSON.stringify(want); }));

// 6 News filtering
await p.goto(B + '/en/news', { waitUntil: 'networkidle0' });
let n = await p.$$eval('.ncard', (a) => a.length); await p.click('.filters button:nth-of-type(3)'); const n2 = await p.$$eval('.ncard', (a) => a.length);
t('news category filter works (2 → 0 for Press Releases, with empty message)', n === 2 && n2 === 0 && /No items match/.test(await txt(p)));
await p.click('.filters button:nth-of-type(1)'); await p.type('.filters input', 'bahawalpur'); t('news search narrows to 1', (await p.$$eval('.ncard', (a) => a.length)) === 1);
await p.goto(B + '/ur/news', { waitUntil: 'networkidle0' }); t('Urdu news list shows Urdu titles', /صدر پنجاب/.test(await txt(p)));
await p.goto(B + '/en/news/2026-12-19-president-punjab-appointment', { waitUntil: 'networkidle0' }); body = await txt(p);
t('article page shows notification details and PDF link', /YAP\/PUN\/2026\/001/.test(body) && (await p.$('a[href$=".pdf"]')) !== null);

// 7 Contact form
await p.goto(B + '/en/contact', { waitUntil: 'networkidle0' });
await p.type('input[name=name]', 'Test User'); await p.type('input[name=email]', 'test@example.com'); await p.type('input[name=subject]', 'Hello'); await p.type('textarea', 'This is a test message from QA.');
await new Promise((r) => setTimeout(r, 3200)); await p.click('form.cf button[type=submit]'); await p.waitForSelector('[role=status] .status', { timeout: 8000 });
t('contact form: without email key configured, user sees the fallback message (not a false success)', /could not be sent/.test(await txt(p)));
t('contact page shows email, secretariat statement, handle; no address/phone', /youthalliancepakistan@gmail.com/.test(await txt(p)) && /National Secretariat of Youth Alliance Pakistan operates under the leadership/.test(await txt(p)) && !/\+92|Street|Road,/.test(await txt(p)));

await b.close(); const fail = results.filter((x) => !x).length; console.log(`\n${results.length - fail}/${results.length} passed`); process.exit(fail ? 1 : 0);
