import { createNextConfig } from '@repo/config/next';
import type { NextConfig } from 'next';

// The E2E builds a second landing with a Clarity project next to the real one
const distDir = process.env.NEXT_DIST_DIR;

const nextConfig: NextConfig = {
  ...createNextConfig(),
  ...(distDir ? { distDir } : {}),
};

export default nextConfig;
