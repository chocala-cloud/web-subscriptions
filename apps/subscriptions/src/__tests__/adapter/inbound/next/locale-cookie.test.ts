import { describe, expect, it } from 'vitest';
import {
  localeCookieName,
  localeCookieNames,
  localeCookieOptions,
} from '@/adapter/inbound/next/locale-cookie';

describe('locale cookie', () => {
  it('is named like every cookie of the app, __Host- over HTTPS', () => {
    expect(localeCookieName('avl-', true)).toBe('__Host-avl-locale');
    expect(localeCookieName('avl-', false)).toBe('avl-locale');
  });

  it('is read under both names, the secure one first', () => {
    expect(localeCookieNames('avl-')).toEqual(['__Host-avl-locale', 'avl-locale']);
  });

  it('is httpOnly, site-wide and lasts a year', () => {
    expect(localeCookieOptions(true)).toEqual({
      httpOnly: true,
      secure: true,
      sameSite: 'lax',
      path: '/',
      maxAge: 31_536_000,
    });
    expect(localeCookieOptions(false).secure).toBe(false);
  });
});
