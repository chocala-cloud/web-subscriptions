import type { PersonDetails } from '../../model/person-details';

export type CreatePersonOutputValue = {
  status: 'linked' | 'pending' | 'unauthenticated' | 'rejected' | 'failed';
};

export interface CreatePersonPort {
  handle(details: PersonDetails): Promise<CreatePersonOutputValue>;
}
