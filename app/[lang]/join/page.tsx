import { getCopy } from '@/lib/copy';
import { Locale, settings } from '@/lib/site';
import { pageMeta } from '@/lib/meta';

export function generateMetadata({ params }: { params: { lang: Locale } }) {
  const c = getCopy(params.lang); return pageMeta(params.lang, '/join', c.nav.join, c.join.lead);
}
export default function Join({ params }: { params: { lang: Locale } }) {
  const c = getCopy(params.lang); const j = c.join; const s = settings();
  return (
    <>
      <section className="pagehead"><div className="wrap"><div className="eyebrow">{j.eyebrow}</div><h1>{j.title}</h1><p>{j.lead}</p></div></section>
      <section className="section"><div className="wrap" style={{ maxWidth: 820 }}>
        <h2>{j.how}</h2>
        <ol className="steps">{j.steps.map((t) => (<li key={t}>{t}</li>))}</ol>
        <div className="apply" style={{ marginTop: '2.5rem' }}>
          <a className="btn solid" href={s.membershipFormUrl} target="_blank" rel="noopener noreferrer">{c.cta.apply}</a>
          <p style={{ marginTop: '1rem', fontSize: '1rem', color: '#cfd9d2' }}>{j.opens}</p>
          <div className="notice">{j.notice}</div>
        </div>
        <p style={{ marginTop: '2rem', color: 'var(--muted)' }}>{j.caution}</p>
      </div></section>
    </>
  );
}
