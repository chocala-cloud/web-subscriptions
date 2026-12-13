import { isValidSlug } from '../model/slug';
import type { CheckSlugOutputValue, CheckSlugPort } from '../port/inbound/check-slug-port';
import type { SlugClient } from '../port/outbound/slug-client';

export class CheckSlugUseCase implements CheckSlugPort {
  constructor(private readonly slugClient: SlugClient) {}

  // A slug that breaks the rules never reaches the API, which only the stage rate-limits
  async handle(slug: string): Promise<CheckSlugOutputValue> {
    if (!isValidSlug(slug)) {
      return { status: 'invalid' };
    }
    return this.slugClient.check(slug);
  }
}
