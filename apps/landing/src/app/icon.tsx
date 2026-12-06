import { BrandIcon } from '@repo/ui/brand';
import { ImageResponse } from 'next/og';

// Google shows it next to the result: square, larger than 48 px
export const size = { width: 96, height: 96 };
export const contentType = 'image/png';

export default function Icon() {
  return new ImageResponse(<BrandIcon size={size.width} rounded />, size);
}
