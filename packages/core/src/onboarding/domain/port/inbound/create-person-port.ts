import type { PersonDetails } from '../../model/person-details';

export type CreatePersonOutputValue = {
  status: 'created' | 'unauthenticated' | 'rejected' | 'failed';
};

export interface CreatePersonPort {
  handle(details: PersonDetails): Promise<CreatePersonOutputValue>;
}
