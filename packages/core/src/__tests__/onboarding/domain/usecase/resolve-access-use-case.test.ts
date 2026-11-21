import { describe, expect, it } from 'vitest';
import type {
  PersonLookupClient,
  PersonLookupResult,
} from '../../../../onboarding/domain/port/outbound/person-lookup-client';
import { ResolveAccessUseCase } from '../../../../onboarding/domain/usecase/resolve-access-use-case';

const clientFinding = (result: PersonLookupResult): PersonLookupClient => ({
  findMe: async () => result,
});

describe('ResolveAccessUseCase', () => {
  it('asks for the login when the BFF does not know the session', async () => {
    await expect(
      new ResolveAccessUseCase(clientFinding('unauthenticated')).handle()
    ).resolves.toEqual({ step: 'login' });
  });

  it('sends a session without a person to the person step', async () => {
    await expect(new ResolveAccessUseCase(clientFinding('missing')).handle()).resolves.toEqual({
      step: 'person',
    });
  });

  it('sends a session with a person to the organization step', async () => {
    await expect(new ResolveAccessUseCase(clientFinding('found')).handle()).resolves.toEqual({
      step: 'organization',
    });
  });

  it('lets a failed lookup through, so no step is guessed', async () => {
    const failing: PersonLookupClient = {
      findMe: async () => {
        throw new Error('GET /v1/people/me answered 500');
      },
    };

    await expect(new ResolveAccessUseCase(failing).handle()).rejects.toThrow('answered 500');
  });
});
