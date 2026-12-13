import { LOCALES } from '@repo/utils';
import { describe, expect, it } from 'vitest';
import { ANALYTICS_TEXTS } from '../texts';

describe('analytics texts', () => {
  it('speak every language of the sites', () => {
    expect(Object.keys(ANALYTICS_TEXTS)).toEqual([...LOCALES]);
  });

  it.each(LOCALES)('name Clarity in the banner, so the choice is informed (%s)', (locale) => {
    expect(ANALYTICS_TEXTS[locale].message).toContain('Microsoft Clarity');
    expect(ANALYTICS_TEXTS[locale].shortMessage).toContain('Microsoft Clarity');
  });

  it.each(LOCALES)('leave no text empty (%s)', (locale) => {
    for (const [key, text] of Object.entries(ANALYTICS_TEXTS[locale])) {
      expect(text.trim(), key).not.toBe('');
    }
  });
});
