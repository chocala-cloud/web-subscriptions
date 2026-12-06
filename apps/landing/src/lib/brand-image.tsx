import { tokens } from '@repo/design-tokens';
import type { Locale } from '@repo/utils';
import { ImageResponse } from 'next/og';
import { getDictionary } from '@/i18n/dictionaries';
import { SITE_NAME } from './site';

// Generated until the brand assets exist (D3): replace with opengraph-image.png, icon.svg, apple-icon.png
export const OG_SIZE = { width: 1200, height: 630 };

const { colors } = tokens.primitives;
const BACKGROUND = colors.minion['500'].value;
const FOREGROUND = colors.denim['900'].value;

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
        background: BACKGROUND,
        color: FOREGROUND,
      }}
    >
      <div style={{ fontSize: 112, fontWeight: 700 }}>{SITE_NAME}</div>
      <div style={{ fontSize: 48, marginTop: 24 }}>{getDictionary(locale).meta.ogTagline}</div>
    </div>,
    OG_SIZE
  );
}

export function renderIcon(size: number) {
  return new ImageResponse(
    <div
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        borderRadius: size / 5,
        background: BACKGROUND,
        color: FOREGROUND,
        fontSize: size * 0.75,
        fontWeight: 700,
      }}
    >
      c
    </div>,
    { width: size, height: size }
  );
}
