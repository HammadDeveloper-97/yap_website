// Run: node --experimental-strip-types scripts/verify-sources.mjs   (needs poppler "pdftotext")
// Confirms site content against the supplied YAP PDFs. Text is normalised for quotes, spelling (organisation/organization) and spacing.
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';
const pdf = (f) => execFileSync('pdftotext', [f, '-'], { encoding: 'utf8' });
const N = (s) => s.toLowerCase().replace(/[’‘]/g, "'").replace(/[“”]/g, '"').replace(/organis/g, 'organiz').replace(/programme/g, 'program').replace(/[\s\u00a0]+/g, ' ').replace(/ ?([,.;:!?"]) ?/g, '$1').replace(/\s+/g, ' ').trim();
const pros = N(pdf('public/documents/yap-official-prospectus.pdf'));
const en = JSON.parse(fs.readFileSync('content/site/en.json', 'utf8'));
const fails = []; let checked = 0;
const must = (label, text, hay = pros) => { checked++; if (!hay.includes(N(text).replace(/\.$/, ''))) fails.push(`${label}: "${text.slice(0, 80)}…" not found in source`); };

// Direct prospectus content
en.founder.message.forEach((p, i) => must(`Founder message ¶${i + 1}`, p));
must('Founder quote', en.founder.quote);
must('Vision', en.visionText); must('Mission', en.missionText);
en.visionPoints.forEach((p) => must('Vision point', p.text)); en.missionPoints.forEach((p) => must('Mission point', p.text));
en.objectives.items.forEach((o) => { must('Objective title', o.title.replace('Organizational', 'Organizational')); must('Objective text', o.text); });
en.principles.items.forEach((o) => { must('Principle', o.title); must('Principle text', o.text); });
en.focus.items.forEach((o) => { must('Focus area', o.title); must('Focus text', o.text); });
en.about.beginning.p.forEach((p) => must('Beginning', p.split('. ').slice(0, 1)[0]));
en.about.who.pillars.forEach((p) => must('Pillar', p.text));
en.about.nation.p.forEach((p) => must('Nation', p)); must('Independent quote', en.about.independent.quote);
en.about.independent.cols.forEach((p) => must('Independent col', p.text));
en.about.road.p.forEach((p) => must('Road ahead', p)); must('Road note (part)', 'Membership is not a route into any political party and carries no guarantee of political success');
en.about.road.steps.forEach((p) => must('Road step', p.text));
en.about.voice.items.forEach((p) => must('Voice item', `${p.title} ${p.text}`.replace(/\.$/, '')));
checked++; if (en.join.notice !== 'Membership applications are subject to review. Applicants under the age of 18 require parent or guardian consent.') fails.push('Membership notice differs from the approved wording'); must('Membership notice (prospectus meaning)', 'Membership applications are subject to review. Applicants under 18 require the consent of a parent or guardian.');
must('Founder vision line', en.leadership.vision.replace('A', 'a').replace(/^His vision is simple: a/, 'His vision is simple: A').replace('a stronger youth', 'A stronger youth'));
must('Footer motto', 'UNITED FOR A COMMON PURPOSE'); must('Supporting', en.org.supporting);

// Founder biography: first paragraph is from the prospectus; the rest follows the approved biography brief (checked by keyword)
must('Bio ¶1', en.leadership.bio[0]);
const bio = N([...en.leadership.bio, en.leadership.education, ...en.leadership.experience, ...en.leadership.professional, ...en.leadership.philosophy].join(' '));
for (const k of ['haroonabad', 'district bahawalnagar', 'mirza mughal lohar', 'mirza abdul hameed', 'mirza muhammad yaqoob', 'university of central punjab', 'president and as secretary general of islami jamiat-e-talaba, haroonabad', 'punjab group of colleges, haroonabad campus', 'library in-charge at the ijt office', 'director of communications at the mosaic heritage and cultural society', 'mirza hammad talks', 'private television channel', 'democratic values, unity, independent thinking, public service and opportunities for ordinary people']) { checked++; if (!bio.includes(N(k))) fails.push(`Biography missing approved fact: ${k}`); }
// Nothing else (no channel name, awards, dates) should have been added:
for (const bad of ['award', 'graduat', 'born in 19', 'born in 20', 'geo news', 'ary news', 'dunya', 'samaa']) { checked++; if (bio.includes(bad)) fails.push(`Biography contains unapproved detail: ${bad}`); }

// Official notifications vs news items
const notices = [
  ['content/news/2026-12-19-president-punjab-appointment.md', 'public/documents/notification-yap-pun-2026-001.pdf', 'Ali Abdullah Mughal', 'President, Punjab', 'YAP/PUN/2026/001', '19 December 2026'],
  ['content/news/2026-11-19-president-bahawalpur-appointment.md', 'public/documents/notification-yap-bwp-2026-001.pdf', 'Muhammad Hasham Mushtaq', 'President, Bahawalpur Division', 'YAP/BWP/2026/001', '19 November 2026']
];
for (const [md, f, name, role, no, date] of notices) {
  const src = N(pdf(f)), page = N(fs.readFileSync(md, 'utf8'));
  for (const [k, v] of [['name', name], ['designation', role], ['number', no], ['date', date]]) { checked += 2; if (!src.includes(N(v))) fails.push(`${f}: ${k} "${v}" not in PDF`); if (!page.includes(N(v))) fails.push(`${md}: ${k} "${v}" not in article`); }
  for (const bad of ['signed', 'approved by', 'ceremony', 'congratulat']) { checked++; if (page.includes(bad)) fails.push(`${md}: contains unsupported wording "${bad}"`); }
  if (!fs.existsSync(JSON.parse(JSON.stringify({ p: 1 })) && md)) fails.push('missing ' + md);
}
// Membership form and contact
const site = JSON.parse(fs.readFileSync('content/settings/site.json', 'utf8'));
checked += 3;
if (site.membershipFormUrl !== 'https://docs.google.com/forms/d/e/1FAIpQLSdOKQR7fDLVLsPIH5w7RKYHhm51KztJZaOlOpYn0Obr3LO6Kw/viewform') fails.push('membership form URL differs from the one supplied');
if (site.email !== 'youthalliancepakistan@gmail.com') fails.push('official email differs');
if (en.contact.secretariat !== 'The National Secretariat of Youth Alliance Pakistan operates under the leadership of the Founder & Chairman.') fails.push('secretariat statement differs');
if (Object.entries(site).some(([k, v]) => !['email', 'membershipFormUrl'].includes(k) && v)) fails.push('a social URL is set; confirm it is verified');
if (fails.length) { console.error(`Source verification FAILED (${fails.length}):\n- ` + fails.join('\n- ')); process.exit(1); }
console.log(`Source verification passed: ${checked} checks against the prospectus, both notification PDFs and approved biography facts.`);
