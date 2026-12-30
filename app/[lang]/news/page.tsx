import NewsBrowser from '@/components/NewsBrowser';
import { getCopy } from '@/lib/copy';
import { allNews, fmtDate } from '@/lib/content';
import { Locale } from '@/lib/site';
import { pageMeta } from '@/lib/meta';

export async function generateMetadata(props: { params: Promise<{ lang: Locale }> }) {
  const params = await props.params;
  const c = getCopy(params.lang); return pageMeta(params.lang, '/news', c.news.eyebrow, c.news.pageIntro);
}
export default async function News(props: { params: Promise<{ lang: Locale }> }) {
  const params = await props.params;
  const lang = params.lang; const c = getCopy(lang);
  const items = allNews().sort((a, b) => Number(b.featured) - Number(a.featured) || (a.date < b.date ? 1 : -1)).map((n) => ({
    slug: n.slug, title: lang === 'ur' && n.title_ur ? n.title_ur : n.title, summary: lang === 'ur' && n.summary_ur ? n.summary_ur : n.summary,
    date: n.date, dateLabel: fmtDate(n.date, lang), category: n.category, featured: n.featured, image: n.image
  }));
  return (
    <>
      <section className="pagehead"><div className="wrap"><div className="eyebrow">{c.news.eyebrow}</div><h1>{c.news.title}</h1><p>{c.news.pageIntro}</p></div></section>
      <section className="section"><div className="wrap"><NewsBrowser items={items} lang={lang} c={c.news} /></div></section>
    </>
  );
}
