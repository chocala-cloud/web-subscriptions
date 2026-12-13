import { DEFAULT_LOCALE, type Locale } from '@repo/utils';

export const HOME_PATH = '/';
export const ONBOARDING_PATH = '/onboarding';
export const ONBOARDING_PERSON_PATH = '/onboarding/person';
export const ONBOARDING_ORGANIZATION_PATH = '/onboarding/organization';
// The last screen until the home exists (AVL-31): nothing in the onboarding leads out of /onboarding
export const ONBOARDING_DONE_PATH = '/onboarding/done';

// Shown, never linked: /org/<slug> comes with AVL-31
export const ORGANIZATION_ADDRESS_PREFIX = 'chocala.cloud/org/';

// The landing's policy: Spanish at /privacy, every other language under its prefix
export function landingPrivacyUrl(landingUrl: string, locale: Locale): string {
  return new URL(locale === DEFAULT_LOCALE ? '/privacy' : `/${locale}/privacy`, landingUrl).href;
}
