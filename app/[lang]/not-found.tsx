import Link from 'next/link';
export default function NotFound() {
  return (
    <section className="pagehead"><div className="wrap">
      <h1>This page could not be found. / یہ صفحہ نہیں مل سکا۔</h1>
      <p><Link className="btn solid" href="/en">Home</Link> <Link className="btn ghost" href="/ur">ہوم</Link></p>
    </div></section>
  );
}
