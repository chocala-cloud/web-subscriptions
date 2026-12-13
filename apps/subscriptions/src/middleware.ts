import { buildLoginPath, isLocale, LOCALE_QUERY_PARAM, needsLogin } from '@repo/utils';
import { type NextRequest, NextResponse } from 'next/server';
import { localeCookieName, localeCookieOptions } from '@/adapter/inbound/next/locale-cookie';
import { env } from '@/config/env';

export function middleware(request: NextRequest) {
  const { pathname, search, protocol, searchParams } = request.nextUrl;
  const mock = env.NEXT_PUBLIC_MOCK_MODE;
  const login = needsLogin({
    protocol,
    hasCookie: (name) => request.cookies.has(name),
    prefix: env.COOKIE_PREFIX,
    mock,
  });

  if (login) {
    return NextResponse.redirect(
      new URL(buildLoginPath(`${pathname}${search}`, { mock }), request.url)
    );
  }

  // ?lang= from the landing (through the login's returnTo): kept in a cookie, off the URL
  const locale = searchParams.get(LOCALE_QUERY_PARAM);
  if (!isLocale(locale)) {
    return NextResponse.next();
  }
  const secure = protocol === 'https:';
  const clean = request.nextUrl.clone();
  clean.searchParams.delete(LOCALE_QUERY_PARAM);
  const response = NextResponse.redirect(clean);
  response.cookies.set(
    localeCookieName(env.COOKIE_PREFIX, secure),
    locale,
    localeCookieOptions(secure)
  );
  return response;
}

export const config = {
  // /api/* never reaches Next in Amplify (proxied to the BFF); /mock/* is the mock login itself;
  // /icon, /icon1, /icons/* and /apple-icon are the generated icons, which the login page needs too
  matcher: ['/((?!api/|mock/|_next/static|_next/image|favicon.ico|icon|apple-icon|.*\\..*).*)'],
};
