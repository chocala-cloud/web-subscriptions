import type { SlugCheckResult, SlugClient } from '@repo/core/organizations';
import { slugCheckBodySchema } from './bodies';

const STATUSES = {
  AVAILABLE: 'available',
  RESERVED: 'reserved',
  RETIRED: 'retired',
} as const;

// Browser side, through the proxy: it runs as the person types
export class BffSlugClient implements SlugClient {
  async check(slug: string): Promise<SlugCheckResult> {
    try {
      const response = await fetch(`/api/v1/organizations/slugs/${encodeURIComponent(slug)}`, {
        cache: 'no-store',
      });
      if (response.status === 400) {
        return { status: 'invalid' };
      }
      const body = response.ok
        ? slugCheckBodySchema.safeParse(await response.json().catch(() => null))
        : undefined;
      if (!body?.success) {
        return { status: 'unknown' };
      }
      const { status, suggestions } = body.data;
      return status === 'TAKEN' ? { status: 'taken', suggestions } : { status: STATUSES[status] };
    } catch {
      return { status: 'unknown' };
    }
  }
}
