import { getCopy } from '@/lib/copy';
import { allDocs, fmtDate } from '@/lib/content';
import { Locale } from '@/lib/site';
import { pageMeta } from '@/lib/meta';

const keys = ['Official Prospectus', 'Official Notifications', 'Policies and Guidelines', 'Membership Information', 'Annual Reports'];
export async function generateMetadata(props: { params: Promise<{ lang: Locale }> }) {
  const params = await props.params;
  const c = getCopy(params.lang); return pageMeta(params.lang, '/documents', c.docs.title, c.docs.intro);
}
export default async function Documents(props: { params: Promise<{ lang: Locale }> }) {
  const params = await props.params;
  const lang = params.lang; const c = getCopy(lang); const docs = allDocs();
  return (
    <>
      <section className="pagehead"><div className="wrap"><div className="eyebrow">{c.docs.eyebrow}</div><h1>{c.docs.title}</h1><p>{c.docs.intro}</p></div></section>
      <section className="section"><div className="wrap" style={{ maxWidth: 920 }}>
        {keys.map((k, i) => {
          const list = docs.filter((d) => d.category === k);
          return (
            <div className="dgroup" key={k} style={i === 0 ? { marginTop: 0 } : undefined}>
              <h2>{c.docs.cats[i]}</h2>
              {list.length === 0 && <p className="empty">{k === 'Annual Reports' ? c.docs.annualEmpty : c.docs.empty}</p>}
              {list.map((d) => (
                <div className="drow" key={d.slug}>
                  <div><h3>{lang === 'ur' && d.title_ur ? d.title_ur : d.title}</h3><p>{lang === 'ur' && d.description_ur ? d.description_ur : d.description}{d.date ? ` · ${c.docs.uploaded} ${fmtDate(d.date, lang)}` : ''}</p></div>
                  <a className="btn dark" href={d.file} download>{c.cta.download}</a>
                </div>
              ))}
            </div>
          );
        })}
      </div></section>
    </>
  );
}
