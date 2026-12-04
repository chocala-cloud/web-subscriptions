import { createNextConfig } from '@repo/config/next';
import type { NextConfig } from 'next';
import { PHASE_DEVELOPMENT_SERVER } from 'next/constants';
import { z } from 'zod';

const PAGE_EXTENSIONS = ['tsx', 'ts', 'jsx', 'js'];

export default function nextConfig(phase: string): NextConfig {
  const mock = z.stringbool().default(false).parse(process.env.NEXT_PUBLIC_MOCK_MODE);
  const webApiUrl = process.env.WEB_API_URL;
  const distDir = process.env.NEXT_DIST_DIR;
  const proxyApi = phase === PHASE_DEVELOPMENT_SERVER && !mock && webApiUrl !== undefined;

  return {
    ...createNextConfig(),
    // next dev also prints the SSR's calls to WEB_API_URL; the production server ignores it
    logging: { fetches: { fullUrl: true } },
    // Private app: no page is indexed, whatever it answers. Not a robots.txt Disallow, which would hide the header
    headers: async () => [
      { source: '/:path*', headers: [{ key: 'X-Robots-Tag', value: 'noindex, nofollow' }] },
    ],
    // page.mock.tsx routes exist only in a mock build: never in Amplify, where the flag is off
    pageExtensions: mock ? ['mock.tsx', ...PAGE_EXTENSIONS] : PAGE_EXTENSIONS,
    // The E2E builds a mock app next to the real one
    ...(distDir ? { distDir } : {}),
    // Locally, what Amplify's /api rewrite does in DEV
    ...(proxyApi
      ? { rewrites: async () => [{ source: '/api/:path*', destination: `${webApiUrl}/:path*` }] }
      : {}),
  };
}
