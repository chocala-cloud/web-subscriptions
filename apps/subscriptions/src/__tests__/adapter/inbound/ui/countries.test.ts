import { describe, expect, it } from 'vitest';
import { listCountries, listPhonePrefixes, phonePrefixLabel } from '@/adapter/inbound/ui/countries';

describe('listCountries', () => {
  it('names every code and sorts by name', () => {
    const countries = listCountries('en');

    expect(countries).toHaveLength(249);
    expect(countries.find((country) => country.code === 'ES')?.name).toBe('Spain');
    const names = countries.map((country) => country.name);
    expect(names).toEqual([...names].sort((a, b) => a.localeCompare(b, 'en')));
  });

  it('uses the requested language', () => {
    expect(listCountries('es').find((country) => country.code === 'DE')?.name).toBe('Alemania');
  });
});

describe('listPhonePrefixes', () => {
  it('offers every country, named in the language, with its prefix', () => {
    const prefixes = listPhonePrefixes('es');

    expect(prefixes).toHaveLength(249);
    expect(prefixes.find((country) => country.code === 'ES')).toEqual({
      code: 'ES',
      name: 'España',
      prefix: '+34',
    });
  });

  it('sorts by country code, as the labels start with it', () => {
    const codes = listPhonePrefixes('es').map(({ code }) => code);

    expect(codes.slice(0, 3)).toEqual(['AD', 'AE', 'AF']);
    expect(codes).toEqual([...codes].sort());
  });

  it('labels a prefix as the design does', () => {
    expect(phonePrefixLabel({ code: 'ES', name: 'Spain', prefix: '+34' })).toBe('ES +34');
  });

  it('keeps one option per country where a prefix is shared', () => {
    const plusOne = listPhonePrefixes('en').filter(({ prefix }) => prefix === '+1');

    expect(plusOne.map(({ code }) => code)).toEqual(expect.arrayContaining(['US', 'CA', 'PR']));
  });
});
