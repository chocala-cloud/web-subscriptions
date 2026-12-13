import { describe, expect, it } from 'vitest';
import { landingPrivacyUrl } from '@/adapter/inbound/paths';

describe('landingPrivacyUrl', () => {
  it.each([
    ['es', 'https://chocala.cloud', 'https://chocala.cloud/privacy'],
    ['en', 'https://chocala.cloud', 'https://chocala.cloud/en/privacy'],
    ['en', 'http://localhost:3000/', 'http://localhost:3000/en/privacy'],
  ] as const)('points %s to the policy on %s', (locale, landingUrl, expected) => {
    expect(landingPrivacyUrl(landingUrl, locale)).toBe(expected);
  });
});
