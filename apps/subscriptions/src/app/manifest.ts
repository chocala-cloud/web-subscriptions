import { BRAND_COLORS } from '@repo/ui/brand';
import { DEFAULT_LOCALE } from '@repo/utils';
import type { MetadataRoute } from 'next';
import { getDictionary } from '@/i18n/dictionaries';
import { manifestIcons } from '@/lib/app-icons';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'Chócala',
    short_name: 'Chócala',
    description: getDictionary(DEFAULT_LOCALE).meta.description,
    start_url: '/',
    display: 'standalone',
    background_color: BRAND_COLORS.canvas,
    theme_color: BRAND_COLORS.canvas,
    icons: manifestIcons(),
  };
}
