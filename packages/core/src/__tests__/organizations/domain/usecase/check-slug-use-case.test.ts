import { describe, expect, it, vi } from 'vitest';
import type { SlugCheckResult } from '../../../../organizations/domain/port/outbound/slug-client';
import { CheckSlugUseCase } from '../../../../organizations/domain/usecase/check-slug-use-case';

const clientAnswering = (result: SlugCheckResult) => ({ check: vi.fn(async () => result) });

describe('CheckSlugUseCase', () => {
  it.each([
    { status: 'available' },
    { status: 'taken', suggestions: ['acme-1', 'acme-hq'] },
    { status: 'reserved' },
    { status: 'retired' },
    { status: 'unknown' },
  ] as const satisfies readonly SlugCheckResult[])(
    'asks the API about a valid slug and answers $status',
    async (result) => {
      const client = clientAnswering(result);

      await expect(new CheckSlugUseCase(client).handle('acme')).resolves.toEqual(result);
      expect(client.check).toHaveBeenCalledExactlyOnceWith('acme');
    }
  );

  it.each(['ab', 'Acme', 'acme--team', ''])(
    'answers invalid for %j without a call',
    async (slug) => {
      const client = clientAnswering({ status: 'available' });

      await expect(new CheckSlugUseCase(client).handle(slug)).resolves.toEqual({
        status: 'invalid',
      });
      expect(client.check).not.toHaveBeenCalled();
    }
  );
});
