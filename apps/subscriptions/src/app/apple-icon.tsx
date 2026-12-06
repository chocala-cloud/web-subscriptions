import { BrandIcon } from '@repo/ui/brand';
import { ImageResponse } from 'next/og';

export const size = { width: 180, height: 180 };
export const contentType = 'image/png';

// Square: iOS rounds the corners itself
export default function AppleIcon() {
  return new ImageResponse(<BrandIcon size={size.width} />, size);
}
