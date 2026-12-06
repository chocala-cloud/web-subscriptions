import { describe, expect, it } from 'vitest';
import { clientComponents, importsOf, resolveLocal, runtimeClosure, sources } from './source-graph';

// Import rules over the source graph (ArchUnit-style): the secret and the AWS SDK stay on the server
const ADAPTER = 'adapter/outbound/secretsmanager/origin-verify-secret.ts';
const SERVER_COMPOSITION = 'composition/server.ts';

const importsSdk = (file: string) =>
  importsOf(file).some(({ specifier }) => specifier.startsWith('@aws-sdk/'));

describe('architecture: the origin-verify secret stays on the server', () => {
  it('sees the source graph it checks', () => {
    expect(sources).toEqual(expect.arrayContaining([ADAPTER, SERVER_COMPOSITION, 'middleware.ts']));
  });

  it('imports the AWS SDK only from the secretsmanager adapters', () => {
    expect(sources.filter(importsSdk)).toEqual([ADAPTER]);
  });

  it('marks the secretsmanager adapters server-only', () => {
    for (const file of sources.filter((file) =>
      file.startsWith('adapter/outbound/secretsmanager')
    )) {
      expect(importsOf(file)[0]?.specifier, file).toBe('server-only');
    }
  });

  it('wires the secret reader only in the server composition root', () => {
    const runtimeImporters = sources.filter((file) =>
      importsOf(file).some(
        ({ specifier, typeOnly }) => !typeOnly && resolveLocal(file, specifier) === ADAPTER
      )
    );

    expect(runtimeImporters).toEqual([SERVER_COMPOSITION]);
  });

  it('keeps the edge middleware away from the reader and the SDK', () => {
    const reached = [...runtimeClosure('middleware.ts')];

    expect(reached).not.toContain(ADAPTER);
    expect(reached).not.toContain(SERVER_COMPOSITION);
    expect(reached.filter(importsSdk)).toEqual([]);
  });

  it('keeps client components, which ship to the browser, away from the reader and the SDK', () => {
    const components = clientComponents();
    expect(components.length).toBeGreaterThan(0);

    for (const component of components) {
      const reached = [...runtimeClosure(component)];
      expect(reached, component).not.toContain(ADAPTER);
      expect(reached.filter(importsSdk), component).toEqual([]);
    }
  });
});
