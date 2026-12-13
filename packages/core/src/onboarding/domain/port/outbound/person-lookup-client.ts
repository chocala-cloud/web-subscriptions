import type { PersonSummary } from '../../model/person-summary';

export type PersonLookupResult = PersonSummary | 'missing' | 'unauthenticated';

export interface PersonLookupClient {
  findMe(): Promise<PersonLookupResult>;
}
