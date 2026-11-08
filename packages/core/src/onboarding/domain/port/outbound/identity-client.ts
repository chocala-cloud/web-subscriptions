import type { IdentityProfile } from '../../model/identity-profile';

export interface IdentityClient {
  findMe(): Promise<IdentityProfile>;
}
