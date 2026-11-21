import type { PersonDetails } from '../../model/person-details';

export type CreatePersonResult = 'created' | 'rejected' | 'unauthenticated' | 'failed';

export interface PersonClient {
  create(details: PersonDetails): Promise<CreatePersonResult>;
}
