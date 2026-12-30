import { getCopy } from '@/lib/copy';
import { allGallery } from '@/lib/content';
import { Locale } from '@/lib/site';
import { pageMeta } from '@/lib/meta';

const keys = ['Official events', 'Meetings and conferences', 'Youth activities', 'Press coverage', 'Official organisational photographs'];
export async function generateMetadata(props: { params: Promise<{ lang: Locale }> }) {
  const params = await props.params;
  const c = getCopy(params.lang); return pageMeta(params.lang, '/gallery', c.gallery.title, c.gallery.intro);
}
export default async function Gallery(props: { params: Promise<{ lang: Locale }> }) {
  const params = await props.params;
  const lang = params.lang; const c = getCopy(lang); const items = allGallery();
  return (
    <>
      <section className="pagehead"><div className="wrap"><div className="eyebrow">{c.gallery.eyebrow}</div><h1>{c.gallery.title}</h1><p>{c.gallery.intro}</p></div></section>
      <section className="section"><div className="wrap">
        {items.length === 0 ? <p className="empty" style={{ maxWidth: '60ch' }}>{c.gallery.empty}</p> : keys.map((k, i) => {
          const list = items.filter((g) => g.category === k); if (!list.length) return null;
          return (<div className="dgroup" key={k}><h2>{c.gallery.cats[i]}</h2><div className="gal">{list.map((g) => (<figure key={g.slug}><img src={g.image} alt={lang === 'ur' && g.alt_ur ? g.alt_ur : g.alt} loading="lazy" /><figcaption>{lang === 'ur' && g.title_ur ? g.title_ur : g.title}</figcaption></figure>))}</div></div>);
        })}
      </div></section>
    </>
  );
}
