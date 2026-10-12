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
});
