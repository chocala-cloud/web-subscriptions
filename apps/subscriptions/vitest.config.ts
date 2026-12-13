import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    globals: true,
    environment: 'node',
    include: ['src/**/*.test.ts'],
    coverage: {
      provider: 'v8',
      reporter: ['text', 'json', 'html', 'lcov', 'cobertura'],
      // Pages, components and composition run only inside Next: the E2E cover them
      include: [
        'src/adapter/outbound/**/*.ts',
        'src/adapter/inbound/*.ts',
        'src/adapter/inbound/ui/*.ts',
        'src/adapter/inbound/next/*.ts',
        'src/adapter/inbound/mock/*.ts',
        'src/i18n/**/*.ts',
      ],
      exclude: ['**/__tests__/**'],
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
      // The marker package throws outside a React Server Components build
      'server-only': new URL('./node_modules/server-only/empty.js', import.meta.url).pathname,
    },
  },
});
