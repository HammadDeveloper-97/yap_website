'use client';
import Link from 'next/link';
import { useMemo, useState } from 'react';
import type { Copy } from '@/lib/copy';

export type NewsCard = { slug: string; title: string; summary: string; date: string; dateLabel: string; category: string; featured: boolean; image?: string };

export default function NewsBrowser({ items, lang, c }: { items: NewsCard[]; lang: 'en' | 'ur'; c: Copy['news'] }) {
  const [cat, setCat] = useState('all');
  const [q, setQ] = useState('');
  const shown = useMemo(() => items.filter((n) => (cat === 'all' || n.category === cat) && (q.trim() === '' || (n.title + ' ' + n.summary).toLowerCase().includes(q.trim().toLowerCase()))), [items, cat, q]);
  const cats = ['all', 'Official Announcements', 'Press Releases', 'Activities & Events'];
  return (
    <div>
      <div className="filters" role="group" aria-label="Filter">
        {cats.map((k) => (<button key={k} aria-pressed={cat === k} onClick={() => setCat(k)}>{c.cats[k]}</button>))}
        <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder={c.search} aria-label={c.search} />
      </div>
      {items.length === 0 && <p className="empty">{c.none}</p>}
      {items.length > 0 && shown.length === 0 && <p className="empty">{c.empty}</p>}
      <div className="ncards">
        {shown.map((n) => (
          <article className="ncard" key={n.slug}>
            {n.image && (<Link className="thumb" href={`/${lang}/news/${n.slug}`} tabIndex={-1} aria-hidden="true"><img src={n.image} alt="" loading="lazy" /></Link>)}
            <div className="meta">{n.featured && <span className="badge">{c.featured}</span>}{c.cats[n.category] || n.category} · {n.dateLabel}</div>
            <h3><Link href={`/${lang}/news/${n.slug}`}>{n.title}</Link></h3>
            <p>{n.summary}</p>
          </article>
        ))}
      </div>
    </div>
  );
}
