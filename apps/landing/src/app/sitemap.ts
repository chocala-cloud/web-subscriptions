import { LOCALES } from '@repo/utils';
import type { MetadataRoute } from 'next';
import { localePath } from '@/i18n/locale-path';
import { env } from '@/lib/env';
import { SITE_PATHS } from '@/lib/site';

// No lastModified: a date that changes on every build is one Google learns to ignore
export default function sitemap(): MetadataRoute.Sitemap {
  return SITE_PATHS.flatMap((path) =>
    LOCALES.map((locale) => ({
      url: new URL(localePath(locale, path), env.NEXT_PUBLIC_SITE_URL).toString(),
    }))
  );
}
