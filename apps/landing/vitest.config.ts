import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    globals: true,
    environment: 'node',
    include: ['src/**/*.test.ts'],
    coverage: {
      provider: 'v8',
      reporter: ['text', 'json', 'html', 'lcov', 'cobertura'],
      // Pages and components run only inside Next: the E2E cover them
      include: [
        'src/i18n/**/*.ts',
        'src/lib/**/*.ts',
        'src/app/robots.ts',
        'src/app/sitemap.ts',
        'src/app/manifest.ts',
      ],
      // createEnv's validation is tested in @repo/utils; the tests swap env for a plain object
      exclude: ['**/__tests__/**', 'src/lib/env.ts'],
      thresholds: {
        lines: 80,
        branches: 80,
        functions: 80,
        statements: 80,
      },
    },
  },
  resolve: {
    alias: {
      '@': new URL('./src', import.meta.url).pathname,
    },
  },
});
