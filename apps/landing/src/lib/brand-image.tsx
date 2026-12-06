import { BRAND_COLORS } from '@repo/ui/brand';
import type { Locale } from '@repo/utils';
import { ImageResponse } from 'next/og';
import { getDictionary } from '@/i18n/dictionaries';
import { SITE_NAME } from './site';

// Generated until the brand assets exist (D3): replace with opengraph-image.png
export const OG_SIZE = { width: 1200, height: 630 };

export function renderOgImage(locale: Locale) {
  return new ImageResponse(
    <div
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        padding: 96,
        background: BRAND_COLORS.background,
        color: BRAND_COLORS.foreground,
      }}
    >
      <div style={{ fontSize: 112, fontWeight: 700 }}>{SITE_NAME}</div>
      <div style={{ fontSize: 48, marginTop: 24 }}>{getDictionary(locale).meta.ogTagline}</div>
    </div>,
    OG_SIZE
  );
}
