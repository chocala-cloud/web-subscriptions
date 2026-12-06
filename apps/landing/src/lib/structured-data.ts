import { DEFAULT_LOCALE, LOCALES } from '@repo/utils';
import { getDictionary } from '@/i18n/dictionaries';
import { env } from './env';
import { SITE_ALTERNATE_NAME, SITE_NAME } from './site';

// WebSite (the site name) is read only at the domain root, so this goes on / alone.
// Organization fits a brand with no company behind it (D10); logo and sameAs wait for real assets
export function homeStructuredData() {
  const home = new URL('/', env.NEXT_PUBLIC_SITE_URL).toString();
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebSite',
        '@id': `${home}#website`,
        name: SITE_NAME,
        alternateName: SITE_ALTERNATE_NAME,
        url: home,
        inLanguage: [...LOCALES],
        publisher: { '@id': `${home}#organization` },
      },
      {
        '@type': 'Organization',
        '@id': `${home}#organization`,
        name: SITE_NAME,
        alternateName: SITE_ALTERNATE_NAME,
        url: home,
        description: getDictionary(DEFAULT_LOCALE).meta.description,
      },
    ],
  };
}
