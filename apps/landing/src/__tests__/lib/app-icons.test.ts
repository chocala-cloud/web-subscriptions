import { describe, expect, it } from 'vitest';
import { INSTALL_ICONS, TAB_ICONS } from '@/lib/app-icons';

describe('app icons', () => {
  it('serves the small cut to the tab and a larger square to Google', () => {
    expect(TAB_ICONS).toEqual([
      { id: 'small', size: 32, variant: 'small' },
      { id: 'large', size: 96, variant: 'default' },
    ]);
  });

  it('keeps the maskable icon apart from the plain ones', () => {
    expect(INSTALL_ICONS.filter(({ purpose }) => purpose === 'maskable')).toEqual([
      { name: 'maskable', size: 512, variant: 'maskable', purpose: 'maskable' },
    ]);
  });
});
