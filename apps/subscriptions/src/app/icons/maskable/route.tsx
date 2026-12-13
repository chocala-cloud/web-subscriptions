import { BrandIcon, INSTALL_ICONS } from '@repo/ui/brand';
import { ImageResponse } from 'next/og';

export const dynamic = 'force-static';

const { size, variant } = INSTALL_ICONS.maskable;

export function GET() {
  return new ImageResponse(<BrandIcon size={size} variant={variant} />, {
    width: size,
    height: size,
  });
}
