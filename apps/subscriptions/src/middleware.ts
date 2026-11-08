import { buildLoginPath, needsLogin } from '@repo/utils';
import { type NextRequest, NextResponse } from 'next/server';
import { env } from '@/lib/config/env';

export function middleware(request: NextRequest) {
  const { pathname, search, protocol } = request.nextUrl;
  const login = needsLogin({
    protocol,
    hasCookie: (name) => request.cookies.has(name),
    prefix: env.COOKIE_PREFIX,
    mock: env.NEXT_PUBLIC_MOCK_MODE,
  });

  return login
    ? NextResponse.redirect(new URL(buildLoginPath(`${pathname}${search}`), request.url))
    : NextResponse.next();
}

export const config = {
  // /api/* never reaches Next in Amplify (proxied to the BFF); static files need no session
  matcher: ['/((?!api/|_next/static|_next/image|favicon.ico|.*\\..*).*)'],
};
