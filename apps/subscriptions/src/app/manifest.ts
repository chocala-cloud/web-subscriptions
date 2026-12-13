import { BRAND_COLORS, manifestIcons } from '@repo/ui/brand';
import { DEFAULT_LOCALE } from '@repo/utils';
import type { MetadataRoute } from 'next';
import { getDictionary } from '@/i18n/dictionaries';

export default function manifest(): MetadataRoute.Manifest {
  const { meta } = getDictionary(DEFAULT_LOCALE);
  return {
    name: meta.title,
    short_name: meta.title,
    description: meta.description,
    start_url: '/',
    display: 'standalone',
    background_color: BRAND_COLORS.canvas,
    theme_color: BRAND_COLORS.canvas,
    icons: manifestIcons(),
  };
}
