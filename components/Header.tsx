'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';
import type { Copy } from '@/lib/copy';

export default function Header({ lang, c }: { lang: 'en' | 'ur'; c: Copy }) {
  const pathname = usePathname() || `/${lang}`;
  const [open, setOpen] = useState(false);
  const other = lang === 'en' ? 'ur' : 'en';
  const rest = pathname.replace(/^\/(en|ur)/, '') || '';
  const links: [string, string][] = [
    ['', c.nav.home], ['/about', c.nav.about], ['/leadership', c.nav.leadership], ['/objectives', c.nav.objectives], ['/news', c.nav.news], ['/contact', c.nav.contact]
  ];
  const active = (p: string) => (p === '' ? rest === '' : rest === p || rest.startsWith(p + '/'));
  return (
    <>
      <a className="skip" href="#main">{c.nav.skip}</a>
      <div className="util">
        <div className="wrap">
          <div className="l">
            <Link href={`/${lang}/documents`}>{c.nav.documents}</Link>
            <Link href={`/${lang}/gallery`}>{c.nav.gallery}</Link>
          </div>
          <Link className="lang" href={`/${other}${rest}`} hrefLang={other} lang={other} aria-label={lang === 'en' ? 'اردو میں دیکھیں' : 'View in English'}>{c.nav.language}</Link>
        </div>
      </div>
      <header className="hdr">
        <div className="wrap">
          <Link href={`/${lang}`} className="brand" onClick={() => setOpen(false)}>
            <img src="/images/logo.png" alt="" width={62} height={62} />
            <span><b>{c.org.name}</b><small>{c.org.descriptor}</small></span>
          </Link>
          <button className="burger" aria-expanded={open} aria-controls="primary-nav" onClick={() => setOpen(!open)}>{open ? c.nav.close : c.nav.menu}</button>
          <nav id="primary-nav" className={`nav${open ? ' open' : ''}`} aria-label={c.nav.primary}>
            {links.map(([p, label]) => (
              <Link key={p} href={`/${lang}${p}`} aria-current={active(p) ? 'page' : undefined} onClick={() => setOpen(false)}>{label}</Link>
            ))}
            <Link className="extra" href={`/${lang}/documents`} aria-current={active('/documents') ? 'page' : undefined} onClick={() => setOpen(false)}>{c.nav.documents}</Link>
            <Link className="extra" href={`/${lang}/gallery`} aria-current={active('/gallery') ? 'page' : undefined} onClick={() => setOpen(false)}>{c.nav.gallery}</Link>
            <Link className="join" href={`/${lang}/join`} aria-current={active('/join') ? 'page' : undefined} onClick={() => setOpen(false)}>{c.nav.join}</Link>
          </nav>
        </div>
      </header>
    </>
  );
}
