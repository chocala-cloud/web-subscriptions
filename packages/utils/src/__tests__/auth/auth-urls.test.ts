import { describe, expect, it } from 'vitest';
import { buildAuthUrls, buildLoginPath } from '../../auth/auth-urls';

describe('buildAuthUrls', () => {
  it('points to the BFF login on the subscriptions origin, back to the app in the given language', () => {
    expect(buildAuthUrls('https://app.chocala.cloud', { mock: false, locale: 'es' })).toEqual({
      signIn: 'https://app.chocala.cloud/api/auth/login?returnTo=%2F%3Flang%3Des',
      signUp: 'https://app.chocala.cloud/api/auth/login?screen=signup&returnTo=%2F%3Flang%3Des',
    });
  });

  it('carries English the same way', () => {
    expect(buildAuthUrls('https://app.chocala.cloud', { mock: false, locale: 'en' }).signUp).toBe(
      'https://app.chocala.cloud/api/auth/login?screen=signup&returnTo=%2F%3Flang%3Den'
    );
  });

  it('sends both to the mock login in mock mode, which has no sign-up', () => {
    expect(buildAuthUrls('http://localhost:3001', { mock: true, locale: 'en' })).toEqual({
      signIn: 'http://localhost:3001/mock/login?returnTo=%2F%3Flang%3Den',
      signUp: 'http://localhost:3001/mock/login?returnTo=%2F%3Flang%3Den',
    });
  });

  it('ignores a trailing slash in the base URL', () => {
    expect(buildAuthUrls('http://localhost:3001/', { mock: false, locale: 'es' }).signIn).toBe(
      'http://localhost:3001/api/auth/login?returnTo=%2F%3Flang%3Des'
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
