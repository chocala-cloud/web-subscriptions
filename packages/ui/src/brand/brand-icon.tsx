import { tokens } from '@repo/design-tokens';
import { BRAND_MARK_BOLD } from './brand-mark-paths';

const { colors } = tokens.primitives;

export const BRAND_COLORS = {
  background: colors.minion['500'].value,
  foreground: colors.denim['900'].value,
};

export interface BrandIconProps {
  size: number;
  rounded?: boolean;
}

// Markup for next/og's ImageResponse: inline styles only, no Chakra
export function BrandIcon({ size, rounded = false }: BrandIconProps) {
  const width = Math.round(size * 0.84);
  const height = Math.round((width * BRAND_MARK_BOLD.height) / BRAND_MARK_BOLD.width);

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
        viewBox={`0 0 ${BRAND_MARK_BOLD.width} ${BRAND_MARK_BOLD.height}`}
        aria-hidden="true"
      >
        <path fill={BRAND_COLORS.foreground} fillRule="evenodd" d={BRAND_MARK_BOLD.path} />
      </svg>
    </div>
  );
}
