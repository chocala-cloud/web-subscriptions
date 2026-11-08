import { describe, expect, it, vi } from 'vitest';
import {
  createPersonLinkRefresher,
  PERSON_LINK_BACKOFF_MS,
  type RefreshAttempt,
  refreshUntilPersonLinked,
} from '../../auth/person-link';

const linkedSession = { identityId: 'i-1', personId: 'p-1', expiresAt: '2026-12-01T00:00:00.000Z' };
const LINKED: RefreshAttempt = { status: 'refreshed', session: linkedSession };
const UNLINKED: RefreshAttempt = {
  status: 'refreshed',
  session: { ...linkedSession, personId: null },
};

const answers = (...results: RefreshAttempt[]) => {
  const queue = [...results];
  return vi.fn(async () => queue.shift() ?? UNLINKED);
};

const noWait = () => vi.fn(async (_ms: number) => undefined);

describe('refreshUntilPersonLinked', () => {
  it('stops at the first refresh that brings the person', async () => {
    const refresh = answers(LINKED);
    const wait = noWait();

    await expect(refreshUntilPersonLinked({ refresh, wait })).resolves.toEqual({
      status: 'linked',
      session: linkedSession,
    });
    expect(refresh).toHaveBeenCalledTimes(1);
    expect(wait).not.toHaveBeenCalled();
  });

  it('backs off between attempts while the person is not linked yet', async () => {
    const refresh = answers(UNLINKED, UNLINKED, LINKED);
    const wait = noWait();

    const outcome = await refreshUntilPersonLinked({ refresh, wait });

    expect(outcome.status).toBe('linked');
    expect(wait.mock.calls).toEqual([[250], [500]]);
  });

  it('gives up as pending after the last delay', async () => {
    const refresh = answers();
    const wait = noWait();

    await expect(refreshUntilPersonLinked({ refresh, wait })).resolves.toEqual({
      status: 'pending',
    });
    expect(refresh).toHaveBeenCalledTimes(PERSON_LINK_BACKOFF_MS.length + 1);
    expect(wait.mock.calls.map(([ms]) => ms)).toEqual(PERSON_LINK_BACKOFF_MS);
  });

  it('retries after a failed attempt', async () => {
    const refresh = answers({ status: 'failed' }, LINKED);

    const outcome = await refreshUntilPersonLinked({ refresh, wait: noWait() });

    expect(outcome.status).toBe('linked');
  });

  it('stops without waiting when the session is gone', async () => {
    const refresh = answers(UNLINKED, { status: 'unauthenticated' });
    const wait = noWait();

    await expect(refreshUntilPersonLinked({ refresh, wait })).resolves.toEqual({
      status: 'unauthenticated',
    });
    expect(refresh).toHaveBeenCalledTimes(2);
    expect(wait).toHaveBeenCalledTimes(1);
  });

  it('accepts a custom backoff', async () => {
    const refresh = answers();
    const wait = noWait();

    await refreshUntilPersonLinked({ refresh, wait, backoffMs: [10] });

    expect(refresh).toHaveBeenCalledTimes(2);
    expect(wait.mock.calls).toEqual([[10]]);
  });
});

describe('createPersonLinkRefresher', () => {
  it('shares one run between callers that overlap', async () => {
    const refresh = answers(UNLINKED, LINKED);
    const run = createPersonLinkRefresher({ refresh, wait: noWait() });

    const first = run();
    const second = run();

    expect(second).toBe(first);
    await first;
    expect(refresh).toHaveBeenCalledTimes(2);
  });

  it('starts a new run once the previous one finished', async () => {
    const refresh = answers(LINKED, LINKED);
    const run = createPersonLinkRefresher({ refresh, wait: noWait() });

    await run();
    await run();

    expect(refresh).toHaveBeenCalledTimes(2);
  });
});
