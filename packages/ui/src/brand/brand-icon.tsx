import { tokens } from '@repo/design-tokens';
import { BRAND_MARK_BOLD, BRAND_MARK_SMALL } from './brand-mark-paths';

const { colors } = tokens.primitives;

export const BRAND_COLORS = {
  background: colors.minion['500'].value,
  foreground: colors.denim['900'].value,
  canvas: colors.minion['50'].value,
};

// small: favicons up to 32 px. maskable: Android crops to a circle of 80 % of the side
export type BrandIconVariant = 'default' | 'small' | 'maskable';

const MARK_SCALE: Record<BrandIconVariant, number> = { default: 0.84, small: 0.96, maskable: 0.6 };

export interface BrandIconProps {
  size: number;
  rounded?: boolean;
  variant?: BrandIconVariant;
}

// Markup for next/og's ImageResponse: inline styles only, no Chakra
export function BrandIcon({ size, rounded = false, variant = 'default' }: BrandIconProps) {
  const mark = variant === 'small' ? BRAND_MARK_SMALL : BRAND_MARK_BOLD;
  const width = Math.round(size * MARK_SCALE[variant]);
  const height = Math.round((width * mark.height) / mark.width);

  return (
    <div
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        borderRadius: rounded ? size / 5 : 0,
        background: BRAND_COLORS.background,
      }}
    >
      <svg
        width={width}
        height={height}
        viewBox={`0 0 ${mark.width} ${mark.height}`}
        aria-hidden="true"
      >
        <path fill={BRAND_COLORS.foreground} fillRule="evenodd" d={mark.path} />
      </svg>
    </div>
  );
}
