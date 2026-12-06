import { LOCALES } from '@repo/utils';
import { describe, expect, it } from 'vitest';
import { getDictionary } from '@/i18n/dictionaries';
import { CLARITY_COOKIES, DATA_CONTROLLER } from '@/lib/privacy';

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

describe('privacy texts', () => {
  it('give the policy the same sections in both languages', () => {
    expect(es.privacy.sections).toHaveLength(en.privacy.sections.length);
    es.privacy.sections.forEach((section, index) => {
      expect(section.paragraphs).toHaveLength(en.privacy.sections[index]?.paragraphs.length ?? -1);
    });
  });

  it.each(LOCALES)('call the policy by one name in the footer and the banner (%s)', (locale) => {
    const { footer, consent, privacy } = getDictionary(locale);

    expect(footer.privacy).toBe(privacy.title);
    expect(consent.privacy).toBe(privacy.title);
    expect(footer.cookiePreferences).toBe(consent.label);
  });

  it.each(LOCALES)('name the controller and explain every Clarity cookie (%s)', (locale) => {
    const { privacy } = getDictionary(locale);

    expect(privacy.controller.body(DATA_CONTROLLER.name)).toContain(DATA_CONTROLLER.name);
    for (const { name } of CLARITY_COOKIES) {
      expect(privacy.cookies.purposes[name], name).not.toBe('');
    }
  });

  it.each(LOCALES)('name Clarity in the banner, so the choice is informed (%s)', (locale) => {
    expect(getDictionary(locale).consent.message).toContain('Microsoft Clarity');
  });
});
