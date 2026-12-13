import { buildCookieName } from '@repo/utils';

export type ConsentChoice = 'granted' | 'denied';

// Never __Host-: that prefix forbids the Domain the landing and the app share it through
export const CONSENT_COOKIE = buildCookieName('consent');

// 1 was the landing's localStorage (AVL-52). A new version asks everyone again
export const CONSENT_VERSION = 2;

// Clarity honours a consent for up to 9 months
export const CONSENT_MAX_AGE_SECONDS = 270 * 24 * 60 * 60;

export interface ConsentCookieOptions {
  // The zone (chocala.cloud) reaches every subdomain; unset, the cookie stays on this host
  domain?: string;
  secure: boolean;
}

const isChoice = (value: unknown): value is ConsentChoice =>
  value === 'granted' || value === 'denied';

export function consentCookie(
  choice: ConsentChoice,
  { domain, secure }: ConsentCookieOptions,
  now = new Date()
): string {
  const value = encodeURIComponent(
    JSON.stringify({ v: CONSENT_VERSION, choice, savedAt: now.toISOString() })
  );
  return [
    `${CONSENT_COOKIE}=${value}`,
    'Path=/',
    `Max-Age=${CONSENT_MAX_AGE_SECONDS}`,
    'SameSite=Lax',
    ...(secure ? ['Secure'] : []),
    ...(domain ? [`Domain=${domain}`] : []),
  ].join('; ');
}

// Global Privacy Control counts as a saved rejection (D6); another version, as no choice (D7)
export function readConsent(cookies: string, globalPrivacyControl: boolean): ConsentChoice | null {
  if (globalPrivacyControl) return 'denied';
  const raw = cookies
    .split(';')
    .map((cookie) => cookie.trim())
    .find((cookie) => cookie.startsWith(`${CONSENT_COOKIE}=`))
    ?.slice(CONSENT_COOKIE.length + 1);
  if (!raw) return null;
  try {
    const parsed: unknown = JSON.parse(decodeURIComponent(raw));
    if (typeof parsed !== 'object' || parsed === null) return null;
    const { v, choice } = parsed as Record<string, unknown>;
    return v === CONSENT_VERSION && isChoice(choice) ? choice : null;
  } catch {
    return null;
  }
}
