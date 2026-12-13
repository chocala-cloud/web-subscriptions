import { DEFAULT_LOCALE, type Locale } from '@repo/utils';

export const HOME_PATH = '/';
export const ONBOARDING_PATH = '/onboarding';
export const ONBOARDING_PERSON_PATH = '/onboarding/person';
export const ONBOARDING_ORGANIZATION_PATH = '/onboarding/organization';

// The landing's policy: Spanish at /privacy, every other language under its prefix
export function landingPrivacyUrl(landingUrl: string, locale: Locale): string {
  return new URL(locale === DEFAULT_LOCALE ? '/privacy' : `/${locale}/privacy`, landingUrl).href;
}
