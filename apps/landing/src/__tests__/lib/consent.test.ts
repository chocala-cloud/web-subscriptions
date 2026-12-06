import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  browserStorage,
  CONSENT_STORAGE_KEY,
  type ConsentStorage,
  readConsent,
  saveConsent,
} from '@/lib/consent';

const memoryStorage = (initial?: string): ConsentStorage => {
  const items = new Map<string, string>(
    initial === undefined ? [] : [[CONSENT_STORAGE_KEY, initial]]
  );
  return {
    getItem: (key) => items.get(key) ?? null,
    setItem: (key, value) => void items.set(key, value),
  };
};

const SAVED_AT = new Date('2026-01-01T00:00:00.000Z');

describe('consent', () => {
  it.each(['granted', 'denied'] as const)('reads back a saved %s', (choice) => {
    const storage = memoryStorage();
    saveConsent(choice, storage, SAVED_AT);

    expect(readConsent(storage, SAVED_AT)).toBe(choice);
    expect(JSON.parse(storage.getItem(CONSENT_STORAGE_KEY) ?? '')).toEqual({
      choice,
      savedAt: '2026-01-01T00:00:00.000Z',
    });
  });

  it('asks again 9 months after the choice', () => {
    const storage = memoryStorage();
    saveConsent('granted', storage, SAVED_AT);

    expect(readConsent(storage, new Date('2026-09-30T23:59:59.000Z'))).toBe('granted');
    expect(readConsent(storage, new Date('2026-10-01T00:00:00.000Z'))).toBeNull();
  });

  it.each([
    ['nothing stored', undefined],
    ['not JSON', '{'],
    ['not an object', '"granted"'],
    ['null', 'null'],
    ['an unknown choice', '{"choice":"maybe","savedAt":"2026-01-01T00:00:00.000Z"}'],
    ['no date', '{"choice":"granted"}'],
    ['an invalid date', '{"choice":"granted","savedAt":"yesterday"}'],
  ])('treats %s as no choice', (_, stored) => {
    expect(readConsent(memoryStorage(stored), SAVED_AT)).toBeNull();
  });

  it('asks every time when the browser keeps no site data', () => {
    const blocked: ConsentStorage = {
      getItem: () => {
        throw new Error('SecurityError');
      },
      setItem: () => {
        throw new Error('QuotaExceededError');
      },
    };

    expect(readConsent(blocked)).toBeNull();
    expect(readConsent(null)).toBeNull();
    expect(() => saveConsent('denied', blocked)).not.toThrow();
    expect(() => saveConsent('denied', null)).not.toThrow();
  });
});

describe('browserStorage', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("is the window's localStorage", () => {
    const localStorage = memoryStorage();
    vi.stubGlobal('window', { localStorage });

    expect(browserStorage()).toBe(localStorage);
  });

  it('is null when reading localStorage throws, or outside a browser', () => {
    vi.stubGlobal('window', {
      get localStorage() {
        throw new Error('SecurityError');
      },
    });
    expect(browserStorage()).toBeNull();

    vi.unstubAllGlobals();
    expect(browserStorage()).toBeNull();
  });
});
