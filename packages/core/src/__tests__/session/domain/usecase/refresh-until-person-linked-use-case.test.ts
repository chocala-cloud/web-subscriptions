import { describe, expect, it, vi } from 'vitest';
import type { RefreshResult } from '../../../../session/domain/port/outbound/session-refresh-client';
import {
  PERSON_LINK_BACKOFF_MS,
  RefreshUntilPersonLinkedUseCase,
} from '../../../../session/domain/usecase/refresh-until-person-linked-use-case';

const linkedSession = { identityId: 'i-1', personId: 'p-1', expiresAt: '2026-12-01T00:00:00.000Z' };
const LINKED: RefreshResult = { status: 'refreshed', session: linkedSession };
const UNLINKED: RefreshResult = {
  status: 'refreshed',
  session: { ...linkedSession, personId: null },
};

const refreshAnswering = (...results: RefreshResult[]) => {
  const queue = [...results];
  return { refresh: vi.fn(async () => queue.shift() ?? UNLINKED) };
};

const noWait = () => vi.fn(async (_ms: number) => undefined);

describe('RefreshUntilPersonLinkedUseCase', () => {
  it('stops at the first refresh that brings the person', async () => {
    const client = refreshAnswering(LINKED);
    const wait = noWait();

    await expect(new RefreshUntilPersonLinkedUseCase(client, wait).handle()).resolves.toEqual({
      status: 'linked',
      session: linkedSession,
    });
    expect(client.refresh).toHaveBeenCalledTimes(1);
    expect(wait).not.toHaveBeenCalled();
  });

  it('backs off between attempts while the person is not linked yet', async () => {
    const wait = noWait();

    const outcome = await new RefreshUntilPersonLinkedUseCase(
      refreshAnswering(UNLINKED, UNLINKED, LINKED),
      wait
    ).handle();

    expect(outcome.status).toBe('linked');
    expect(wait.mock.calls).toEqual([[250], [500]]);
  });

  it('gives up as pending after the last delay', async () => {
    const client = refreshAnswering();
    const wait = noWait();

    await expect(new RefreshUntilPersonLinkedUseCase(client, wait).handle()).resolves.toEqual({
      status: 'pending',
    });
    expect(client.refresh).toHaveBeenCalledTimes(PERSON_LINK_BACKOFF_MS.length + 1);
    expect(wait.mock.calls.map(([ms]) => ms)).toEqual(PERSON_LINK_BACKOFF_MS);
  });

  it('retries after a failed attempt', async () => {
    const outcome = await new RefreshUntilPersonLinkedUseCase(
      refreshAnswering({ status: 'failed' }, LINKED),
      noWait()
    ).handle();

    expect(outcome.status).toBe('linked');
  });

  it('stops without waiting when the session is gone', async () => {
    const client = refreshAnswering(UNLINKED, { status: 'unauthenticated' });
    const wait = noWait();

    await expect(new RefreshUntilPersonLinkedUseCase(client, wait).handle()).resolves.toEqual({
      status: 'unauthenticated',
    });
    expect(client.refresh).toHaveBeenCalledTimes(2);
    expect(wait).toHaveBeenCalledTimes(1);
  });

  it('accepts a custom backoff', async () => {
    const client = refreshAnswering();
    const wait = noWait();

    await new RefreshUntilPersonLinkedUseCase(client, wait, [10]).handle();

    expect(client.refresh).toHaveBeenCalledTimes(2);
    expect(wait.mock.calls).toEqual([[10]]);
  });

  it('shares one run between callers that overlap', async () => {
    const client = refreshAnswering(UNLINKED, LINKED);
    const useCase = new RefreshUntilPersonLinkedUseCase(client, noWait());

    const first = useCase.handle();
    const second = useCase.handle();

    expect(second).toBe(first);
    await first;
    expect(client.refresh).toHaveBeenCalledTimes(2);
  });

  it('starts a new run once the previous one finished', async () => {
    const client = refreshAnswering(LINKED, LINKED);
    const useCase = new RefreshUntilPersonLinkedUseCase(client, noWait());

    await useCase.handle();
    await useCase.handle();

    expect(client.refresh).toHaveBeenCalledTimes(2);
  });
});
