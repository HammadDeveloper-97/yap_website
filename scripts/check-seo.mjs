// Run against a started server: node scripts/check-seo.mjs http://localhost:3000
// Verifies per-language SEO metadata on every page (title, description, Open Graph, canonical, hreflang, html lang/dir).
const base = process.argv[2] || 'http://localhost:3000';
const pages = ['', '/about', '/leadership', '/objectives', '/news', '/news/2026-12-19-president-punjab-appointment', '/news/2026-11-19-president-bahawalpur-appointment', '/join', '/documents', '/gallery', '/contact'];
const urdu = /[\u0600-\u06FF]/, latinWords = /[A-Za-z]{3,}/g;
const meta = (h, k) => (h.match(new RegExp(`<meta[^>]+(?:name|property)="${k}"[^>]+content="([^"]*)"`)) || h.match(new RegExp(`<meta[^>]+content="([^"]*)"[^>]+(?:name|property)="${k}"`)) || [])[1];
const dec = (s = '') => s.replace(/&amp;/g, '&').replace(/&#x27;/g, "'").replace(/&quot;/g, '"');
let bad = 0, rows = [];
for (const lang of ['en', 'ur']) for (const p of pages) {
  const url = `${base}/${lang}${p}`; const h = await (await fetch(url)).text();
  const title = dec((h.match(/<title>([^<]*)<\/title>/) || [])[1]); const desc = dec(meta(h, 'description')); const ogt = dec(meta(h, 'og:title')); const ogd = dec(meta(h, 'og:description'));
  const loc = meta(h, 'og:locale'), site = dec(meta(h, 'og:site_name'));
  const canon = (h.match(/<link rel="canonical" href="([^"]*)"/) || [])[1]; const alts = [...h.matchAll(/<link rel="alternate" hrefLang="([^"]*)"/g)].map((m) => m[1]).sort().join(',');
  const htmlTag = (h.match(/<html[^>]*>/) || [''])[0];
  const errs = [];
  if (!title || !desc) errs.push('missing title/description');
  if (lang === 'ur') {
    if (!urdu.test(title)) errs.push('title has no Urdu');
    if (!urdu.test(desc)) errs.push('description has no Urdu');
    if (!urdu.test(ogt) || !urdu.test(ogd)) errs.push('og:title/description not Urdu');
    if (loc !== 'ur_PK') errs.push('og:locale ' + loc);
    if (!urdu.test(site)) errs.push('og:site_name not Urdu');
    if (!/lang="ur" dir="rtl"/.test(htmlTag)) errs.push('html lang/dir');
    if (/Youth Alliance Pakistan/.test(title)) errs.push('English brand in title');
  } else {
    if (urdu.test(title) || urdu.test(desc)) errs.push('Urdu text in English metadata');
    if (loc !== 'en_GB') errs.push('og:locale ' + loc);
    if (!/lang="en" dir="ltr"/.test(htmlTag)) errs.push('html lang/dir');
  }
  if (!canon || !canon.includes(`/${lang}${p}`)) errs.push('canonical ' + canon);
  if (alts !== 'en,ur,x-default') errs.push('hreflang ' + alts);
  if (title !== ogt && !title.startsWith(ogt)) errs.push('og:title differs from title');
  if (errs.length) bad++;
  rows.push(`${errs.length ? '✗' : '✓'} ${lang}${p || '/'}  | ${title} | ${desc.slice(0, 70)}…${errs.length ? '  <= ' + errs.join('; ') : ''}`);
}
console.log(rows.join('\n')); console.log(bad ? `\n${bad} page(s) with SEO problems` : `\nSEO check passed for ${rows.length} pages`); process.exit(bad ? 1 : 0);
