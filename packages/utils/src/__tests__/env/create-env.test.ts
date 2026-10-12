import { describe, expect, it } from 'vitest';
import { z } from 'zod';
import { createEnv } from '../../env/create-env';
import { ConfigurationError } from '../../errors/app-error';

const schema = z.object({
  APP_URL: z.url(),
  PORT: z.coerce.number().default(3000),
});

describe('createEnv', () => {
  it('returns parsed and typed values', () => {
    const env = createEnv({ schema, runtimeEnv: { APP_URL: 'https://avila.dev' } });

    expect(env).toEqual({ APP_URL: 'https://avila.dev', PORT: 3000 });
  });

  it('throws ConfigurationError listing every invalid variable', () => {
    const run = () => createEnv({ schema, runtimeEnv: { APP_URL: 'nope', PORT: 'abc' } });

    expect(run).toThrow(ConfigurationError);
    try {
      run();
    } catch (error) {
      expect((error as ConfigurationError).issues).toHaveLength(2);
      expect((error as ConfigurationError).message).toContain('APP_URL');
    }
  });

  it('returns raw values when validation is skipped', () => {
    const env = createEnv({ schema, runtimeEnv: { APP_URL: 'nope' }, skipValidation: true });

    expect(env.APP_URL).toBe('nope');
  });
});
