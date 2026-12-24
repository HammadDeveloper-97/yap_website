import { getCopy } from '@/lib/copy';
import { Locale } from '@/lib/site';
import { pageMeta } from '@/lib/meta';

export async function generateMetadata(props: { params: Promise<{ lang: Locale }> }) {
  const params = await props.params;
  const c = getCopy(params.lang); return pageMeta(params.lang, '/objectives', c.objectives.eyebrow, c.objectives.pageIntro);
}
export default async function Objectives(props: { params: Promise<{ lang: Locale }> }) {
  const params = await props.params;
  const c = getCopy(params.lang);
  return (
    <>
      <section className="pagehead"><div className="wrap"><div className="eyebrow">{c.nav.about}</div><h1>{c.objectives.eyebrow}</h1><p>{c.objectives.pageIntro}</p></div></section>
      <section className="section"><div className="wrap">
        <ol className="olist" style={{ gridTemplateColumns: '1fr', marginTop: 0 }}>
          {c.objectives.items.map(([t, d], i) => (<li key={t} style={{ gridTemplateColumns: '5rem 1fr', padding: '2.2rem 0' }}><span className="n" style={{ fontSize: '3rem' }} aria-hidden="true">{String(i + 1).padStart(2, '0')}</span><div><h2 style={{ fontSize: '1.5rem' }}>{t}</h2><p style={{ fontSize: '1.2rem' }}>{d}</p></div></li>))}
        </ol>
      </div></section>
    </>
  );
}
