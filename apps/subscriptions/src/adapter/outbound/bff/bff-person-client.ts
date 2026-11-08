import type { CreatePersonResult, PersonClient, PersonDetails } from '@repo/core/onboarding';

export class BffPersonClient implements PersonClient {
  async create(details: PersonDetails): Promise<CreatePersonResult> {
    try {
      const response = await fetch('/api/v1/people', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(details),
        cache: 'no-store',
      });
      switch (response.status) {
        case 201:
          return 'created';
        case 409:
          return 'exists';
        case 400:
          return 'rejected';
        case 401:
          return 'unauthenticated';
        case 403:
          return (await sessionIsGone()) ? 'unauthenticated' : 'failed';
        default:
          return 'failed';
      }
    } catch {
      return 'failed';
    }
  }
}

// Spec 90: a 403 from the authorizer is a lost session or "no access"; only the session endpoint tells
async function sessionIsGone(): Promise<boolean> {
  const response = await fetch('/api/auth/session', { cache: 'no-store' });
  return response.status === 401;
}
