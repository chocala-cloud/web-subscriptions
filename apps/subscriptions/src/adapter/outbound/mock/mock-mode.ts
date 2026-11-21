import 'server-only';
import { ConfigurationError } from '@repo/utils';
import { env } from '@/config/env';

// A server action is a public endpoint even when nothing calls it: the mocks answer only in mock mode
export function assertMockMode(): void {
  if (!env.NEXT_PUBLIC_MOCK_MODE) {
    throw new ConfigurationError('mock mode is off');
  }
}

export function waitMockLatency(): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, env.MOCK_LATENCY_MS));
}
