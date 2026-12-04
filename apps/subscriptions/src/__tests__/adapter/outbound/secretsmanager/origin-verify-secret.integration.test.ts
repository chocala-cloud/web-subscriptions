import { createServer, type IncomingHttpHeaders, type ServerResponse } from 'node:http';
import type { AddressInfo } from 'node:net';
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { OriginVerifySecret } from '@/adapter/outbound/secretsmanager/origin-verify-secret';

// The real SDK against a local Secrets Manager: region and credentials come from the default chain
const NAME = 'avila-labs/development/cdk-platform-infra/waf/origin-verify';

interface Call {
  headers: IncomingHttpHeaders;
  body: unknown;
}

let answer: (response: ServerResponse) => void;
const calls: Call[] = [];

const server = createServer((request, response) => {
  let body = '';
  request.on('data', (chunk) => {
    body += chunk;
  });
  request.on('end', () => {
    calls.push({ headers: request.headers, body: JSON.parse(body) });
    answer(response);
  });
});

const awsJson = (response: ServerResponse, status: number, body: object) =>
  response
    .writeHead(status, { 'content-type': 'application/x-amz-json-1.1' })
    .end(JSON.stringify(body));

beforeAll(async () => {
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
});

afterAll(async () => {
  server.closeAllConnections();
  await new Promise((resolve) => server.close(resolve));
});

beforeEach(() => {
  calls.length = 0;
  const { port } = server.address() as AddressInfo;
  vi.stubEnv('AWS_ENDPOINT_URL_SECRETS_MANAGER', `http://127.0.0.1:${port}`);
  vi.stubEnv('AWS_REGION', 'eu-west-1');
  vi.stubEnv('AWS_ACCESS_KEY_ID', 'AKIDCOMPUTEROLE');
  vi.stubEnv('AWS_SECRET_ACCESS_KEY', 'compute-role-secret');
  vi.stubEnv('AWS_SESSION_TOKEN', 'compute-role-session');
  vi.stubEnv('AWS_PROFILE', undefined);
  vi.spyOn(console, 'warn').mockImplementation(() => undefined);
});

afterEach(() => {
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
});

describe('OriginVerifySecret against Secrets Manager', () => {
  it('reads the secret by name, signed for the region and credentials of the default chain', async () => {
    answer = (response) =>
      awsJson(response, 200, { Name: NAME, SecretString: 'origin-value', VersionId: 'v1' });

    await expect(new OriginVerifySecret(NAME).read()).resolves.toEqual({
      kind: 'known',
      value: 'origin-value',
    });
    expect(calls).toHaveLength(1);
    expect(calls[0]?.headers['x-amz-target']).toBe('secretsmanager.GetSecretValue');
    expect(calls[0]?.headers.authorization).toMatch(
      /Credential=AKIDCOMPUTEROLE\/\d{8}\/eu-west-1\/secretsmanager\/aws4_request/
    );
    expect(calls[0]?.headers['x-amz-security-token']).toBe('compute-role-session');
    expect(calls[0]?.body).toEqual({ SecretId: NAME });
  });

  it('answers unreadable when the compute role may not read the secret', async () => {
    answer = (response) =>
      awsJson(response, 400, {
        __type: 'AccessDeniedException',
        message: 'not authorized to perform: secretsmanager:GetSecretValue',
      });

    await expect(new OriginVerifySecret(NAME).read()).resolves.toEqual({ kind: 'unreadable' });
    expect(console.warn).toHaveBeenCalledWith(
      expect.stringContaining(NAME),
      expect.objectContaining({ name: 'AccessDeniedException' })
    );
  });

  it('gives up after two seconds on a Secrets Manager that does not answer', async () => {
    answer = () => undefined;
    const started = performance.now();

    await expect(new OriginVerifySecret(NAME).read()).resolves.toEqual({ kind: 'unreadable' });

    const elapsed = performance.now() - started;
    expect(elapsed).toBeGreaterThanOrEqual(1_900);
    expect(elapsed).toBeLessThan(3_000);
  });
});
