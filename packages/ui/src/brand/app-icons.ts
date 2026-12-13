import type { BrandIconVariant } from './brand-icon';

export interface InstallIcon {
  size: number;
  variant: BrandIconVariant;
  purpose: 'any' | 'maskable';
}

// Each app serves them at /icons/<name> for its web app manifest: home screen, install prompt and splash
export const INSTALL_ICONS = {
  '192': { size: 192, variant: 'default', purpose: 'any' },
  '512': { size: 512, variant: 'default', purpose: 'any' },
  maskable: { size: 512, variant: 'maskable', purpose: 'maskable' },
} as const satisfies Record<string, InstallIcon>;

export function manifestIcons() {
  return Object.entries(INSTALL_ICONS).map(([name, { size, purpose }]) => ({
    src: `/icons/${name}`,
    sizes: `${size}x${size}`,
    type: 'image/png',
    purpose,
  }));
}
