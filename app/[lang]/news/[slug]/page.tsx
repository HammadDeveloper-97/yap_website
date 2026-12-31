import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getCopy } from '@/lib/copy';
import { allNews, fmtDate, md, newsBySlug } from '@/lib/content';
import { Locale, locales } from '@/lib/site';
import { pageMeta } from '@/lib/meta';

export const dynamicParams = false;
export function generateStaticParams() { return locales.flatMap((lang) => allNews().map((n) => ({ lang, slug: n.slug }))); }

export async function generateMetadata(props: { params: Promise<{ lang: Locale; slug: string }> }) {
  const params = await props.params;
  const n = newsBySlug(params.slug); if (!n) return {};
  const t = params.lang === 'ur' && n.title_ur ? n.title_ur : n.title;
  const d = params.lang === 'ur' && n.summary_ur ? n.summary_ur : n.summary;
  return pageMeta(params.lang, `/news/${n.slug}`, t, d);
}

export default async function Article(props: { params: Promise<{ lang: Locale; slug: string }> }) {
  const params = await props.params;
  const lang = params.lang; const c = getCopy(lang);
  const n = newsBySlug(params.slug); if (!n) notFound();
  const ur = lang === 'ur' && !!n.body_ur;
  const body = await md(ur ? n.body_ur! : n.body);
  const title = lang === 'ur' && n.title_ur ? n.title_ur : n.title;
  return (
    <section className="section"><div className="wrap article">
      <p><Link className="link" href={`/${lang}/news`}>{c.news.back}</Link></p>
      <div className="meta" style={{ marginTop: '2rem' }}>{c.news.cats[n.category] || n.category} · {c.news.published} {fmtDate(n.date, lang)}</div>
      <h1 style={{ fontSize: 'clamp(1.8rem,4vw,2.8rem)' }}>{title}</h1>
      {lang === 'ur' && !n.body_ur && <div className="notice">{c.news.translationNote}</div>}
      {n.image && <img className="hero-img" src={n.image} alt={title} />}
      <div className="prose" dangerouslySetInnerHTML={{ __html: body }} />
      {n.attachment && <p style={{ marginTop: '2rem' }}><a className="btn dark" href={n.attachment} download>{c.news.attachment}</a></p>}
    </div></section>
  );
}
