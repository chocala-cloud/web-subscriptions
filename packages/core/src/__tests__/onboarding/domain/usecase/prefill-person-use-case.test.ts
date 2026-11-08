import { describe, expect, it } from 'vitest';
import { PrefillPersonUseCase } from '../../../../onboarding/domain/usecase/prefill-person-use-case';

describe('PrefillPersonUseCase', () => {
  it('prefills the email of the identity', async () => {
    const identityClient = {
      findMe: async () => ({ identityId: 'i-1', personId: null, email: 'ada@example.com' }),
    };

    await expect(new PrefillPersonUseCase(identityClient).handle()).resolves.toEqual({
      email: 'ada@example.com',
    });
  });

  it('leaves the email empty when the identity cannot be read', async () => {
    const identityClient = {
      findMe: async () => {
        throw new Error('404');
      },
    };

    await expect(new PrefillPersonUseCase(identityClient).handle()).resolves.toEqual({
      email: '',
    });
  });
});
