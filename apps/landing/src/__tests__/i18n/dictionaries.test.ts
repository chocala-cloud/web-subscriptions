import { ANALYTICS_TEXTS, CONSENT_COOKIE } from '@repo/analytics';
import { buildCookieName, LOCALES } from '@repo/utils';
import { describe, expect, it } from 'vitest';
import { getDictionary } from '@/i18n/dictionaries';
import type { Dictionary } from '@/i18n/dictionary';
import { COOKIES, DATA_CONTROLLER } from '@/lib/privacy';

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
    const shape = ({ privacy }: Dictionary) =>
      [...privacy.sections, privacy.retention, privacy.choice, privacy.rights, privacy.changes].map(
        ({ paragraphs, items }) => [paragraphs.length, items?.length ?? 0]
      );

    expect(shape(es)).toEqual(shape(en));
  });

  it.each(LOCALES)('call the policy by the name the banner and the footers use (%s)', (locale) => {
    expect(getDictionary(locale).privacy.title).toBe(ANALYTICS_TEXTS[locale].privacyPolicy);
  });

  it.each(LOCALES)('name the controller and explain every cookie (%s)', (locale) => {
    const { privacy } = getDictionary(locale);

    expect(privacy.controller.body(DATA_CONTROLLER.name)).toContain(DATA_CONTROLLER.name);
    for (const { name } of COOKIES) {
      expect(privacy.cookies.rows[name].purpose, name).not.toBe('');
      expect(privacy.cookies.rows[name].duration, name).not.toBe('');
    }
  });

  it.each(LOCALES)('say a cookie on the zone reaches its subdomains (%s)', (locale) => {
    expect(getDictionary(locale).privacy.cookies.subdomains('chocala.cloud')).toMatch(
      /^chocala\.cloud \S+ .*subdominios|^chocala\.cloud and its subdomains$/
    );
  });

  it.each(LOCALES)('point to the policy next to the sign-up buttons (%s)', (locale) => {
    const { home, privacy } = getDictionary(locale);

    expect(home.privacyNotice.link.toLowerCase()).toBe(privacy.title.toLowerCase());
  });
});

describe('privacy cookies', () => {
  const names = COOKIES.map(({ name }) => name);

  it('name ours as the code builds them over HTTPS', () => {
    expect(names).toEqual(
      expect.arrayContaining([
        buildCookieName('session', { secure: true }),
        buildCookieName('login', { secure: true }),
        buildCookieName('locale', { secure: true }),
        CONSENT_COOKIE,
      ])
    );
  });

  it("measure only with Clarity's two cookies, none of Microsoft's own", () => {
    expect(COOKIES.filter(({ kind }) => kind === 'analytics').map(({ name }) => name)).toEqual([
      '_clck',
      '_clsk',
    ]);
    for (const microsoft of ['CLID', 'ANONCHK', 'MR', 'MUID', 'SM']) {
      expect(names).not.toContain(microsoft);
    }
  });
});
