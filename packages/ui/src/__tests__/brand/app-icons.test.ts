import { describe, expect, it } from 'vitest';
import { INSTALL_ICONS, manifestIcons } from '../../brand';

describe('app icons', () => {
  it('keeps the maskable icon apart from the plain ones', () => {
    expect(INSTALL_ICONS.filter(({ purpose }) => purpose === 'maskable')).toEqual([
      { name: 'maskable', size: 512, variant: 'maskable', purpose: 'maskable' },
    ]);
  });

  it('lists them for the manifest at the route that renders them', () => {
    expect(manifestIcons()).toEqual([
      { src: '/icons/192', sizes: '192x192', type: 'image/png', purpose: 'any' },
      { src: '/icons/512', sizes: '512x512', type: 'image/png', purpose: 'any' },
      { src: '/icons/maskable', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
    ]);
  });
});
