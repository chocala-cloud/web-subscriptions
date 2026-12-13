// No 'use client' here: server components read the texts; only the banner module is a client one
export {
  AnalyticsConsent,
  type AnalyticsConsentProps,
  CookiePreferencesButton,
  type CookiePreferencesButtonProps,
} from './analytics-consent';
export { CONSENT_COOKIE, CONSENT_VERSION, type ConsentChoice } from './consent';
export { ANALYTICS_TEXTS, type AnalyticsTexts } from './texts';
