import { CreatePersonUseCase, type PersonClient } from '@repo/core/onboarding';
import { BffPersonClient } from '@/adapter/outbound/bff/bff-person-client';
import { MockPersonClient } from '@/adapter/outbound/mock/onboarding/mock-person-client';
import { publicEnv } from '@/config/public-env';

// Both factories return it: a port added here without its mock fails the type check
interface BrowserClients {
  person: PersonClient;
}

const bffBrowserClients = (): BrowserClients => ({ person: new BffPersonClient() });

const mockBrowserClients = (): BrowserClients => ({ person: new MockPersonClient() });

const clients = publicEnv.NEXT_PUBLIC_MOCK_MODE ? mockBrowserClients() : bffBrowserClients();

export const createPerson = new CreatePersonUseCase(clients.person);
