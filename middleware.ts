import { NextRequest, NextResponse } from 'next/server';

const locales = ['en', 'ur'];

export function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const hasLocale = locales.some((l) => pathname === `/${l}` || pathname.startsWith(`/${l}/`));
  if (hasLocale) return NextResponse.next();
  const url = req.nextUrl.clone();
  url.pathname = `/en${pathname === '/' ? '' : pathname}`;
  return NextResponse.redirect(url);
}

export const config = {
  // Skip API routes, CMS admin, framework files and anything with a file extension.
  matcher: ['/((?!api|admin|_next|.*\\..*).*)']
};
