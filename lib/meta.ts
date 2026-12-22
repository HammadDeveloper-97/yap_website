import type { Metadata } from 'next';
import { Locale, siteUrl } from './site';
import { getCopy } from './copy';

export function pageMeta(lang: Locale, path: string, title: string, description: string): Metadata {
  const url = `${siteUrl()}/${lang}${path}`;
  const brand = getCopy(lang).org.name;
  return {
    title, description,
    alternates: { canonical: url, languages: { en: `${siteUrl()}/en${path}`, ur: `${siteUrl()}/ur${path}`, 'x-default': `${siteUrl()}/en${path}` } },
    openGraph: { title, description, url, siteName: brand, type: 'website', locale: lang === 'ur' ? 'ur_PK' : 'en_GB', images: [{ url: `${siteUrl()}/images/logo.png`, width: 683, height: 683, alt: brand }] },
    twitter: { card: 'summary', title, description }
  };
}
