import type {
  ResolveAccessOutputValue,
  ResolveAccessPort,
} from '../port/inbound/resolve-access-port';
import type { PersonLookupClient } from '../port/outbound/person-lookup-client';

export class ResolveAccessUseCase implements ResolveAccessPort {
  constructor(private readonly personLookupClient: PersonLookupClient) {}

  // ADR-013: the next step is derived from the data, never stored
  async handle(): Promise<ResolveAccessOutputValue> {
    const person = await this.personLookupClient.findMe();
    if (person === 'unauthenticated') {
      return { step: 'login' };
    }
    if (person === 'missing') {
      return { step: 'person' };
    }
    // No organization API yet: every person still has an organization to create
    return { step: 'organization' };
  }
}
