import { describe, expect, it } from 'vitest';
import {
  DEFAULT_LOCALE,
  isLocale,
  LOCALES,
  matchAcceptLanguage,
  matchLocale,
} from '../../i18n/locales';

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

describe('matchLocale', () => {
  it.each([
    ['es', 'es'],
    ['es-CL', 'es'],
    ['es-419', 'es'],
    ['EN-us', 'en'],
    [' en ', 'en'],
  ])('reads %s as %s', (tag, locale) => {
    expect(matchLocale(tag)).toBe(locale);
  });

  it.each(['fr', 'pt-BR', '', '*'])('has nothing for %s', (tag) => {
    expect(matchLocale(tag)).toBeNull();
  });
});

describe('matchAcceptLanguage', () => {
  it('picks the supported language the browser weighs highest', () => {
    expect(matchAcceptLanguage('fr-FR,fr;q=0.9,en;q=0.8,es;q=0.7')).toBe('en');
    expect(matchAcceptLanguage('en;q=0.5,es-CL;q=0.9')).toBe('es');
  });

  it('keeps the header order between equal weights', () => {
    expect(matchAcceptLanguage('en-GB,es')).toBe('en');
  });

  it('skips languages the browser refuses with q=0', () => {
    expect(matchAcceptLanguage('es;q=0,en;q=0.1')).toBe('en');
  });

  it.each([null, '', 'fr,de;q=0.9', '*'])('has nothing for %s', (header) => {
    expect(matchAcceptLanguage(header)).toBeNull();
  });
});
