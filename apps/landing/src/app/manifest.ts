import { BRAND_COLORS } from '@repo/ui/brand';
import { DEFAULT_LOCALE } from '@repo/utils';
import type { MetadataRoute } from 'next';
import { getDictionary } from '@/i18n/dictionaries';
import { manifestIcons } from '@/lib/app-icons';
import { SITE_NAME } from '@/lib/site';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: SITE_NAME,
    short_name: SITE_NAME,
    description: getDictionary(DEFAULT_LOCALE).meta.description,
    start_url: '/',
    display: 'browser',
    background_color: BRAND_COLORS.canvas,
    theme_color: BRAND_COLORS.canvas,
    icons: manifestIcons(),
  };
}
