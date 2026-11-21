import { vi } from 'vitest';
import type { MockStore } from '@/adapter/outbound/mock/store/mock-store';

// Stand-ins for next/headers, next/navigation and @/config/env, wired with vi.mock in each test file

const values = new Map<string, string>();

export const cookieJar = {
  values,
  get: (name: string) => {
    const value = values.get(name);
    return value === undefined ? undefined : { name, value };
  },
  set: vi.fn((name: string, value: string, _options?: object) => {
    values.set(name, value);
  }),
  delete: vi.fn((name: string) => {
    values.delete(name);
  }),
};

const DEFAULT_ENV = {
  NEXT_PUBLIC_MOCK_MODE: true,
  NEXT_PUBLIC_LANDING_URL: 'http://localhost:3000',
  COOKIE_PREFIX: 'avl-',
  MOCK_USER_EMAIL: 'ada@example.com',
  MOCK_USER_PASSWORD: 'secret',
  MOCK_USER_HAS_PERSON: false,
  MOCK_LATENCY_MS: 0,
};

export const testEnv = { ...DEFAULT_ENV };

export class Redirected extends Error {
  constructor(readonly url: string) {
    super(`redirected to ${url}`);
  }
}

export const redirect = vi.fn((url: string): never => {
  throw new Redirected(url);
});

export function resetMockWorld(): void {
  values.clear();
  cookieJar.set.mockClear();
  cookieJar.delete.mockClear();
  redirect.mockClear();
  Object.assign(testEnv, DEFAULT_ENV);
  delete (globalThis as typeof globalThis & { avlMockStore?: MockStore }).avlMockStore;
}
