import type { CreatePersonResult, PersonClient, PersonDetails } from '@repo/core/onboarding';

export class BffPersonClient implements PersonClient {
  async create(details: PersonDetails): Promise<CreatePersonResult> {
    try {
      const response = await fetch('/api/v1/people', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(toBody(details)),
        cache: 'no-store',
      });
      switch (response.status) {
        case 201:
          return 'created';
        case 400:
          return 'rejected';
        case 401:
          return 'unauthenticated';
        default:
          return 'failed';
      }
    } catch {
      return 'failed';
    }
  }
}

// CreatePerson takes a list of phones; the onboarding asks for the mobile only
function toBody({ phone, ...details }: PersonDetails) {
  return phone === undefined ? details : { ...details, phones: [{ ...phone, type: 'MOBILE' }] };
}
