import type { RefreshUntilPersonLinkedPort } from '../../../session';
import type { PersonDetails } from '../model/person-details';
import type { CreatePersonOutputValue, CreatePersonPort } from '../port/inbound/create-person-port';
import type { PersonClient } from '../port/outbound/person-client';

export class CreatePersonUseCase implements CreatePersonPort {
  constructor(
    private readonly personClient: PersonClient,
    private readonly refreshUntilPersonLinked: RefreshUntilPersonLinkedPort
  ) {}

  async handle(details: PersonDetails): Promise<CreatePersonOutputValue> {
    const result = await this.personClient.create(details);
    if (result !== 'created' && result !== 'exists') {
      return { status: result };
    }
    // The core links person and identity asynchronously: the session sees it after a refresh
    const linked = await this.refreshUntilPersonLinked.handle();
    return { status: linked.status };
  }
}
