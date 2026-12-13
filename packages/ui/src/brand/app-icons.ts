import type { BrandIconVariant } from './brand-icon';

export interface InstallIcon {
  name: string;
  size: number;
  variant: BrandIconVariant;
  purpose: 'any' | 'maskable';
}

// Each app serves them at /icons/<name> for its web app manifest: home screen, install prompt and splash
export const INSTALL_ICONS: readonly InstallIcon[] = [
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
