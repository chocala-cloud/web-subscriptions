import type { PersonDetails } from '@repo/core/onboarding';
import type { Organization } from '@repo/core/organizations';
import { beforeEach, describe, expect, it } from 'vitest';
import { getMockStore, MockStore, type MockUser } from '@/adapter/outbound/mock/store/mock-store';
import { resetMockWorld } from '../fakes';

const user: MockUser = {
  identityId: 'i-1',
  personId: 'p-1',
  email: 'ada@example.com',
  person: null,
  organizations: [],
};
const person: PersonDetails = {
  firstName: 'Ada',
  email: 'ada@example.com',
  nationality: 'GB',
  locale: 'es',
};

const organization: Organization = {
  orgId: 'org-1',
  slug: 'los-pumas',
  name: 'Los Pumas',
  category: 'SPORTS',
  kind: 'SPORTS_TEAM',
  kindDetails: {},
  timeZone: 'Europe/Madrid',
};

const sessionIds = (...ids: string[]) => {
  const queue = [...ids];
  return () => queue.shift() ?? 'exhausted';
};

beforeEach(resetMockWorld);

describe('MockStore', () => {
  it('opens one session per sign-in and finds its user', () => {
    const store = new MockStore(sessionIds('s-1', 's-2'));

    expect(store.open(user)).toBe('s-1');
    expect(store.open(user)).toBe('s-2');
    expect(store.find('s-1')).toEqual(user);
  });

  it('knows no session it did not open', () => {
    expect(new MockStore().find('unknown')).toBeNull();
  });

  it('saves the person in its own session only', () => {
    const store = new MockStore(sessionIds('s-1', 's-2'));
    store.open(user);
    store.open(user);

    expect(store.savePerson('s-1', person)).toBe(true);
    expect(store.find('s-1')?.person).toEqual(person);
    expect(store.find('s-2')?.person).toBeNull();
  });

  it('saves no person without a session', () => {
    expect(new MockStore().savePerson('unknown', person)).toBe(false);
  });

  it('adds the organization to its own session only', () => {
    const store = new MockStore(sessionIds('s-1', 's-2'));
    store.open(user);
    store.open(user);

    expect(store.saveOrganization('s-1', organization)).toBe(true);
    expect(store.find('s-1')?.organizations).toEqual([organization]);
    expect(store.find('s-2')?.organizations).toEqual([]);
  });

  it('saves no organization without a session', () => {
    expect(new MockStore().saveOrganization('unknown', organization)).toBe(false);
  });

  it('forgets a closed session', () => {
    const store = new MockStore(sessionIds('s-1'));
    store.open(user);

    store.close('s-1');

    expect(store.find('s-1')).toBeNull();
  });

  it('draws a new random session id each time by default', () => {
    const store = new MockStore();

    expect(store.open(user)).not.toBe(store.open(user));
  });
});

describe('getMockStore', () => {
  it('keeps one store for the whole process', () => {
    expect(getMockStore()).toBe(getMockStore());
  });
});
