import type { SlugCheckResult, SlugClient } from '@repo/core/organizations';
import { checkMockSlug } from './mock-organization-actions';

// Browser side: the httpOnly session cookie and the store live on the server, behind the action
export class MockSlugClient implements SlugClient {
  async check(slug: string): Promise<SlugCheckResult> {
    try {
      return await checkMockSlug(slug);
    } catch {
      return { status: 'unknown' };
    }
  }
}
