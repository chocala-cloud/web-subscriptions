export type PersonLookupResult = 'found' | 'missing' | 'unauthenticated';

export interface PersonLookupClient {
  findMe(): Promise<PersonLookupResult>;
}
