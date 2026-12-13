import { BrandIcon } from '@repo/ui/brand';
import { notFound } from 'next/navigation';
import { ImageResponse } from 'next/og';
import { INSTALL_ICONS } from '@/lib/app-icons';

export const dynamic = 'force-static';
export const dynamicParams = false;

export function generateStaticParams() {
  return INSTALL_ICONS.map(({ name }) => ({ name }));
}

export async function GET(_request: Request, { params }: { params: Promise<{ name: string }> }) {
  const { name } = await params;
  const icon = INSTALL_ICONS.find((candidate) => candidate.name === name);
  if (!icon) {
    notFound();
  }
  return new ImageResponse(<BrandIcon size={icon.size} variant={icon.variant} />, {
    width: icon.size,
    height: icon.size,
  });
}
