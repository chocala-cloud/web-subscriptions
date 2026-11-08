import type { Session } from './session';

export const PERSON_LINK_BACKOFF_MS: readonly number[] = [250, 500, 1000, 2000, 4000];

export type RefreshAttempt =
  | { status: 'refreshed'; session: Session }
  | { status: 'unauthenticated' }
  | { status: 'failed' };

export type PersonLinkOutcome =
  | { status: 'linked'; session: Session }
  | { status: 'unauthenticated' }
  | { status: 'pending' };

export interface PersonLinkOptions {
  refresh: () => Promise<RefreshAttempt>;
  wait: (ms: number) => Promise<void>;
  backoffMs?: readonly number[];
}

export async function refreshUntilPersonLinked({
  refresh,
  wait,
  backoffMs = PERSON_LINK_BACKOFF_MS,
}: PersonLinkOptions): Promise<PersonLinkOutcome> {
  for (let attempt = 0; attempt <= backoffMs.length; attempt++) {
    // One at a time: the BFF rotates the session on every refresh, two in flight log the user out
    const result = await refresh();
    if (result.status === 'unauthenticated') {
      return result;
    }
    if (result.status === 'refreshed' && result.session.personId !== null) {
      return { status: 'linked', session: result.session };
    }
    const delay = backoffMs[attempt];
    if (delay !== undefined) {
      await wait(delay);
    }
  }
  return { status: 'pending' };
}

export function createPersonLinkRefresher(
  options: PersonLinkOptions
): () => Promise<PersonLinkOutcome> {
  let running: Promise<PersonLinkOutcome> | null = null;
  return () => {
    running ??= refreshUntilPersonLinked(options).finally(() => {
      running = null;
    });
    return running;
  };
}
