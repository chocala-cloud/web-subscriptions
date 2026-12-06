import { LOCALES } from '@repo/utils';
import { describe, expect, it } from 'vitest';
import { getDictionary } from '@/i18n/dictionaries';

const es = getDictionary('es');
const en = getDictionary('en');

describe('dictionaries', () => {
  it('has one per language', () => {
    expect(LOCALES.map((locale) => getDictionary(locale).languageName)).toEqual([
      'Español',
      'English',
    ]);
  });

  it('lists the same features and sample kudos in both languages', () => {
    expect(es.home.features).toHaveLength(en.home.features.length);
    expect(es.sampleKudos.map(({ from, to }) => [from, to])).toEqual(
      en.sampleKudos.map(({ from, to }) => [from, to])
    );
  });

  it('keeps the brand first in every title', () => {
    expect(es.meta.title).toMatch(/^Chócala · /);
    expect(en.meta.title).toMatch(/^Chócala · /);
  });

  it('still says the product is under construction (D2)', () => {
    expect(es.home.badge).toBe('En construcción');
    expect(es.meta.description).toMatch(/En construcción\.$/);
    expect(en.home.badge).toBe('Under construction');
    expect(en.meta.description).toMatch(/Under construction\.$/);
  });
});
