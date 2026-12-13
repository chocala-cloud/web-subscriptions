import { describe, expect, it } from 'vitest';
import { CONSENT_COOKIE, consentCookie, readConsent } from '../consent';

const SAVED_AT = new Date('2026-01-01T00:00:00.000Z');

const attributes = (cookie: string) => cookie.split('; ').slice(1);

const stored = (raw: unknown) =>
  `${CONSENT_COOKIE}=${encodeURIComponent(typeof raw === 'string' ? raw : JSON.stringify(raw))}`;

describe('consentCookie', () => {
  it('is avl-consent, a name both apps read whatever the protocol', () => {
    expect(CONSENT_COOKIE).toBe('avl-consent');
  });

  it('keeps the version, the choice and when it was made', () => {
    const [pair = ''] = consentCookie('granted', { secure: false }, SAVED_AT).split('; ');

    expect(JSON.parse(decodeURIComponent(pair.slice(`${CONSENT_COOKIE}=`.length)))).toEqual({
      v: 2,
      choice: 'granted',
      savedAt: '2026-01-01T00:00:00.000Z',
    });
  });

  it('lasts 270 days on every path, host-only and plain without a domain over http', () => {
    expect(attributes(consentCookie('denied', { secure: false }))).toEqual([
      'Path=/',
      'Max-Age=23328000',
      'SameSite=Lax',
    ]);
  });

  it('is Secure over https and reaches the whole zone with a domain', () => {
    expect(attributes(consentCookie('denied', { secure: true, domain: 'chocala.cloud' }))).toEqual([
      'Path=/',
      'Max-Age=23328000',
      'SameSite=Lax',
      'Secure',
      'Domain=chocala.cloud',
    ]);
  });
});

describe('readConsent', () => {
  it.each(['granted', 'denied'] as const)('reads back a saved %s among other cookies', (choice) => {
    const [pair = ''] = consentCookie(choice, { secure: false }, SAVED_AT).split('; ');

    expect(readConsent(`avl-locale=es; ${pair}; _clck=abc`, false)).toBe(choice);
  });

  it.each([
    ['no cookies', ''],
    ['only other cookies', 'avl-locale=es; avl-consent-old=1'],
    ['the localStorage era (version 1)', stored({ v: 1, choice: 'granted' })],
    ['no version', stored({ choice: 'granted' })],
    ['an unknown choice', stored({ v: 2, choice: 'maybe' })],
    ['not JSON', stored('{')],
    ['not an object', stored('"granted"')],
    ['null', stored('null')],
    ['a broken encoding', `${CONSENT_COOKIE}=%E0%A4%A`],
  ])('treats %s as no choice', (_, cookies) => {
    expect(readConsent(cookies, false)).toBeNull();
  });

  it('lets Global Privacy Control reject, even over a saved acceptance (D6)', () => {
    expect(readConsent('', true)).toBe('denied');
    expect(readConsent(stored({ v: 2, choice: 'granted' }), true)).toBe('denied');
  });
});
