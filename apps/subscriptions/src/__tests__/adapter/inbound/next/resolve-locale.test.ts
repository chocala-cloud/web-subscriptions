import { beforeEach, describe, expect, it, vi } from 'vitest';
import { resolveLocale } from '@/adapter/inbound/next/resolve-locale';

const { cookieValues, headerValues } = vi.hoisted(() => ({
  cookieValues: new Map<string, string>(),
  headerValues: new Map<string, string>(),
}));

vi.mock('@/config/env', () => ({ env: { COOKIE_PREFIX: 'avl-' } }));
vi.mock('next/headers', () => ({
  cookies: async () => ({
    get: (name: string) => {
      const value = cookieValues.get(name);
      return value === undefined ? undefined : { name, value };
    },
  }),
  headers: async () => ({ get: (name: string) => headerValues.get(name) ?? null }),
}));
// Outside a React Server Components render, cache() would not memoize anyway
vi.mock('react', () => ({ cache: <T>(fn: T) => fn }));

beforeEach(() => {
  cookieValues.clear();
  headerValues.clear();
});

describe('resolveLocale', () => {
  it('keeps the language chosen before, over the browser', async () => {
    cookieValues.set('avl-locale', 'en');
    headerValues.set('accept-language', 'es-CL,es;q=0.9');

    await expect(resolveLocale()).resolves.toBe('en');
  });

  it('reads the __Host- cookie the middleware sets over HTTPS first', async () => {
    cookieValues.set('__Host-avl-locale', 'en');
    cookieValues.set('avl-locale', 'es');

    await expect(resolveLocale()).resolves.toBe('en');
  });

  it('ignores a cookie with a language the app does not speak', async () => {
    cookieValues.set('avl-locale', 'fr');
    headerValues.set('accept-language', 'en-US,en;q=0.9');

    await expect(resolveLocale()).resolves.toBe('en');
  });

  it('follows the browser without a choice', async () => {
    headerValues.set('accept-language', 'fr-FR,es;q=0.8,en;q=0.5');

    await expect(resolveLocale()).resolves.toBe('es');
  });

  it('falls back to Spanish', async () => {
    headerValues.set('accept-language', 'de-DE');

    await expect(resolveLocale()).resolves.toBe('es');
  });
});
