import { describe, expect, it } from 'vitest';
import { buildAuthUrls, buildLoginPath } from '../../auth/auth-urls';

describe('buildAuthUrls', () => {
  it('points to the BFF login on the subscriptions origin', () => {
    expect(buildAuthUrls('https://app.chocala.cloud', { mock: false })).toEqual({
      signIn: 'https://app.chocala.cloud/api/auth/login',
      signUp: 'https://app.chocala.cloud/api/auth/login?screen=signup',
    });
  });

  it('sends both to the mock login in mock mode, which has no sign-up', () => {
    expect(buildAuthUrls('http://localhost:3001', { mock: true })).toEqual({
      signIn: 'http://localhost:3001/mock/login',
      signUp: 'http://localhost:3001/mock/login',
    });
  });

  it('ignores a trailing slash in the base URL', () => {
    expect(buildAuthUrls('http://localhost:3001/', { mock: false }).signIn).toBe(
      'http://localhost:3001/api/auth/login'
    );
  });
});

describe('buildLoginPath', () => {
  it('sends the page back as returnTo', () => {
    expect(buildLoginPath('/')).toBe('/api/auth/login?returnTo=%2F');
  });

  it('encodes the query of the page', () => {
    expect(buildLoginPath('/billing?tab=invoices&page=2')).toBe(
      '/api/auth/login?returnTo=%2Fbilling%3Ftab%3Dinvoices%26page%3D2'
    );
  });

  it('sends the page back to the mock login in mock mode', () => {
    expect(buildLoginPath('/onboarding', { mock: true })).toBe(
      '/mock/login?returnTo=%2Fonboarding'
    );
  });

  it('keeps the BFF login when mock mode is off', () => {
    expect(buildLoginPath('/', { mock: false })).toBe('/api/auth/login?returnTo=%2F');
  });
});
