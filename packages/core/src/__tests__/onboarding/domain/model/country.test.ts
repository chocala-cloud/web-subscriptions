import { describe, expect, it } from 'vitest';
import { COUNTRY_CODES } from '../../../../onboarding/domain/model/country';

describe('COUNTRY_CODES', () => {
  it('holds the 249 ISO 3166-1 alpha-2 codes, once each', () => {
    expect(COUNTRY_CODES).toHaveLength(249);
    expect(new Set(COUNTRY_CODES).size).toBe(249);
    expect(COUNTRY_CODES.every((code) => /^[A-Z]{2}$/.test(code))).toBe(true);
  });

  it('leaves out regions and withdrawn codes', () => {
    for (const code of ['EU', 'UN', 'XK', 'SU', 'YU', 'UK']) {
      expect(COUNTRY_CODES).not.toContain(code as never);
    }
  });
});
