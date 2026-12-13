import type { SlugCheckResult } from '../outbound/slug-client';

export type CheckSlugOutputValue = SlugCheckResult;

export interface CheckSlugPort {
  handle(slug: string): Promise<CheckSlugOutputValue>;
}
