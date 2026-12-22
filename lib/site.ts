import fs from 'node:fs';
import path from 'node:path';

export const locales = ['en', 'ur'] as const;
export type Locale = (typeof locales)[number];
export const isLocale = (v: string): v is Locale => (locales as readonly string[]).includes(v);

/** The base URL is never hard-coded: env var, then Vercel's own variables, then localhost. */
export function siteUrl(): string {
  const explicit = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (explicit) return explicit.replace(/\/$/, '');
  const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL || process.env.VERCEL_URL;
  if (vercel) return `https://${vercel}`;
  return 'http://localhost:3000';
}

export type SiteSettings = {
  email: string;
  membershipFormUrl: string;
  instagram?: string; facebook?: string; x?: string; youtube?: string; linkedin?: string; tiktok?: string;
};

export function settings(): SiteSettings {
  const file = path.join(process.cwd(), 'content/settings/site.json');
  return JSON.parse(fs.readFileSync(file, 'utf8'));
}
