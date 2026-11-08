import type { Session, SessionClient } from '@repo/core/session';

export const MOCK_SESSION: Session = {
  identityId: 'mock-identity',
  personId: 'mock-person',
  expiresAt: '2099-01-01T00:00:00.000Z',
};

// NEXT_PUBLIC_MOCK_MODE: the app runs without the BFF, always signed in and with a person
export class MockSessionClient implements SessionClient {
  async find(): Promise<Session> {
    return MOCK_SESSION;
  }
}
