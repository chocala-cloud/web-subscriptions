import { BRAND_COLORS } from '@repo/ui/brand';
import { DEFAULT_LOCALE, LOCALES, type Locale } from '@repo/utils';
import type { Metadata, Viewport } from 'next';
import { getDictionary } from '@/i18n/dictionaries';
import { localePath } from '@/i18n/locale-path';
import { env } from './env';
import { SITE_NAME } from './site';

interface PageSeo {
  path: string;
  title?: string;
  description?: string;
}

export const SITE_VIEWPORT: Viewport = { themeColor: BRAND_COLORS.canvas };

// What every page of a language shares; metadataBase turns the pages' paths into absolute URLs
export function siteMetadata(locale: Locale): Metadata {
  const { meta } = getDictionary(locale);
  return {
    metadataBase: new URL(env.NEXT_PUBLIC_SITE_URL),
    title: { default: meta.title, template: `%s · ${SITE_NAME}` },
    description: meta.description,
    applicationName: SITE_NAME,
    twitter: { card: 'summary_large_image' },
    robots: { index: env.NEXT_PUBLIC_SEO_INDEXABLE, follow: env.NEXT_PUBLIC_SEO_INDEXABLE },
  };
}

// Per page, never in a layout: a page would inherit the home's canonical and become its duplicate.
// Next merges metadata shallowly, so openGraph is complete here
export function pageMetadata(locale: Locale, { path, title, description }: PageSeo): Metadata {
  const { meta } = getDictionary(locale);
  const pageDescription = description ?? meta.description;
  return {
    ...(title ? { title } : {}),
    description: pageDescription,
    alternates: {
      canonical: localePath(locale, path),
      languages: {
        es: localePath('es', path),
        en: localePath('en', path),
        'x-default': localePath(DEFAULT_LOCALE, path),
      },
    },
    openGraph: {
      type: 'website',
      siteName: SITE_NAME,
      locale: meta.ogLocale,
      alternateLocale: LOCALES.filter((other) => other !== locale).map(
        (other) => getDictionary(other).meta.ogLocale
      ),
      url: localePath(locale, path),
      title: title ?? meta.title,
      description: pageDescription,
    },
  };
}
