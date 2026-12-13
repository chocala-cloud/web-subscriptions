import { describe, expect, it, vi } from 'vitest';
import type {
  PersonLookupClient,
  PersonLookupResult,
} from '../../../../onboarding/domain/port/outbound/person-lookup-client';
import { ResolveAccessUseCase } from '../../../../onboarding/domain/usecase/resolve-access-use-case';
import type { Organization } from '../../../../organizations/domain/model/organization';
import type { MyOrganizationsClient } from '../../../../organizations/domain/port/outbound/my-organizations-client';

const organization = (slug: string): Organization => ({
  orgId: `org-${slug}`,
  slug,
  name: 'Los Pumas',
  category: 'SPORTS',
  kind: 'SPORTS_TEAM',
  kindDetails: { sport: 'Rugby' },
  timeZone: 'Europe/Madrid',
});

const personFinding = (result: PersonLookupResult): PersonLookupClient => ({
  findMe: async () => result,
});

const organizationsFinding = (
  result: Organization[] | 'unauthenticated'
): MyOrganizationsClient & { findMine: ReturnType<typeof vi.fn> } => ({
  findMine: vi.fn(async () => result),
});

const resolve = (person: PersonLookupResult, organizations: Organization[] | 'unauthenticated') =>
  new ResolveAccessUseCase(personFinding(person), organizationsFinding(organizations)).handle();

describe('ResolveAccessUseCase', () => {
  it('asks for the login when the BFF does not know the session', async () => {
    await expect(resolve('unauthenticated', [])).resolves.toEqual({ step: 'login' });
  });

  it('sends a session without a person to the person step, without reading organizations', async () => {
    const organizations = organizationsFinding([]);

    await expect(
      new ResolveAccessUseCase(personFinding('missing'), organizations).handle()
    ).resolves.toEqual({ step: 'person' });
    expect(organizations.findMine).not.toHaveBeenCalled();
  });

  it('sends a person in no organization to the organization step', async () => {
    await expect(resolve({ firstName: 'Ada' }, [])).resolves.toEqual({
      step: 'organization',
      person: { firstName: 'Ada' },
    });
  });

  it('sends a person with an organization to the done screen, with the first one', async () => {
    await expect(
      resolve({ firstName: 'Ada' }, [organization('los-pumas'), organization('second')])
    ).resolves.toEqual({
      step: 'done',
      person: { firstName: 'Ada' },
      organization: organization('los-pumas'),
    });
  });

  it('asks for the login when the session ends between the two reads', async () => {
    await expect(resolve({ firstName: 'Ada' }, 'unauthenticated')).resolves.toEqual({
      step: 'login',
    });
  });

  it.each([
    [
      'person',
      {
        findMe: async () => {
          throw new Error('GET /v1/people/me answered 500');
        },
      },
      organizationsFinding([]),
    ],
    [
      'organizations',
      personFinding({ firstName: 'Ada' }),
      {
        findMine: async () => {
          throw new Error('GET /v1/people/me/organizations answered 500');
        },
      },
    ],
  ] as const)(
    'lets a failed %s read through, so no step is guessed',
    async (_case, people, orgs) => {
      await expect(new ResolveAccessUseCase(people, orgs).handle()).rejects.toThrow('answered 500');
    }
  );
});
