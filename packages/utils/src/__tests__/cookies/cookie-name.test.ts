import { describe, expect, it } from 'vitest';
import { buildCookieName } from '../../cookies/cookie-name';

describe('buildCookieName', () => {
  it('adds the organization prefix', () => {
    expect(buildCookieName('session')).toBe('avl-session');
  });

  it('adds __Host- when secure', () => {
    expect(buildCookieName('session', { secure: true })).toBe('__Host-avl-session');
  });

  it('supports a custom prefix', () => {
    expect(buildCookieName('session', { prefix: 'x-' })).toBe('x-session');
  });

  // cdk-bff-subscriptions hardcodes these names: a change here breaks the login
  it('matches the cookies the BFF sets over HTTPS', () => {
    expect(buildCookieName('session', { secure: true })).toBe('__Host-avl-session');
    expect(buildCookieName('login', { secure: true })).toBe('__Host-avl-login');
  });
});
