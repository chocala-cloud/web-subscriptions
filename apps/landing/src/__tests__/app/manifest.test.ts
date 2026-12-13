import { BRAND_COLORS } from '@repo/ui/brand';
import { describe, expect, it } from 'vitest';
import manifest from '@/app/manifest';

describe('web app manifest', () => {
  it('names the brand and paints the browser with the canvas colour', () => {
    expect(manifest()).toMatchObject({
      name: 'Chócala',
      short_name: 'Chócala',
      description: expect.stringMatching(/^La forma más fácil/),
      start_url: '/',
      background_color: BRAND_COLORS.canvas,
      theme_color: BRAND_COLORS.canvas,
    });
  });

  it('lists the install icons, maskable included', () => {
    expect(manifest().icons).toEqual([
      { src: '/icons/192', sizes: '192x192', type: 'image/png', purpose: 'any' },
      { src: '/icons/512', sizes: '512x512', type: 'image/png', purpose: 'any' },
      { src: '/icons/maskable', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
    ]);
  });
});
