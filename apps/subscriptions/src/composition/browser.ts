import { CreatePersonUseCase, type PersonClient } from '@repo/core/onboarding';
import {
  CheckSlugUseCase,
  CreateOrganizationUseCase,
  type OrganizationClient,
  type SlugClient,
} from '@repo/core/organizations';
import { BffOrganizationClient } from '@/adapter/outbound/bff/bff-organization-client';
import { BffPersonClient } from '@/adapter/outbound/bff/bff-person-client';
import { BffSlugClient } from '@/adapter/outbound/bff/bff-slug-client';
import { MockPersonClient } from '@/adapter/outbound/mock/onboarding/mock-person-client';
import { MockOrganizationClient } from '@/adapter/outbound/mock/organizations/mock-organization-client';
import { MockSlugClient } from '@/adapter/outbound/mock/organizations/mock-slug-client';
import { publicEnv } from '@/config/public-env';

// Both factories return it: a port added here without its mock fails the type check
interface BrowserClients {
  person: PersonClient;
  slug: SlugClient;
  organization: OrganizationClient;
}

const bffBrowserClients = (): BrowserClients => ({
  person: new BffPersonClient(),
  slug: new BffSlugClient(),
  organization: new BffOrganizationClient(),
});

const mockBrowserClients = (): BrowserClients => ({
  person: new MockPersonClient(),
  slug: new MockSlugClient(),
  organization: new MockOrganizationClient(),
});

const clients = publicEnv.NEXT_PUBLIC_MOCK_MODE ? mockBrowserClients() : bffBrowserClients();

export const createPerson = new CreatePersonUseCase(clients.person);
export const checkSlug = new CheckSlugUseCase(clients.slug);
export const createOrganization = new CreateOrganizationUseCase(clients.organization);
