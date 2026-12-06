import 'server-only';
import { DEFAULT_LOCALE, isLocale, type Locale, matchAcceptLanguage } from '@repo/utils';
import { cookies, headers } from 'next/headers';
import { cache } from 'react';
import { env } from '@/config/env';
import { localeCookieNames } from './locale-cookie';

// The language chosen before (the cookie, also the landing's), else the browser's, else Spanish.
// Once per request (React cache): the layout and the page ask for it
export const resolveLocale = cache(async (): Promise<Locale> => {
  const jar = await cookies();
  const chosen = localeCookieNames(env.COOKIE_PREFIX)
    .map((name) => jar.get(name)?.value)
    .find(isLocale);
  return chosen ?? matchAcceptLanguage((await headers()).get('accept-language')) ?? DEFAULT_LOCALE;
});
