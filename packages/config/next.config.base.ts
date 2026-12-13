import path from 'node:path';
import type { NextConfig } from 'next';

type RemotePattern = {
  protocol: 'http' | 'https';
  hostname: string;
  port?: string;
  pathname?: string;
};

export interface SharedNextConfigOptions {
  cdnBaseUrl?: string;
  transpilePackages?: string[];
  additionalRemotePatterns?: RemotePattern[];
}

export function createRemotePatternFromCdnUrl(cdnUrl: string): RemotePattern | null {
  try {
    const url = new URL(cdnUrl);
    const pattern: RemotePattern = {
      protocol: url.protocol.replace(':', '') as RemotePattern['protocol'],
      hostname: url.hostname,
    };
    if (url.port) pattern.port = url.port;
    if (url.pathname !== '/') pattern.pathname = `${url.pathname}/**`;
    return pattern;
  } catch (error) {
    console.error('Invalid CDN URL:', cdnUrl, error);
    return null;
  }
}

export function createNextConfig(options: SharedNextConfigOptions = {}): NextConfig {
  const {
    cdnBaseUrl = process.env.NEXT_PUBLIC_CDN_BASE_URL,
    transpilePackages = ['@repo/analytics', '@repo/core', '@repo/ui', '@repo/types', '@repo/utils'],
    additionalRemotePatterns = [],
  } = options;

  const remotePatterns = [...additionalRemotePatterns];

  if (cdnBaseUrl) {
    const pattern = createRemotePatternFromCdnUrl(cdnBaseUrl);
    if (pattern) remotePatterns.push(pattern);
  }

  return {
    reactStrictMode: true,
    poweredByHeader: false,
    // Apps build from apps/<name>; tracing must include the monorepo root
    outputFileTracingRoot: path.resolve(process.cwd(), '../..'),
    eslint: { ignoreDuringBuilds: true },
    transpilePackages,
    experimental: {
      optimizePackageImports: ['@repo/ui', '@chakra-ui/react'],
    },
    images: {
      remotePatterns,
    },
  };
}
