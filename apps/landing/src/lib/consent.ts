export type ConsentChoice = 'granted' | 'denied';

export const CONSENT_STORAGE_KEY = 'avl-consent';

// Clarity honours a consent for up to 9 months: after that the banner asks again
const CONSENT_VALIDITY_MONTHS = 9;

export type ConsentStorage = Pick<Storage, 'getItem' | 'setItem'>;

const isChoice = (value: unknown): value is ConsentChoice =>
  value === 'granted' || value === 'denied';

export function readConsent(
  storage: ConsentStorage | null,
  now = new Date()
): ConsentChoice | null {
  try {
    const raw = storage?.getItem(CONSENT_STORAGE_KEY);
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    if (typeof parsed !== 'object' || parsed === null) return null;
    const { choice, savedAt } = parsed as Record<string, unknown>;
    if (!isChoice(choice) || typeof savedAt !== 'string') return null;
    const expiry = new Date(savedAt);
    if (Number.isNaN(expiry.getTime())) return null;
    expiry.setUTCMonth(expiry.getUTCMonth() + CONSENT_VALIDITY_MONTHS);
    return now < expiry ? choice : null;
  } catch {
    return null;
  }
}

export function saveConsent(
  choice: ConsentChoice,
  storage: ConsentStorage | null,
  now = new Date()
): void {
  try {
    storage?.setItem(CONSENT_STORAGE_KEY, JSON.stringify({ choice, savedAt: now.toISOString() }));
  } catch {
    // Storage full or blocked: the banner simply asks again on the next visit
  }
}

// Reading localStorage throws when the browser blocks site data
export function browserStorage(): ConsentStorage | null {
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}
