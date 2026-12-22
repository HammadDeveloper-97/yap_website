'use client';
import { useRef, useState } from 'react';
import type { Copy } from '@/lib/copy';

export default function ContactForm({ c }: { c: Copy['contact']['form'] }) {
  const started = useRef(Date.now());
  const [state, setState] = useState<'idle' | 'sending' | 'ok' | 'fail' | 'invalid' | 'wait'>('idle');
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = Object.fromEntries(new FormData(form).entries());
    setState('sending');
    try {
      const res = await fetch('/api/contact', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...data, elapsed: Date.now() - started.current }) });
      if (res.ok) { setState('ok'); form.reset(); }
      else if (res.status === 400) setState('invalid');
      else if (res.status === 429) setState('wait');
      else setState('fail');
    } catch { setState('fail'); }
  }
  return (
    <form className="cf" onSubmit={submit} noValidate={false}>
      <label>{c.name}<input name="name" required maxLength={100} autoComplete="name" /></label>
      <label>{c.email}<input name="email" type="email" required maxLength={150} autoComplete="email" dir="ltr" /></label>
      <label>{c.subject}<input name="subject" required maxLength={150} /></label>
      <label>{c.message}<textarea name="message" required minLength={10} maxLength={4000} /></label>
      <div className="hp" aria-hidden="true"><label>Website<input name="website" tabIndex={-1} autoComplete="off" /></label></div>
      <button className="btn solid" type="submit" disabled={state === 'sending'}>{state === 'sending' ? c.sending : c.send}</button>
      <div role="status" aria-live="polite">
        {state === 'ok' && <p className="status">{c.ok}</p>}
        {state === 'fail' && <p className="status err">{c.fail}</p>}
        {state === 'invalid' && <p className="status err">{c.invalid}</p>}
        {state === 'wait' && <p className="status err">{c.wait}</p>}
      </div>
    </form>
  );
}
