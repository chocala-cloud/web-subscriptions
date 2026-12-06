import { describe, expect, it, vi } from 'vitest';
import type { PersonDetails } from '../../../../onboarding/domain/model/person-details';
import type { CreatePersonResult } from '../../../../onboarding/domain/port/outbound/person-client';
import { CreatePersonUseCase } from '../../../../onboarding/domain/usecase/create-person-use-case';

const details: PersonDetails = {
  firstName: 'Ada',
  email: 'ada@example.com',
  nationality: 'GB',
  locale: 'es',
};

describe('CreatePersonUseCase', () => {
  it.each([
    'created',
    'rejected',
    'unauthenticated',
    'failed',
  ] as const satisfies readonly CreatePersonResult[])(
    'creates the person and answers %s, with no wait',
    async (result) => {
      const personClient = { create: vi.fn(async () => result) };

      await expect(new CreatePersonUseCase(personClient).handle(details)).resolves.toEqual({
        status: result,
      });
      expect(personClient.create).toHaveBeenCalledExactlyOnceWith(details);
    }
  );
});
