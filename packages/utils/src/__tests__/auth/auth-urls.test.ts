import { describe, expect, it } from 'vitest';
import { buildAuthUrls, buildLoginPath } from '../../auth/auth-urls';

describe('buildAuthUrls', () => {
  it('points to the BFF login on the subscriptions origin', () => {
    expect(buildAuthUrls('https://app.chocala.cloud', { mock: false })).toEqual({
      signIn: 'https://app.chocala.cloud/api/auth/login',
      signUp: 'https://app.chocala.cloud/api/auth/login?screen=signup',
    });
  });

  it('skips the BFF in mock mode', () => {
    expect(buildAuthUrls('https://app.chocala.cloud', { mock: true })).toEqual({
      signIn: 'https://app.chocala.cloud/',
      signUp: 'https://app.chocala.cloud/',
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
});
