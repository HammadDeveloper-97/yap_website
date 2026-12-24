import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import '@fontsource/montserrat/latin-500.css';
import '@fontsource/montserrat/latin-600.css';
import '@fontsource/montserrat/latin-700.css';
import '@fontsource/montserrat/latin-800.css';
import '@fontsource/crimson-pro/latin-400.css';
import '@fontsource/crimson-pro/latin-600.css';
import '@fontsource/crimson-pro/latin-400-italic.css';
import '@fontsource/noto-nastaliq-urdu/arabic-400.css';
import '@fontsource/noto-nastaliq-urdu/arabic-700.css';
import '@fontsource/noto-nastaliq-urdu/latin-400.css';
import '@fontsource/noto-nastaliq-urdu/latin-700.css';
import '../globals.css';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { getCopy } from '@/lib/copy';
import { isLocale, locales, siteUrl, settings } from '@/lib/site';

export const dynamicParams = false;
export function generateStaticParams() { return locales.map((lang) => ({ lang })); }

export async function generateMetadata(props: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const params = await props.params;
  if (!isLocale(params.lang)) return {};
  const c = getCopy(params.lang);
  return {
    metadataBase: new URL(siteUrl()),
    title: { default: `${c.org.name} | ${c.org.descriptor}`, template: `%s | ${c.org.name}` },
    description: params.lang === 'ur'
      ? `${c.org.descriptor}۔ ${c.org.motto} ${c.org.supporting}`
      : 'Youth Alliance Pakistan is an independent national youth organisation for leadership development, public voice and national unity. Not a political party.',
    icons: { icon: '/images/favicon.png', apple: '/images/logo.png' },
    robots: { index: true, follow: true }
  };
}

export default async function RootLayout(props: { children: React.ReactNode; params: Promise<{ lang: string }> }) {
  const { children } = props;
  const params = await props.params;
  if (!isLocale(params.lang)) notFound();
  const lang = params.lang;
  const c = getCopy(lang);
  const ld = {
    '@context': 'https://schema.org', '@type': 'Organization', name: c.org.name,
    alternateName: lang === 'ur' ? ['YAP', 'Youth Alliance Pakistan'] : ['YAP', 'یوتھ الائنس پاکستان'],
    description: c.org.descriptor, inLanguage: lang, url: `${siteUrl()}/${lang}`, logo: `${siteUrl()}/images/logo.png`, email: settings().email,
    slogan: 'United for a common purpose.'
  };
  return (
    <html lang={lang} dir={lang === 'ur' ? 'rtl' : 'ltr'}>
      <head>
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <meta name="theme-color" content="#064E35" />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
      </head>
      <body>
        <Header lang={lang} c={c} />
        <main id="main">{children}</main>
        <Footer lang={lang} c={c} />
      </body>
    </html>
  );
}
