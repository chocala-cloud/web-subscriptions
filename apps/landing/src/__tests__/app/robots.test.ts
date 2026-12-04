import { beforeEach, describe, expect, it, vi } from 'vitest';
import robots from '@/app/robots';
import { resetTestEnv, testEnv } from '../env';

vi.mock('@/lib/env', async () => ({ env: (await import('../env')).testEnv }));

beforeEach(resetTestEnv);

describe('robots.txt', () => {
  it('lets every crawler in and points to the sitemap where the site is indexable', () => {
    expect(robots()).toEqual({
      rules: { userAgent: '*', allow: '/' },
      sitemap: 'https://chocala.cloud/sitemap.xml',
    });
  });

  it('keeps every crawler out anywhere else', () => {
    testEnv.NEXT_PUBLIC_SEO_INDEXABLE = false;

    expect(robots()).toEqual({ rules: { userAgent: '*', disallow: '/' } });
  });
});
