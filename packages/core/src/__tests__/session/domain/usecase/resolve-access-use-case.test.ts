import { describe, expect, it } from 'vitest';
import type { Session } from '../../../../session/domain/model/session';
import type { SessionClient } from '../../../../session/domain/port/outbound/session-client';
import { ResolveAccessUseCase } from '../../../../session/domain/usecase/resolve-access-use-case';

const session: Session = {
  identityId: 'i-1',
  personId: 'p-1',
  expiresAt: '2026-12-01T00:00:00.000Z',
};

const clientFinding = (found: Session | null): SessionClient => ({
  find: async () => found,
});

describe('ResolveAccessUseCase', () => {
  it('asks for the login when the BFF does not know the session', async () => {
    await expect(new ResolveAccessUseCase(clientFinding(null)).handle()).resolves.toEqual({
      step: 'login',
    });
  });

  it('sends a session without a person to the person step', async () => {
    const unlinked = { ...session, personId: null };

    await expect(new ResolveAccessUseCase(clientFinding(unlinked)).handle()).resolves.toEqual({
      step: 'person',
      session: unlinked,
    });
  });

  it('sends a session with a person to the organization step', async () => {
    await expect(new ResolveAccessUseCase(clientFinding(session)).handle()).resolves.toEqual({
      step: 'organization',
      session,
    });
  });
});
