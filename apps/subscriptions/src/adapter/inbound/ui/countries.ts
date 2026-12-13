import { CALLING_CODES, COUNTRY_CODES, type CountryCode } from '@repo/core/onboarding';

export interface Country {
  code: CountryCode;
  name: string;
}

export interface PhonePrefix extends Country {
  prefix: string;
}

export function listCountries(locale: string): Country[] {
  const names = new Intl.DisplayNames([locale], { type: 'region' });
  return COUNTRY_CODES.map((code) => ({ code, name: names.of(code) ?? code })).sort((a, b) =>
    a.name.localeCompare(b.name, locale)
  );
}

// One option per country, not per prefix: several share +1, +7 or +44. Sorted by code, the
// order of the design's "ES +34" labels
export function listPhonePrefixes(locale: string): PhonePrefix[] {
  return listCountries(locale)
    .map((country) => ({ ...country, prefix: CALLING_CODES[country.code] }))
    .sort((a, b) => a.code.localeCompare(b.code));
}

export function phonePrefixLabel({ code, prefix }: PhonePrefix): string {
  return `${code} ${prefix}`;
}
