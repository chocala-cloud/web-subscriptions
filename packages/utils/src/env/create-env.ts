import type { z } from 'zod';
import { ConfigurationError } from '../errors/app-error';

export interface CreateEnvOptions<TSchema extends z.ZodType> {
  schema: TSchema;
  // NEXT_PUBLIC_* vars must be referenced one by one (process.env.NEXT_PUBLIC_X) so Next inlines them
  runtimeEnv: Record<string, string | undefined>;
  skipValidation?: boolean;
}

export function createEnv<TSchema extends z.ZodType>({
  schema,
  runtimeEnv,
  skipValidation = false,
}: CreateEnvOptions<TSchema>): z.infer<TSchema> {
  if (skipValidation) {
    return runtimeEnv as z.infer<TSchema>;
  }

  const result = schema.safeParse(runtimeEnv);

  if (!result.success) {
    const issues = result.error.issues.map(
      (issue) => `${issue.path.join('.') || '(root)'}: ${issue.message}`
    );
    throw new ConfigurationError(
      `Invalid environment variables:\n  - ${issues.join('\n  - ')}`,
      issues
    );
  }

  return result.data;
}
