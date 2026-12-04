import 'server-only';
import { GetSecretValueCommand, SecretsManagerClient } from '@aws-sdk/client-secrets-manager';

const CACHE_MS = 300_000;
const TIMEOUT_MS = 2_000;

export type OriginVerify =
  | { kind: 'absent' }
  | { kind: 'known'; value: string }
  | { kind: 'unreadable' };

export class OriginVerifySecret {
  private client: SecretsManagerClient | undefined;
  private cached: { value: string; expiresAt: number } | undefined;
  private loading: Promise<OriginVerify> | undefined;

  constructor(private readonly secretName: string | undefined) {}

  async read(): Promise<OriginVerify> {
    if (this.secretName === undefined) {
      return { kind: 'absent' };
    }
    if (this.cached !== undefined && Date.now() < this.cached.expiresAt) {
      return { kind: 'known', value: this.cached.value };
    }
    this.loading ??= this.load(this.secretName).finally(() => {
      this.loading = undefined;
    });
    return this.loading;
  }

  private async load(secretName: string): Promise<OriginVerify> {
    try {
      this.client ??= new SecretsManagerClient({});
      const { SecretString } = await this.client.send(
        new GetSecretValueCommand({ SecretId: secretName }),
        { abortSignal: AbortSignal.timeout(TIMEOUT_MS) }
      );
      if (SecretString === undefined) {
        throw new Error('the secret holds no string');
      }
      this.cached = { value: SecretString, expiresAt: Date.now() + CACHE_MS };
      return { kind: 'known', value: SecretString };
    } catch (error) {
      // Fail open: the BFF decides what a call without the header gets (ignored, logged or 401)
      console.warn(
        `origin-verify secret ${secretName} unreadable, calling the BFF without it`,
        error
      );
      return { kind: 'unreadable' };
    }
  }
}
