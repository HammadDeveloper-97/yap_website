import Link from 'next/link';
import type { Copy } from '@/lib/copy';
import { settings } from '@/lib/site';

export default function Footer({ lang, c }: { lang: 'en' | 'ur'; c: Copy }) {
  const s = settings();
  const socials = ([['Instagram', s.instagram], ['Facebook', s.facebook], ['X', s.x], ['YouTube', s.youtube], ['LinkedIn', s.linkedin], ['TikTok', s.tiktok]] as [string, string | undefined][]).filter(([, u]) => u);
  const q: [string, string][] = [['', c.nav.home], ['/about', c.nav.about], ['/leadership', c.nav.leadership], ['/objectives', c.nav.objectives], ['/news', c.nav.news], ['/join', c.nav.join], ['/documents', c.nav.documents], ['/gallery', c.nav.gallery], ['/contact', c.nav.contact]];
  return (
    <footer className="ftr">
      <div className="wrap">
        <div className="grid">
          <div>
            <div className="fb"><img src="/images/logo.png" alt="" width={64} height={64} /><div><b>{c.org.name}</b><div className="motto">{c.org.motto}</div></div></div>
            <p>{c.org.footerBlurb}</p>
          </div>
          <div>
            <h4>{c.footer.quick}</h4>
            <ul>{q.map(([p, l]) => (<li key={p}><Link href={`/${lang}${p}`}>{l}</Link></li>))}</ul>
          </div>
          <div>
            <h4>{c.footer.contactT}</h4>
            <p><a href={`mailto:${s.email}`}>{s.email}</a></p>
            <p>{c.contact.secretariat}</p>
            <p dir="ltr" style={{ textAlign: lang === 'ur' ? 'right' : 'left' }}>@youthalliancepakistan</p>
            {socials.length > 0 && (<ul>{socials.map(([n, u]) => (<li key={n}><a href={u} rel="noopener noreferrer" target="_blank">{n}</a></li>))}</ul>)}
          </div>
        </div>
        <div className="bar"><span>© {new Date().getFullYear()} {c.org.name}. {c.footer.rights}</span><span>{c.footer.notParty}</span></div>
      </div>
    </footer>
  );
}
