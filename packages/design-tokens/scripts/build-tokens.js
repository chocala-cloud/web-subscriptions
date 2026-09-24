#!/usr/bin/env node

import { watch } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import StyleDictionary from 'style-dictionary';
import { getBaseConfig, getDarkModeConfig, getTenantConfig, tenants } from '../config.js';

const __dirname = dirname(fileURLToPath(import.meta.url));
const rootDir = resolve(__dirname, '..');

console.log('Building design tokens...\n');

async function buildTokens() {
  try {
    console.log('Building base theme tokens...');
    const baseSD = new StyleDictionary(getBaseConfig());
    await baseSD.buildAllPlatforms();
    console.log('Base theme tokens built successfully\n');

    console.log('Building dark mode tokens...');
    const darkSD = new StyleDictionary(getDarkModeConfig());
    await darkSD.buildAllPlatforms();
    console.log('Dark mode tokens built successfully\n');

    for (const tenant of tenants) {
      console.log(`Building theme for tenant: ${tenant}...`);
      const tenantSD = new StyleDictionary(getTenantConfig(tenant));
      await tenantSD.buildAllPlatforms();
      console.log(`Tenant ${tenant} tokens built successfully\n`);
    }

    console.log('All tokens built successfully!');
  } catch (error) {
    console.error('Error building tokens:', error);
    process.exit(1);
  }
}

const watchMode = process.argv.includes('--watch');

if (watchMode) {
  console.log('Watch mode enabled. Watching for changes...\n');

  await buildTokens();

  const tokensDir = resolve(rootDir, 'tokens');

  watch(tokensDir, { recursive: true }, async (_eventType, filename) => {
    if (filename?.endsWith('.json')) {
      console.log(`\nDetected change in ${filename}. Rebuilding...`);
      await buildTokens();
    }
  });

  console.log('\nWatching for changes. Press Ctrl+C to stop.');
} else {
  await buildTokens();
}
