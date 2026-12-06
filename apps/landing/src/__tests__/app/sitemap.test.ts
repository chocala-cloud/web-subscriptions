import { describe, expect, it, vi } from 'vitest';
import sitemap from '@/app/sitemap';

vi.mock('@/lib/env', async () => ({ env: (await import('../env')).testEnv }));

describe('sitemap.xml', () => {
  it('lists every page in both languages, with absolute URLs and no lastmod', () => {
    expect(sitemap()).toEqual([
      { url: 'https://chocala.cloud/' },
      { url: 'https://chocala.cloud/en' },
      { url: 'https://chocala.cloud/privacy' },
      { url: 'https://chocala.cloud/en/privacy' },
    ]);
  });
});
