import { buildCookieName } from '@repo/utils';

const ONE_YEAR_IN_SECONDS = 60 * 60 * 24 * 365;

export function localeCookieName(prefix: string, secure: boolean): string {
  return buildCookieName('locale', { prefix, secure });
}

// The middleware knows the protocol and a page does not: a page reads both names, __Host- first
export function localeCookieNames(prefix: string): string[] {
  return [localeCookieName(prefix, true), localeCookieName(prefix, false)];
}

export function localeCookieOptions(secure: boolean) {
  return {
    httpOnly: true,
    secure,
    sameSite: 'lax',
    path: '/',
    maxAge: ONE_YEAR_IN_SECONDS,
  } as const;
}
