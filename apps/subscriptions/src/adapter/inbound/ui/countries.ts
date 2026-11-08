import { COUNTRY_CODES, type CountryCode } from '@repo/core/onboarding';

export interface Country {
  code: CountryCode;
  name: string;
}

export function listCountries(locale: string): Country[] {
  const names = new Intl.DisplayNames([locale], { type: 'region' });
  return COUNTRY_CODES.map((code) => ({ code, name: names.of(code) ?? code })).sort((a, b) =>
    a.name.localeCompare(b.name, locale)
  );
}
