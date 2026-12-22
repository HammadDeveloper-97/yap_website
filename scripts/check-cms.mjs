// Run: node --experimental-strip-types scripts/check-cms.mjs
// Verifies the CMS configuration matches the real content files, in both directions.
import fs from 'node:fs';
import assert from 'node:assert/strict';
const { buildCmsConfig, siteFields } = await import('../lib/cms-config.ts');
const cfg = buildCmsConfig('acme/yap-website', 'main');
let problems = [];
const bad = (m) => problems.push(m);

// compare a JSON value against Decap field definitions
function cmp(value, fields, p) {
  const names = new Set(fields.map((f) => f.name));
  for (const k of Object.keys(value)) if (!names.has(k)) bad(`${p}.${k}: present in content but not editable in CMS`);
  for (const f of fields) {
    if (!(f.name in value)) { if (f.required !== false) bad(`${p}.${f.name}: CMS field has no value in content`); continue; }
    const v = value[f.name], q = `${p}.${f.name}`;
    if (f.widget === 'object') cmp(v, f.fields, q);
    else if (f.widget === 'list') {
      if (!Array.isArray(v)) { bad(`${q}: expected list`); continue; }
      if (f.fields) v.forEach((it, i) => typeof it === 'object' ? cmp(it, f.fields, `${q}[${i}]`) : bad(`${q}[${i}]: expected object`));
      else v.forEach((it, i) => typeof it !== 'string' && bad(`${q}[${i}]: expected string`));
    } else if (typeof v !== 'string' && typeof v !== 'boolean') bad(`${q}: unexpected type`);
  }
}
for (const col of cfg.collections) {
  if (col.files) for (const f of col.files) { cmp(JSON.parse(fs.readFileSync(f.file, 'utf8')), f.fields, f.file); }
  else {
    const files = fs.readdirSync(col.folder).filter((x) => x.endsWith('.' + col.extension));
    for (const file of files) {
      const raw = fs.readFileSync(`${col.folder}/${file}`, 'utf8');
      let data;
      if (col.extension === 'json') data = JSON.parse(raw);
      else { const m = raw.match(/^---\n([\s\S]*?)\n---\n/); data = {}; for (const l of m[1].split('\n')) { const k = l.match(/^(\w+):/); if (k) data[k[1]] = l.slice(k[0].length).trim().replace(/^"|"$/g, ''); } data.body = 'x'; }
      const names = new Set(col.fields.map((f) => f.name));
      for (const k of Object.keys(data)) if (!names.has(k)) bad(`${col.folder}/${file}: unknown key "${k}"`);
      for (const f of col.fields) if (f.required !== false && !(f.name in data) && f.name !== 'featured') bad(`${col.folder}/${file}: missing required "${f.name}"`);
      if (col.fields.find((f) => f.name === 'category')) { const opts = col.fields.find((f) => f.name === 'category').options; if (!opts.includes(data.category)) bad(`${file}: category "${data.category}" not an option`); }
    }
  }
}
// English and Urdu must have identical structure
const shape = (v) => Array.isArray(v) ? v.length ? [shape(v[0])] : [] : v && typeof v === 'object' ? Object.fromEntries(Object.keys(v).sort().map((k) => [k, shape(v[k])])) : 'x';
assert.deepEqual(shape(JSON.parse(fs.readFileSync('content/site/en.json', 'utf8'))), shape(JSON.parse(fs.readFileSync('content/site/ur.json', 'utf8'))), 'en.json and ur.json differ in structure');
// Urdu must contain Urdu text, not copied English
const en = JSON.parse(fs.readFileSync('content/site/en.json', 'utf8')), ur = JSON.parse(fs.readFileSync('content/site/ur.json', 'utf8'));
const strings = (v, p = '') => Array.isArray(v) ? v.flatMap((x, i) => strings(x, `${p}[${i}]`)) : v && typeof v === 'object' ? Object.entries(v).flatMap(([k, x]) => strings(x, `${p}.${k}`)) : [[p, v]];
const ue = Object.fromEntries(strings(ur)); const nonUrdu = strings(en).filter(([p]) => !/\.(url|email)$/.test(p) && !/[\u0600-\u06FF]/.test(ue[p] ?? '')).map(([p]) => p);
if (nonUrdu.length) bad(`Urdu values with no Urdu text: ${nonUrdu.join(', ')}`);
// config sanity
const json = JSON.stringify(cfg); assert.ok(!/YOUR|EXAMPLE|unpkg|cdn/i.test(json), 'placeholder or CDN reference in config');
assert.equal(siteFields().length, Object.keys(en).length, 'site field count differs from content sections');
if (problems.length) { console.error('CMS check FAILED:\n- ' + problems.join('\n- ')); process.exit(1); }
console.log(`CMS check passed: ${cfg.collections.length} collections; all content keys editable; en/ur structures identical; every Urdu string contains Urdu text.`);
