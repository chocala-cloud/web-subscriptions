import type { PersonDetails } from '@repo/core/onboarding';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { createMockPerson } from '@/adapter/outbound/mock/onboarding/mock-person-actions';
import { MockPersonClient } from '@/adapter/outbound/mock/onboarding/mock-person-client';

vi.mock('@/adapter/outbound/mock/onboarding/mock-person-actions', () => ({
  createMockPerson: vi.fn(),
}));

const details: PersonDetails = {
  firstName: 'Ada',
  email: 'ada@example.com',
  nationality: 'GB',
  locale: 'es',
};

beforeEach(() => {
  vi.mocked(createMockPerson).mockReset();
});

describe('MockPersonClient', () => {
  it.each(['created', 'rejected', 'unauthenticated'] as const)(
    'answers what the server action answered: %s',
    async (result) => {
      vi.mocked(createMockPerson).mockResolvedValue(result);

      await expect(new MockPersonClient().create(details)).resolves.toBe(result);
      expect(createMockPerson).toHaveBeenCalledWith(details);
    }
  );

  it('reads a failed call to the server action as a failure', async () => {
    vi.mocked(createMockPerson).mockImplementation(async () => {
      throw new Error('mock mode is off');
    });

    await expect(new MockPersonClient().create(details)).resolves.toBe('failed');
  });
});
