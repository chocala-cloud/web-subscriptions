import 'server-only';
import type { PersonDetails } from '@repo/core/onboarding';
import type { Organization } from '@repo/core/organizations';

// What the fake backend knows about the signed-in user: one slice per module
export interface MockUser {
  identityId: string;
  personId: string;
  email: string;
  person: PersonDetails | null;
  organizations: Organization[];
}

// Each sign-in opens its own user from the seed, so every session starts the same way
export class MockStore {
  private readonly sessions = new Map<string, MockUser>();

  constructor(private readonly newSessionId: () => string = () => crypto.randomUUID()) {}

  open(user: MockUser): string {
    const sessionId = this.newSessionId();
    this.sessions.set(sessionId, user);
    return sessionId;
  }

  find(sessionId: string): MockUser | null {
    return this.sessions.get(sessionId) ?? null;
  }

  savePerson(sessionId: string, person: PersonDetails): boolean {
    return this.update(sessionId, (user) => ({ ...user, person }));
  }

  saveOrganization(sessionId: string, organization: Organization): boolean {
    return this.update(sessionId, (user) => ({
      ...user,
      organizations: [...user.organizations, organization],
    }));
  }

  close(sessionId: string): void {
    this.sessions.delete(sessionId);
  }

  private update(sessionId: string, change: (user: MockUser) => MockUser): boolean {
    const user = this.sessions.get(sessionId);
    if (user === undefined) {
      return false;
    }
    this.sessions.set(sessionId, change(user));
    return true;
  }
}

const holder = globalThis as typeof globalThis & { avlMockStore?: MockStore };

// On globalThis: hot reload re-evaluates this module, and the open sessions must survive it
export function getMockStore(): MockStore {
  holder.avlMockStore ??= new MockStore();
  return holder.avlMockStore;
}
