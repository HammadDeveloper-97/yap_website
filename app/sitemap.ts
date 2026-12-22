import type { MetadataRoute } from 'next';
import { allNews } from '@/lib/content';
import { locales, siteUrl } from '@/lib/site';

export default function sitemap(): MetadataRoute.Sitemap {
  const base = siteUrl();
  const pages = ['', '/about', '/leadership', '/objectives', '/news', '/join', '/documents', '/gallery', '/contact'];
  const out: MetadataRoute.Sitemap = [];
  for (const l of locales) {
    for (const p of pages) out.push({ url: `${base}/${l}${p}`, changeFrequency: p === '/news' ? 'weekly' : 'monthly', priority: p === '' ? 1 : 0.7, alternates: { languages: { en: `${base}/en${p}`, ur: `${base}/ur${p}` } } });
    for (const n of allNews()) out.push({ url: `${base}/${l}/news/${n.slug}`, lastModified: n.date, priority: 0.6 });
  }
  return out;
}
