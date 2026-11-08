import type { LinkPersonOutputValue, LinkPersonPort } from '../port/inbound/link-person-port';
import type { SessionRefreshClient } from '../port/outbound/session-refresh-client';

export const PERSON_LINK_BACKOFF_MS: readonly number[] = [250, 500, 1000, 2000, 4000];

export type Wait = (ms: number) => Promise<void>;

export class LinkPersonUseCase implements LinkPersonPort {
  private running: Promise<LinkPersonOutputValue> | null = null;

  constructor(
    private readonly sessionRefreshClient: SessionRefreshClient,
    private readonly wait: Wait,
    private readonly backoffMs: readonly number[] = PERSON_LINK_BACKOFF_MS
  ) {}

  // Overlapping calls share one run: the BFF rotates the session on every refresh
  handle(): Promise<LinkPersonOutputValue> {
    this.running ??= this.refreshUntilLinked().finally(() => {
      this.running = null;
    });
    return this.running;
  }

  private async refreshUntilLinked(): Promise<LinkPersonOutputValue> {
    for (let attempt = 0; attempt <= this.backoffMs.length; attempt++) {
      const result = await this.sessionRefreshClient.refresh();
      if (result.status === 'unauthenticated') {
        return result;
      }
      if (result.status === 'refreshed' && result.session.personId !== null) {
        return { status: 'linked', session: result.session };
      }
      const delay = this.backoffMs[attempt];
      if (delay !== undefined) {
        await this.wait(delay);
      }
    }
    return { status: 'pending' };
  }
}
