import Link from 'next/link';
import { getCopy } from '@/lib/copy';
import { Locale } from '@/lib/site';
import { pageMeta } from '@/lib/meta';

export async function generateMetadata(props: { params: Promise<{ lang: Locale }> }) {
  const params = await props.params;
  return pageMeta(params.lang, '/about', getCopy(params.lang).about.pageTitle, getCopy(params.lang).about.pageIntro);
}

export default async function About(props: { params: Promise<{ lang: Locale }> }) {
  const params = await props.params;
  const lang = params.lang; const c = getCopy(lang); const a = c.about;
  return (
    <>
      <section className="pagehead"><div className="wrap"><div className="eyebrow">{a.eyebrow}</div><h1>{a.pageTitle}</h1><p>{a.pageIntro}</p></div></section>
      <div className="wrap">
        <section className="about-sec"><h2>{a.beginning.t}</h2><p className="big-quote">{a.beginning.p[0]}</p>{a.beginning.p.slice(1).map((p) => (<p key={p}>{p}</p>))}</section>
        <section className="about-sec"><h2>{a.who.t}</h2><p>{a.who.p}</p><div className="pillars">{a.who.pillars.map(([t, d]) => (<div key={t}><h3>{t}</h3><p>{d}</p></div>))}</div><div className="notice">{a.notice}</div></section>
        <section className="about-sec"><h2>{a.visionT}</h2><p className="big-quote">{c.visionText}</p><div className="pillars" style={{ gridTemplateColumns: 'repeat(auto-fit,minmax(220px,1fr))' }}>{c.visionPoints.map(([t, d]) => (<div key={t}><h3>{t}</h3><p>{d}</p></div>))}</div></section>
        <section className="about-sec"><h2>{a.missionT}</h2><p className="big-quote">{c.missionText}</p><ul className="flist">{c.missionPoints.map(([t, d]) => (<li key={t}><b>{t}</b><span>{d}</span></li>))}</ul></section>
        <section className="about-sec"><h2>{a.valuesT}</h2><div className="pgrid" style={{ borderColor: 'var(--line)' }}>{c.principles.items.map(([t, d]) => (<div key={t} style={{ borderColor: 'var(--line)' }}><h3 style={{ color: 'var(--green-dark)' }}>{t}</h3><p style={{ color: 'var(--muted)' }}>{d}</p></div>))}</div></section>
        <section className="about-sec"><h2>{a.objectivesT}</h2><ol className="olist">{c.objectives.items.map(([t, d], i) => (<li key={t}><span className="n" aria-hidden="true">{String(i + 1).padStart(2, '0')}</span><div><h3>{t}</h3><p>{d}</p></div></li>))}</ol><p><Link className="link" href={`/${lang}/objectives`}>{c.cta.readMore}</Link></p></section>
        <section className="about-sec"><h2>{a.focusT}</h2><div className="notice">{c.focus.note}</div><ul className="flist">{c.focus.items.map(([t, d]) => (<li key={t}><b>{t}</b><span>{d}</span></li>))}</ul></section>
        <section className="about-sec"><h2>{a.voice.t}</h2><p className="big-quote">{a.voice.lead}</p><ul className="flist">{a.voice.items.map(([t, d]) => (<li key={t + d}><b>{t}</b><span>{d}</span></li>))}</ul><p><strong>{a.voice.assessed}:</strong></p><div className="chips">{a.voice.criteria.map((k) => (<span key={k}>{k}</span>))}</div></section>
        <section className="about-sec"><h2>{a.nation.t}</h2><p className="big-quote">{a.nation.lead}</p>{a.nation.p.map((p) => (<p key={p}>{p}</p>))}<div className="chips">{a.nation.regions.map((k) => (<span key={k}>{k}</span>))}</div></section>
        <section className="about-sec"><h2>{a.independent.t}</h2><p className="big-quote">{a.independent.quote}</p><div className="split" style={{ marginTop: '1.5rem' }}>{a.independent.cols.map(([t, d]) => (<div key={t}><h3>{t}</h3><p>{d}</p></div>))}</div></section>
        <section className="about-sec" style={{ borderBottom: 0 }}><h2>{a.road.t}</h2><p className="big-quote">{a.road.lead}</p>{a.road.p.map((p) => (<p key={p}>{p}</p>))}<div className="pillars">{a.road.steps.map(([t, d]) => (<div key={t}><h3>{t}</h3><p>{d}</p></div>))}</div><div className="notice">{a.road.note}</div></section>
      </div>
    </>
  );
}
