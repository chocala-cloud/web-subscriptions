import { DEFAULT_LOCALE, type Locale } from '@repo/utils';

// Spanish at the root and English under /en, with the same English slug in both (/privacy, /en/privacy)
export function localePath(locale: Locale, path = '/'): string {
  if (locale === DEFAULT_LOCALE) return path;
  return path === '/' ? `/${locale}` : `/${locale}${path}`;
}
