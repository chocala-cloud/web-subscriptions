import type {
  PrefillPersonOutputValue,
  PrefillPersonPort,
} from '../port/inbound/prefill-person-port';
import type { IdentityClient } from '../port/outbound/identity-client';

export class PrefillPersonUseCase implements PrefillPersonPort {
  constructor(private readonly identityClient: IdentityClient) {}

  // A prefill never blocks the onboarding: without it the user types the email
  async handle(): Promise<PrefillPersonOutputValue> {
    try {
      const identity = await this.identityClient.findMe();
      return { email: identity.email };
    } catch {
      return { email: '' };
    }
  }
}
