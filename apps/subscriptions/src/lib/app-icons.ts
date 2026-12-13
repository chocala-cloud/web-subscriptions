import type { BrandIconVariant } from '@repo/ui/brand';

interface AppIcon {
  size: number;
  variant: BrandIconVariant;
}

// The tab picks 32 px (small cut); Google wants a square larger than 48 px
export const TAB_ICONS: readonly [AppIcon & { id: string }, ...(AppIcon & { id: string })[]] = [
  { id: 'small', size: 32, variant: 'small' },
  { id: 'large', size: 96, variant: 'default' },
];

// For the web app manifest: Android home screen, install prompt and splash
export const INSTALL_ICONS: readonly (AppIcon & { name: string; purpose: 'any' | 'maskable' })[] = [
  { name: '192', size: 192, variant: 'default', purpose: 'any' },
  { name: '512', size: 512, variant: 'default', purpose: 'any' },
  { name: 'maskable', size: 512, variant: 'maskable', purpose: 'maskable' },
];

export function manifestIcons() {
  return INSTALL_ICONS.map(({ name, size, purpose }) => ({
    src: `/icons/${name}`,
    sizes: `${size}x${size}`,
    type: 'image/png',
    purpose,
  }));
}
