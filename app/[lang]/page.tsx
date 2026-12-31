import Link from 'next/link';
import Arcs from '@/components/Arcs';
import { getCopy } from '@/lib/copy';
import { allDocs, allGallery, allNews, fmtDate } from '@/lib/content';
import { Locale, settings } from '@/lib/site';
import { pageMeta } from '@/lib/meta';

export async function generateMetadata(props: { params: Promise<{ lang: Locale }> }) {
  const params = await props.params;
  const c = getCopy(params.lang);
  const description = params.lang === 'ur'
    ? `${c.org.descriptor}۔ ${c.org.motto} ${c.org.supporting}`
    : 'An independent national youth organisation for leadership development, public voice and national unity. United for a common purpose.';
  return pageMeta(params.lang, '', `${c.org.name} | ${c.org.descriptor}`, description);
}

export default async function Home(props: { params: Promise<{ lang: Locale }> }) {
  const params = await props.params;
  const lang = params.lang; const c = getCopy(lang); const s = settings();
  const L = (p: string) => `/${lang}${p}`;
  const news = allNews().slice(0, 3);
  const docs = allDocs().slice(0, 4);
  const gal = allGallery().slice(0, 3);
  return (
    <>
      {/* 1 HERO */}
      <section className="hero" aria-labelledby="h-hero">
        <Arcs />
        <div className="wrap">
          <div>
            <div className="eyebrow">{c.org.descriptor}</div>
            <h1 id="h-hero">{c.hero.line.map((l) => (<span key={l}>{l}</span>))}</h1>
            <div className="rule" />
            <p className="sub">{c.org.supporting}</p>
            <div className="btns">
              <Link className="btn solid" href={L('/about')}>{c.cta.discover}</Link>
              <Link className="btn ghost" href={L('/join')}>{c.cta.member}</Link>
            </div>
          </div>
          <img className="seal" src="/images/logo.png" alt="Youth Alliance Pakistan logo" width={320} height={320} />
        </div>
      </section>

      <section className="strip" aria-label={c.org.descriptor}>
        <div className="wrap">{c.about.who.pillars.map(([t, d]) => (<div key={t}><b>{t}</b><span>{d}</span></div>))}</div>
      </section>

      {/* 2 FOUNDER */}
      <section className="section" aria-labelledby="h-founder">
        <div className="wrap founder">
          <div className="portrait"><img src="/images/chairman.jpg" alt={`${c.founder.name}, ${c.founder.title}, ${c.founder.org}`} width={560} height={700} /></div>
          <div>
            <div className="eyebrow">{c.founder.eyebrow}</div>
            <h2 id="h-founder" style={{ position: 'absolute', width: 1, height: 1, overflow: 'hidden', clip: 'rect(0 0 0 0)' }}>{c.founder.eyebrow}</h2>
            <blockquote className="q">{c.founder.quote}</blockquote>
            {c.founder.excerpt.map((p) => (<p key={p}>{p}</p>))}
            <div className="sign"><img className="sig" src="/images/signature.png" alt="" width={220} height={110} /><b>{c.founder.name}</b><span>{c.founder.title}, {c.founder.org}</span></div>
            <p style={{ marginTop: '1.6rem' }}><Link className="link" href={L('/leadership')}>{c.cta.fullProfile}</Link></p>
          </div>
        </div>
      </section>

      {/* 3 ABOUT */}
      <section className="section ivory" aria-labelledby="h-about">
        <div className="wrap split">
          <div><div className="eyebrow">{c.about.eyebrow}</div><h2 id="h-about" className="title">{c.about.homeTitle}</h2></div>
          <div>
            {c.about.homeBody.map((p) => (<p key={p}>{p}</p>))}
            <div className="notice">{c.about.notice}</div>
            <p style={{ marginTop: '1.6rem' }}><Link className="link" href={L('/about')}>{c.cta.readMore}</Link></p>
          </div>
        </div>
      </section>

      {/* 4 VISION & MISSION */}
      <section className="section green vm" aria-labelledby="h-vm">
        <div className="wrap">
          <div className="eyebrow">{c.vmEyebrow}</div>
          <h2 id="h-vm" style={{ position: 'absolute', width: 1, height: 1, overflow: 'hidden', clip: 'rect(0 0 0 0)' }}>{c.vmEyebrow}</h2>
          <div className="split">
            <div><h3>{c.about.visionT}</h3><p className="big">{c.visionText}</p></div>
            <div><h3>{c.about.missionT}</h3><p className="big" style={{ fontSize: 'clamp(1.2rem,2vw,1.5rem)', maxWidth: '36ch' }}>{c.missionText}</p></div>
          </div>
          <ul className="vpoints">{c.visionPoints.map(([t, d]) => (<li key={t}><b>{t}</b>{d}</li>))}</ul>
        </div>
      </section>

      {/* 5 OBJECTIVES */}
      <section className="section" aria-labelledby="h-obj">
        <div className="wrap">
          <div className="eyebrow">{c.objectives.eyebrow}</div>
          <h2 id="h-obj" className="title">{c.objectives.title}</h2>
          <ol className="olist">
            {c.objectives.items.map(([t, d], i) => (<li key={t}><span className="n" aria-hidden="true">{String(i + 1).padStart(2, '0')}</span><div><h3>{t}</h3><p>{d}</p></div></li>))}
          </ol>
          <p style={{ marginTop: '2rem' }}><Link className="link" href={L('/objectives')}>{c.cta.readMore}</Link></p>
        </div>
      </section>

      {/* 6 PRINCIPLES */}
      <section className="section navy" aria-labelledby="h-pr">
        <div className="wrap">
          <div className="eyebrow">{c.principles.eyebrow}</div>
          <h2 id="h-pr" className="title" style={{ maxWidth: '26ch' }}>{c.principles.title}</h2>
          <div className="pgrid">{c.principles.items.map(([t, d]) => (<div key={t}><h3>{t}</h3><p>{d}</p></div>))}</div>
        </div>
      </section>

      {/* 7 FOCUS */}
      <section className="section" aria-labelledby="h-focus">
        <div className="wrap">
          <div className="eyebrow">{c.focus.eyebrow}</div>
          <h2 id="h-focus" className="title">{c.focus.title}</h2>
          <div className="notice">{c.focus.note}</div>
          <ul className="flist">{c.focus.items.map(([t, d]) => (<li key={t}><b>{t}</b><span>{d}</span></li>))}</ul>
        </div>
      </section>

      {/* 8 NEWS */}
      <section className="section ivory" aria-labelledby="h-news">
        <div className="wrap">
          <div className="eyebrow">{c.news.eyebrow}</div>
          <h2 id="h-news" className="title">{c.news.title}</h2>
          {news.length === 0 ? <p className="empty">{c.news.none}</p> : (
            <div className="ncards">
              {news.map((n) => (
                <article className="ncard" key={n.slug}>
                  {n.image && <Link className="thumb" href={L(`/news/${n.slug}`)} tabIndex={-1} aria-hidden="true"><img src={n.image} alt="" loading="lazy" /></Link>}
                  <div className="meta">{c.news.cats[n.category] || n.category} · {fmtDate(n.date, lang)}</div>
                  <h3><Link href={L(`/news/${n.slug}`)}>{lang === 'ur' && n.title_ur ? n.title_ur : n.title}</Link></h3>
                  <p>{lang === 'ur' && n.summary_ur ? n.summary_ur : n.summary}</p>
                </article>
              ))}
            </div>
          )}
          <p style={{ marginTop: '2rem' }}><Link className="link" href={L('/news')}>{c.cta.allNews}</Link></p>
        </div>
      </section>

      {/* 9 JOIN */}
      <section className="section" aria-labelledby="h-join">
        <div className="wrap">
          <div className="apply">
            <div className="eyebrow">{c.join.eyebrow}</div>
            <h2 id="h-join" className="title" style={{ maxWidth: '20ch' }}>{c.join.title}</h2>
            <p className="lead">{c.join.lead}</p>
            <p style={{ marginTop: '1.6rem' }}><a className="btn solid" href={s.membershipFormUrl} target="_blank" rel="noopener noreferrer">{c.cta.apply}</a></p>
            <div className="notice">{c.join.notice}</div>
          </div>
        </div>
      </section>

      {/* 10 DOCUMENTS */}
      <section className="section ivory" aria-labelledby="h-docs">
        <div className="wrap">
          <div className="eyebrow">{c.docs.eyebrow}</div>
          <h2 id="h-docs" className="title">{c.docs.title}</h2>
          <div className="chips">{c.docs.cats.map((k) => (<span key={k}>{k}</span>))}</div>
          {docs.map((d) => (
            <div className="drow" key={d.slug}>
              <div><h3>{lang === 'ur' && d.title_ur ? d.title_ur : d.title}</h3><p>{lang === 'ur' && d.description_ur ? d.description_ur : d.description}{d.date ? ` · ${c.docs.uploaded} ${fmtDate(d.date, lang)}` : ''}</p></div>
              <a className="btn dark" href={d.file} download>{c.cta.download}</a>
            </div>
          ))}
          <p style={{ marginTop: '2rem' }}><Link className="link" href={L('/documents')}>{c.cta.allDocs}</Link></p>
        </div>
      </section>

      {/* 11 GALLERY */}
      <section className="section" aria-labelledby="h-gal">
        <div className="wrap">
          <div className="eyebrow">{c.gallery.eyebrow}</div>
          <h2 id="h-gal" className="title">{c.gallery.title}</h2>
          {gal.length === 0 ? <p className="empty" style={{ maxWidth: '60ch' }}>{c.gallery.empty}</p> : (
            <div className="gal">{gal.map((g) => (<figure key={g.slug}><img src={g.image} alt={lang === 'ur' && g.alt_ur ? g.alt_ur : g.alt} loading="lazy" /><figcaption>{lang === 'ur' && g.title_ur ? g.title_ur : g.title}</figcaption></figure>))}</div>
          )}
          <p style={{ marginTop: '2rem' }}><Link className="link" href={L('/gallery')}>{c.cta.openGallery}</Link></p>
        </div>
      </section>

      {/* 12 CONTACT */}
      <section className="section green" aria-labelledby="h-contact">
        <div className="wrap split">
          <div><div className="eyebrow">{c.contact.eyebrow}</div><h2 id="h-contact" className="title">{c.org.name}</h2><p className="lead">{c.org.descriptor}.</p></div>
          <div>
            <p><strong>{c.contact.emailLabel}</strong><br /><a href={`mailto:${s.email}`} dir="ltr">{s.email}</a></p>
            <p>{c.contact.secretariat}</p>
            <p><Link className="btn solid" href={L('/contact')}>{c.nav.contact}</Link></p>
          </div>
        </div>
      </section>
    </>
  );
}
