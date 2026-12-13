import type { MyOrganizationsClient } from '../../../organizations/domain/port/outbound/my-organizations-client';
import type {
  ResolveAccessOutputValue,
  ResolveAccessPort,
} from '../port/inbound/resolve-access-port';
import type { PersonLookupClient } from '../port/outbound/person-lookup-client';

export class ResolveAccessUseCase implements ResolveAccessPort {
  constructor(
    private readonly personLookupClient: PersonLookupClient,
    private readonly myOrganizationsClient: MyOrganizationsClient
  ) {}

  // ADR-013: the next step is derived from the data, never stored
  async handle(): Promise<ResolveAccessOutputValue> {
    const person = await this.personLookupClient.findMe();
    if (person === 'unauthenticated') {
      return { step: 'login' };
    }
    if (person === 'missing') {
      return { step: 'person' };
    }
    const organizations = await this.myOrganizationsClient.findMine();
    if (organizations === 'unauthenticated') {
      return { step: 'login' };
    }
    // Several only once invitations exist: until a selector does, the first one
    const [organization] = organizations;
    return organization === undefined
      ? { step: 'organization', person }
      : { step: 'done', person, organization };
  }
}
