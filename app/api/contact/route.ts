import { NextResponse } from 'next/server';

export const runtime = 'nodejs';
const hits = new Map<string, number[]>(); // best-effort, per-instance rate limit

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c] as string));

export async function POST(req: Request) {
  let b: Record<string, unknown>;
  try { b = await req.json(); } catch { return NextResponse.json({ ok: false }, { status: 400 }); }
  // Spam protection: honeypot + minimum fill time + rate limit
  if (typeof b.website === 'string' && b.website.trim() !== '') return NextResponse.json({ ok: true });
  if (typeof b.elapsed === 'number' && b.elapsed < 3000) return NextResponse.json({ ok: true });
  const ip = (req.headers.get('x-forwarded-for') || 'unknown').split(',')[0].trim();
  const now = Date.now();
  const recent = (hits.get(ip) || []).filter((t) => now - t < 10 * 60 * 1000);
  if (recent.length >= 5) return NextResponse.json({ ok: false }, { status: 429 });
  hits.set(ip, [...recent, now]);

  const name = String(b.name ?? '').trim(), email = String(b.email ?? '').trim(), subject = String(b.subject ?? '').trim(), message = String(b.message ?? '').trim();
  const valid = name && subject && message.length >= 10 && name.length <= 100 && subject.length <= 150 && message.length <= 4000 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) && email.length <= 150;
  if (!valid || /[\r\n]/.test(name + email + subject)) return NextResponse.json({ ok: false }, { status: 400 });

  const key = process.env.RESEND_API_KEY;
  if (!key) return NextResponse.json({ ok: false, error: 'not-configured' }, { status: 503 });
  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST', headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      from: process.env.CONTACT_FROM || 'YAP Website <onboarding@resend.dev>', to: [process.env.CONTACT_TO || 'youthalliancepakistan@gmail.com'], reply_to: email,
      subject: `[YAP website] ${subject}`, html: `<p><b>From:</b> ${esc(name)} &lt;${esc(email)}&gt;</p><p>${esc(message).replace(/\n/g, '<br>')}</p>`
    })
  });
  return NextResponse.json({ ok: res.ok }, { status: res.ok ? 200 : 502 });
}
