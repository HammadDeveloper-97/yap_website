import ContactForm from '@/components/ContactForm';
import { getCopy } from '@/lib/copy';
import { Locale, settings } from '@/lib/site';
import { pageMeta } from '@/lib/meta';

export async function generateMetadata(props: { params: Promise<{ lang: Locale }> }) {
  const params = await props.params;
  const c = getCopy(params.lang); return pageMeta(params.lang, '/contact', c.contact.title, c.contact.intro);
}
export default async function Contact(props: { params: Promise<{ lang: Locale }> }) {
  const params = await props.params;
  const c = getCopy(params.lang); const s = settings();
  const socials = ([['Instagram', s.instagram], ['Facebook', s.facebook], ['X', s.x], ['YouTube', s.youtube], ['LinkedIn', s.linkedin], ['TikTok', s.tiktok]] as [string, string | undefined][]).filter(([, u]) => u);
  return (
    <>
      <section className="pagehead"><div className="wrap"><div className="eyebrow">{c.contact.eyebrow}</div><h1>{c.contact.title}</h1><p>{c.contact.intro}</p></div></section>
      <section className="section"><div className="wrap split">
        <div>
          <h2 style={{ fontSize: '1.2rem' }}>{c.contact.emailLabel}</h2>
          <p><a href={`mailto:${s.email}`} dir="ltr">{s.email}</a></p>
          <div className="notice">{c.contact.secretariat}</div>
          <h2 style={{ fontSize: '1.2rem', marginTop: '2rem' }}>{c.contact.handle}</h2>
          <p dir="ltr" style={{ textAlign: params.lang === 'ur' ? 'right' : 'left' }}>@youthalliancepakistan</p>
          {socials.length > 0 && (<><h2 style={{ fontSize: '1.2rem' }}>{c.contact.social}</h2><ul>{socials.map(([n, u]) => (<li key={n}><a href={u} target="_blank" rel="noopener noreferrer">{n}</a></li>))}</ul></>)}
        </div>
        <ContactForm c={c.contact.form} />
      </div></section>
    </>
  );
}
