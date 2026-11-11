import type {
  ResolveAccessOutputValue,
  ResolveAccessPort,
} from '../port/inbound/resolve-access-port';
import type { SessionClient } from '../port/outbound/session-client';

export class ResolveAccessUseCase implements ResolveAccessPort {
  constructor(private readonly sessionClient: SessionClient) {}

  // ADR-013: the next step is derived from the session, never stored
  async handle(): Promise<ResolveAccessOutputValue> {
    const session = await this.sessionClient.find();
    if (session === null) {
      return { step: 'login' };
    }
    if (session.personId === null) {
      return { step: 'person', session };
    }
    // No organization API yet: every person still has an organization to create
    return { step: 'organization', session };
  }
}
