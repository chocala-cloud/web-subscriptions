import { BrandIcon } from '@repo/ui/brand';
import { ImageResponse } from 'next/og';

// The tab picks it by size. A numbered file, not generateImageMetadata, which Next 15 renders per request
export const size = { width: 32, height: 32 };
export const contentType = 'image/png';

export default function SmallIcon() {
  return new ImageResponse(<BrandIcon size={size.width} variant="small" rounded />, size);
}
