import fs from 'node:fs';
import path from 'node:path';
import matter from 'gray-matter';
import { remark } from 'remark';
import html from 'remark-html';

const root = path.join(process.cwd(), 'content');

export type NewsItem = {
  slug: string; title: string; title_ur?: string; date: string; category: string; featured: boolean;
  summary: string; summary_ur?: string; image?: string; attachment?: string; body: string; body_ur?: string;
};
export type DocItem = { slug: string; title: string; title_ur?: string; category: string; description?: string; description_ur?: string; date?: string; file: string };
export type GalleryItem = { slug: string; title: string; title_ur?: string; category: string; image: string; alt: string; alt_ur?: string; date?: string };

const files = (dir: string, ext: string) => {
  const d = path.join(root, dir);
  return fs.existsSync(d) ? fs.readdirSync(d).filter((f) => f.endsWith(ext)) : [];
};

export function allNews(): NewsItem[] {
  return files('news', '.md')
    .map((f) => {
      const { data, content } = matter(fs.readFileSync(path.join(root, 'news', f), 'utf8'));
      return {
        slug: f.replace(/\.md$/, ''), title: data.title, title_ur: data.title_ur || undefined,
        date: new Date(data.date).toISOString().slice(0, 10), category: data.category, featured: !!data.featured,
        summary: data.summary || '', summary_ur: data.summary_ur || undefined, image: data.image || undefined,
        attachment: data.attachment || undefined, body: content, body_ur: data.body_ur || undefined
      } as NewsItem;
    })
    .sort((a, b) => (a.date < b.date ? 1 : -1));
}

export function newsBySlug(slug: string) { return allNews().find((n) => n.slug === slug); }

export async function md(src: string): Promise<string> {
  return String(await remark().use(html).process(src));
}

const readJson = <T,>(dir: string): T[] =>
  files(dir, '.json').map((f) => ({ slug: f.replace(/\.json$/, ''), ...JSON.parse(fs.readFileSync(path.join(root, dir, f), 'utf8')) }));

export const allDocs = (): DocItem[] => readJson<DocItem>('documents').sort((a, b) => ((a.date || '') < (b.date || '') ? 1 : -1));
export const allGallery = (): GalleryItem[] => readJson<GalleryItem>('gallery');

export const fmtDate = (iso: string, lang: 'en' | 'ur') =>
  new Date(iso + 'T00:00:00Z').toLocaleDateString(lang === 'ur' ? 'ur-PK' : 'en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
