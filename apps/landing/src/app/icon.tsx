import { BrandIcon } from '@repo/ui/brand';
import { ImageResponse } from 'next/og';
import { TAB_ICONS } from '@/lib/app-icons';

export const contentType = 'image/png';

export function generateImageMetadata() {
  return TAB_ICONS.map(({ id, size }) => ({
    id,
    contentType,
    size: { width: size, height: size },
  }));
}

export default function Icon({ id }: { id: string }) {
  const icon = TAB_ICONS.find((candidate) => candidate.id === id) ?? TAB_ICONS[0];
  return new ImageResponse(<BrandIcon size={icon.size} variant={icon.variant} rounded />, {
    width: icon.size,
    height: icon.size,
  });
}
