import type { Locale } from '@repo/utils';

// One source for the landing and the app, so the banner and both footers never drift apart
export interface AnalyticsTexts {
  // Also the title of the landing's /privacy
  privacyPolicy: string;
  // The banner's name and the footer button that reopens it
  cookiePreferences: string;
  message: string;
  // On a phone, so the banner leaves the landing's Sign in in sight
  shortMessage: string;
  accept: string;
  reject: string;
}

export const ANALYTICS_TEXTS: Record<Locale, AnalyticsTexts> = {
  // Neutral Latin American Spanish with tú, as the landing
  es: {
    privacyPolicy: 'Política de privacidad',
    cookiePreferences: 'Preferencias de cookies',
    message:
      'Usamos Microsoft Clarity para entender cómo se usan este sitio y la app, sin ver lo que escribes. Con tu permiso usa cookies; sin él, mide sin cookies.',
    shortMessage: 'Medimos el uso con Microsoft Clarity; cookies solo si aceptas.',
    accept: 'Aceptar',
    reject: 'Rechazar',
  },
  en: {
    privacyPolicy: 'Privacy policy',
    cookiePreferences: 'Cookie preferences',
    message:
      'We use Microsoft Clarity to understand how this site and the app are used, without seeing what you type. With your permission it uses cookies; without it, it measures without cookies.',
    shortMessage: 'We measure use with Microsoft Clarity; cookies only if you accept.',
    accept: 'Accept',
    reject: 'Reject',
  },
};
