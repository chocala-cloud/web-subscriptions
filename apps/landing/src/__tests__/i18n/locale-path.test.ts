import { describe, expect, it } from 'vitest';
import { localePath } from '@/i18n/locale-path';

describe('localePath', () => {
  it('serves Spanish at the root, without a prefix', () => {
    expect(localePath('es')).toBe('/');
    expect(localePath('es', '/privacy')).toBe('/privacy');
  });

  it('serves English under /en, with the same slug', () => {
    expect(localePath('en')).toBe('/en');
    expect(localePath('en', '/privacy')).toBe('/en/privacy');
  });
});
