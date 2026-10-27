import { needsLogin } from '@repo/utils';
import { type NextRequest, NextResponse } from 'next/server';
import { env } from '@/lib/config/env';

export function middleware(request: NextRequest) {
  const login = needsLogin({
    protocol: request.nextUrl.protocol,
    hasCookie: (name) => request.cookies.has(name),
    prefix: env.COOKIE_PREFIX,
    mock: env.NEXT_PUBLIC_MOCK_MODE,
  });

  return login
    ? NextResponse.redirect(new URL('/api/auth/login', request.url))
    : NextResponse.next();
}

export const config = {
  // /api/* never reaches Next in Amplify (proxied to the BFF); static files need no session
  matcher: ['/((?!api/|_next/static|_next/image|favicon.ico|.*\\..*).*)'],
};
