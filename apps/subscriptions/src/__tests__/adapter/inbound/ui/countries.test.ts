import { describe, expect, it } from 'vitest';
import { listCountries } from '@/adapter/inbound/ui/countries';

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
