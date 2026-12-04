import { describe, expect, it } from 'vitest';
import { DEFAULT_LOCALE, isLocale, LOCALES } from '../../i18n/locales';

describe('locales', () => {
  it('speaks Spanish first and English second', () => {
    expect(LOCALES).toEqual(['es', 'en']);
    expect(DEFAULT_LOCALE).toBe('es');
  });

  it.each(['es', 'en'])('accepts %s', (value) => {
    expect(isLocale(value)).toBe(true);
  });

  it.each(['es-CL', 'EN', 'fr', '', undefined, null, 1])('refuses %s', (value) => {
    expect(isLocale(value)).toBe(false);
  });
});
