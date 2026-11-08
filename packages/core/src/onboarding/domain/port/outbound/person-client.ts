import type { PersonDetails } from '../../model/person-details';

export type CreatePersonResult = 'created' | 'exists' | 'rejected' | 'unauthenticated' | 'failed';

export interface PersonClient {
  create(details: PersonDetails): Promise<CreatePersonResult>;
}
