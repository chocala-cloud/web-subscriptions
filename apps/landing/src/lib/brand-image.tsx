import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { BRAND_COLORS, BRAND_MARK_BOLD } from '@repo/ui/brand';
import type { Locale } from '@repo/utils';
import { ImageResponse } from 'next/og';
import { getDictionary } from '@/i18n/dictionaries';
import { SITE_NAME } from './site';

export const OG_SIZE = { width: 1200, height: 630 };

const MARK_HEIGHT = 132;

// next/og reads woff, not woff2: a copy of the Inter the site loads, read when the image is built
function loadInter(weight: 400 | 700) {
  return readFile(join(process.cwd(), `assets/fonts/inter-latin-${weight}-normal.woff`));
}

export async function renderOgImage(locale: Locale) {
  const [regular, bold] = await Promise.all([loadInter(400), loadInter(700)]);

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
        fontFamily: 'Inter',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 36 }}>
        <svg
          width={Math.round((MARK_HEIGHT * BRAND_MARK_BOLD.width) / BRAND_MARK_BOLD.height)}
          height={MARK_HEIGHT}
          viewBox={`0 0 ${BRAND_MARK_BOLD.width} ${BRAND_MARK_BOLD.height}`}
          aria-hidden="true"
        >
          <path fill={BRAND_COLORS.foreground} fillRule="evenodd" d={BRAND_MARK_BOLD.path} />
        </svg>
        <div style={{ fontSize: 128, fontWeight: 700, letterSpacing: '-0.03em', lineHeight: 1 }}>
          {SITE_NAME.toLowerCase()}
        </div>
      </div>
      <div style={{ fontSize: 48, fontWeight: 400, marginTop: 48 }}>
        {getDictionary(locale).meta.ogTagline}
      </div>
    </div>,
    {
      ...OG_SIZE,
      fonts: [
        { name: 'Inter', data: regular, weight: 400, style: 'normal' },
        { name: 'Inter', data: bold, weight: 700, style: 'normal' },
      ],
    }
  );
}
