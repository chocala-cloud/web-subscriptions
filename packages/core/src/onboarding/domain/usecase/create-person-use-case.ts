import type { PersonDetails } from '../model/person-details';
import type { CreatePersonOutputValue, CreatePersonPort } from '../port/inbound/create-person-port';
import type { PersonClient } from '../port/outbound/person-client';

export class CreatePersonUseCase implements CreatePersonPort {
  constructor(private readonly personClient: PersonClient) {}

  async handle(details: PersonDetails): Promise<CreatePersonOutputValue> {
    return { status: await this.personClient.create(details) };
  }
}
