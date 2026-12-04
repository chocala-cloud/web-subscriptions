import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { OriginVerifySecret } from '@/adapter/outbound/secretsmanager/origin-verify-secret';

// Classes, not vi.fn(() => ...): the adapter builds both with `new`
const { sendCommand } = vi.hoisted(() => ({
  sendCommand: vi.fn<(command: unknown, options?: unknown) => Promise<{ SecretString?: string }>>(),
}));

vi.mock('@aws-sdk/client-secrets-manager', () => ({
  SecretsManagerClient: class {
    send = sendCommand;
  },
  GetSecretValueCommand: class {
    constructor(readonly input: unknown) {}
  },
}));

const NAME = 'avila-labs/development/cdk-platform-infra/waf/origin-verify';
const FIVE_MINUTES = 300_000;

beforeEach(() => {
  sendCommand.mockReset();
  vi.useFakeTimers();
  vi.spyOn(console, 'warn').mockImplementation(() => undefined);
});

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
});

describe('OriginVerifySecret', () => {
  it('reads nothing without a secret name (local, mock mode, the E2E)', async () => {
    await expect(new OriginVerifySecret(undefined).read()).resolves.toEqual({ kind: 'absent' });
    expect(sendCommand).not.toHaveBeenCalled();
  });

  it('reads the replica by name, with a timeout', async () => {
    sendCommand.mockResolvedValue({ SecretString: 'origin-value' });

    await expect(new OriginVerifySecret(NAME).read()).resolves.toEqual({
      kind: 'known',
      value: 'origin-value',
    });
    expect(sendCommand).toHaveBeenCalledWith(
      expect.objectContaining({ input: { SecretId: NAME } }),
      { abortSignal: expect.any(AbortSignal) }
    );
  });

  it('serves the value from memory for five minutes, then reads it again', async () => {
    sendCommand
      .mockResolvedValueOnce({ SecretString: 'first' })
      .mockResolvedValueOnce({ SecretString: 'rotated' });
    const secret = new OriginVerifySecret(NAME);

    await secret.read();
    vi.advanceTimersByTime(FIVE_MINUTES - 1);
    await expect(secret.read()).resolves.toEqual({ kind: 'known', value: 'first' });
    vi.advanceTimersByTime(1);
    await expect(secret.read()).resolves.toEqual({ kind: 'known', value: 'rotated' });
    expect(sendCommand).toHaveBeenCalledTimes(2);
  });

  it('shares one read between concurrent requests', async () => {
    sendCommand.mockResolvedValue({ SecretString: 'origin-value' });
    const secret = new OriginVerifySecret(NAME);

    const values = await Promise.all([secret.read(), secret.read(), secret.read()]);

    expect(values).toEqual(Array(3).fill({ kind: 'known', value: 'origin-value' }));
    expect(sendCommand).toHaveBeenCalledTimes(1);
  });

  it('answers unreadable and warns when the read fails, then retries on the next request', async () => {
    sendCommand
      .mockRejectedValueOnce(new Error('AccessDeniedException'))
      .mockResolvedValueOnce({ SecretString: 'origin-value' });
    const secret = new OriginVerifySecret(NAME);

    await expect(secret.read()).resolves.toEqual({ kind: 'unreadable' });
    expect(console.warn).toHaveBeenCalledWith(expect.stringContaining(NAME), expect.any(Error));
    await expect(secret.read()).resolves.toEqual({ kind: 'known', value: 'origin-value' });
  });

  it('never logs the value it reads', async () => {
    sendCommand.mockResolvedValue({ SecretString: 'origin-value' });

    await new OriginVerifySecret(NAME).read();

    expect(console.warn).not.toHaveBeenCalled();
  });

  it('answers unreadable and caches nothing when the secret holds no string', async () => {
    sendCommand.mockResolvedValue({});
    const secret = new OriginVerifySecret(NAME);

    await expect(secret.read()).resolves.toEqual({ kind: 'unreadable' });
    await secret.read();
    expect(sendCommand).toHaveBeenCalledTimes(2);
  });
});
