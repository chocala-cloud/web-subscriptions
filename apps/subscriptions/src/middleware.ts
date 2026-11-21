import { buildLoginPath, needsLogin } from '@repo/utils';
import { type NextRequest, NextResponse } from 'next/server';
import { env } from '@/config/env';

export function middleware(request: NextRequest) {
  const { pathname, search, protocol } = request.nextUrl;
  const mock = env.NEXT_PUBLIC_MOCK_MODE;
  const login = needsLogin({
    protocol,
    hasCookie: (name) => request.cookies.has(name),
    prefix: env.COOKIE_PREFIX,
    mock,
  });

  return login
    ? NextResponse.redirect(new URL(buildLoginPath(`${pathname}${search}`, { mock }), request.url))
    : NextResponse.next();
}

export const config = {
  // /api/* never reaches Next in Amplify (proxied to the BFF); /mock/* is the mock login itself
  matcher: ['/((?!api/|mock/|_next/static|_next/image|favicon.ico|.*\\..*).*)'],
};
