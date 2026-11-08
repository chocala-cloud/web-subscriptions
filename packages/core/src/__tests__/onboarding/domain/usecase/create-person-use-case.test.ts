import { describe, expect, it, vi } from 'vitest';
import type { PersonDetails } from '../../../../onboarding/domain/model/person-details';
import type { CreatePersonResult } from '../../../../onboarding/domain/port/outbound/person-client';
import { CreatePersonUseCase } from '../../../../onboarding/domain/usecase/create-person-use-case';
import type { LinkPersonOutputValue } from '../../../../session';

const details: PersonDetails = { firstName: 'Ada', email: 'ada@example.com', nationality: 'GB' };

const build = (
  created: CreatePersonResult,
  linked: LinkPersonOutputValue = { status: 'pending' }
) => {
  const personClient = { create: vi.fn(async () => created) };
  const linkPerson = { handle: vi.fn(async () => linked) };
  return { useCase: new CreatePersonUseCase(personClient, linkPerson), personClient, linkPerson };
};

describe('CreatePersonUseCase', () => {
  it('creates the person and waits for the link', async () => {
    const session = { identityId: 'i-1', personId: 'p-1', expiresAt: '2026-12-01T00:00:00.000Z' };
    const { useCase, personClient } = build('created', { status: 'linked', session });

    await expect(useCase.handle(details)).resolves.toEqual({ status: 'linked' });
    expect(personClient.create).toHaveBeenCalledWith(details);
  });

  it('waits for the link of a person that already exists', async () => {
    const { useCase, linkPerson } = build('exists');

    await expect(useCase.handle(details)).resolves.toEqual({ status: 'pending' });
    expect(linkPerson.handle).toHaveBeenCalledTimes(1);
  });

  it('passes on a session lost while linking', async () => {
    const { useCase } = build('created', { status: 'unauthenticated' });

    await expect(useCase.handle(details)).resolves.toEqual({ status: 'unauthenticated' });
  });

  it.each(['rejected', 'unauthenticated', 'failed'] as const)(
    'does not wait for a link when the creation is %s',
    async (result) => {
      const { useCase, linkPerson } = build(result);

      await expect(useCase.handle(details)).resolves.toEqual({ status: result });
      expect(linkPerson.handle).not.toHaveBeenCalled();
    }
  );
});
