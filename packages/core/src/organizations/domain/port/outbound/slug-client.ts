export type SlugCheckResult =
  | { status: 'available' | 'reserved' | 'retired' | 'invalid' | 'unknown' }
  | { status: 'taken'; suggestions: string[] };

export interface SlugClient {
  check(slug: string): Promise<SlugCheckResult>;
}
