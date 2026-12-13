import { describe, expect, it } from 'vitest';
import { CALLING_CODES } from '../../../../onboarding/domain/model/calling-code';
import { COUNTRY_CODES } from '../../../../onboarding/domain/model/country';

describe('CALLING_CODES', () => {
  it('gives every country a prefix CreatePerson accepts', () => {
    expect(Object.keys(CALLING_CODES).sort()).toEqual([...COUNTRY_CODES].sort());
    expect(Object.values(CALLING_CODES).every((prefix) => /^\+[0-9]{1,4}$/.test(prefix))).toBe(
      true
    );
  });

  it.each([
    ['ES', '+34'],
    ['CL', '+56'],
    ['PT', '+351'],
    ['FR', '+33'],
    ['US', '+1'],
  ] as const)('dials %s with %s', (country, prefix) => {
    expect(CALLING_CODES[country]).toBe(prefix);
  });
});
