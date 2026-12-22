import fs from 'node:fs';
import path from 'node:path';
import type { Content, Copy, Pair, Ui } from './types';
import ui from './ui.json';

export type { Copy } from './types';

// CMS stores [heading, text] pairs as {title, text} objects; convert them back to tuples.
function revive(v: unknown): unknown {
  if (Array.isArray(v)) {
    if (v.length && v.every((x) => x && typeof x === 'object' && !Array.isArray(x) && Object.keys(x).sort().join() === 'text,title')) return v.map((x: { title: string; text: string }) => [x.title, x.text] as Pair);
    return v.map(revive);
  }
  if (v && typeof v === 'object') return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, revive(x)]));
  return v;
}

// Fail the build with a clear message if a required section was deleted in the CMS.
const REQUIRED = ['org', 'about', 'vmEyebrow', 'visionText', 'visionPoints', 'missionText', 'missionPoints', 'objectives', 'principles', 'focus', 'founder', 'leadership', 'contact', 'join'];

const cache: Partial<Record<'en' | 'ur', Copy>> = {};
export function getCopy(lang: 'en' | 'ur'): Copy {
  if (cache[lang]) return cache[lang]!;
  const file = path.join(process.cwd(), 'content/site', `${lang}.json`);
  const raw = JSON.parse(fs.readFileSync(file, 'utf8'));
  for (const k of REQUIRED) if (!(k in raw)) throw new Error(`content/site/${lang}.json is missing the "${k}" section.`);
  const content = revive(raw) as Content;
  const u = (ui as unknown as Record<'en' | 'ur', Ui & { contact: { form: Ui['contact']['form'] } }>)[lang];
  const merged = { ...u, ...content, contact: { ...content.contact, ...u.contact } } as unknown as Copy;
  return (cache[lang] = merged);
}
