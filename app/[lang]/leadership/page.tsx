import { getCopy } from '@/lib/copy';
import { Locale } from '@/lib/site';
import { pageMeta } from '@/lib/meta';

export async function generateMetadata(props: { params: Promise<{ lang: Locale }> }) {
  const params = await props.params;
  const c = getCopy(params.lang); return pageMeta(params.lang, '/leadership', `${c.founder.name}, ${c.founder.title}`, c.leadership.pageIntro);
}
export default async function Leadership(props: { params: Promise<{ lang: Locale }> }) {
  const params = await props.params;
  const c = getCopy(params.lang); const l = c.leadership; const f = c.founder;
  return (
    <>
      <section className="lhead">
        <div className="wrap">
          <div className="portrait"><img src="/images/chairman.jpg" alt={`${f.name}, ${f.title}, ${f.org}`} width={560} height={700} /></div>
          <div>
            <div className="eyebrow">{l.eyebrow}</div>
            <h1>{f.name}</h1>
            <p className="desig">{f.title}, {f.org}</p>
          </div>
        </div>
      </section>
      <section className="section"><div className="wrap" style={{ maxWidth: 860 }}>
        {l.bio.map((p) => (<p key={p} style={{ fontSize: '1.28rem' }}>{p}</p>))}
        <h2 style={{ marginTop: '2.5rem' }}>{l.educationT}</h2><p>{l.education}</p>
        <h2 style={{ marginTop: '2.5rem' }}>{l.experienceT}</h2>{l.experience.map((p) => (<p key={p}>{p}</p>))}
        <h2 style={{ marginTop: '2.5rem' }}>{l.professionalT}</h2>{l.professional.map((p) => (<p key={p}>{p}</p>))}
        <h2 style={{ marginTop: '2.5rem' }}>{l.philosophyT}</h2>{l.philosophy.map((p) => (<p key={p}>{p}</p>))}
        <p className="big-quote" style={{ marginTop: '2rem' }}>{l.vision}</p>
      </div></section>
      <section className="section ivory"><div className="wrap" style={{ maxWidth: 860 }}>
        <div className="eyebrow">{l.messageT}</div>
        <blockquote className="q">{f.quote}</blockquote>
        <p>{f.greeting}</p>
        {f.message.map((p) => (<p key={p}>{p}</p>))}
        <div className="sign" style={{ marginTop: '1.5rem' }}><img className="sig" src="/images/signature.png" alt="" width={220} height={110} /><b>{f.name}</b><span>{f.title}</span></div>
      </div></section>
    </>
  );
}
