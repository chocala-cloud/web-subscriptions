import { ConfigurationError } from '@repo/utils';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { assertMockMode, waitMockLatency } from '@/adapter/outbound/mock/mock-mode';
import { resetMockWorld, testEnv } from './fakes';

vi.mock('@/config/env', async () => ({ env: (await import('./fakes')).testEnv }));

beforeEach(resetMockWorld);
afterEach(() => vi.useRealTimers());

describe('assertMockMode', () => {
  it('lets a mock through in mock mode', () => {
    expect(() => assertMockMode()).not.toThrow();
  });

  it('refuses every mock when mock mode is off', () => {
    testEnv.NEXT_PUBLIC_MOCK_MODE = false;

    expect(() => assertMockMode()).toThrow(ConfigurationError);
  });
});

describe('waitMockLatency', () => {
  it('waits MOCK_LATENCY_MS before answering', async () => {
    vi.useFakeTimers();
    testEnv.MOCK_LATENCY_MS = 300;
    let answered = false;
    void waitMockLatency().then(() => {
      answered = true;
    });

    await vi.advanceTimersByTimeAsync(299);
    expect(answered).toBe(false);
    await vi.advanceTimersByTimeAsync(1);
    expect(answered).toBe(true);
  });
});
