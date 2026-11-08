import { vi } from 'vitest';

export const json = (status: number, body: unknown) =>
  new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json' } });

export const empty = (status: number) => new Response(null, { status });

export function stubFetch(...responses: Response[]) {
  const queue = [...responses];
  const fetchMock = vi.fn(async (_url: string, _init?: RequestInit) => {
    const next = queue.shift();
    if (next === undefined) {
      throw new Error('unexpected fetch');
    }
    return next;
  });
  vi.stubGlobal('fetch', fetchMock);
  return fetchMock;
}
