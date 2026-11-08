# @repo/utils

Shared, framework-agnostic utilities.

| Module | Exports | Purpose |
|---|---|---|
| `env/` | `createEnv` | Validate `process.env` with a Zod schema; throws `ConfigurationError` listing every issue |
| `errors/` | `AppError`, `ConfigurationError`, `BackendServiceError`, `ErrorMapper` | Typed error hierarchy + safe user-facing messages |
| `cookies/` | `buildCookieName` | `avl-` prefix and `__Host-` on HTTPS |
| `auth/` | `needsLogin`, `buildLoginPath`, `buildAuthUrls` | The middleware's cookie check and the BFF login URLs (`returnTo`, `screen=signup`) |

## Usage

```ts
import { createEnv } from '@repo/utils';
import { z } from 'zod';

export const env = createEnv({
  schema: z.object({ APP_URL: z.url() }),
  runtimeEnv: { APP_URL: process.env.APP_URL },
});
```

```ts
import { ErrorMapper } from '@repo/utils';

const mapper = new ErrorMapper({ messages: { PLAN_NOT_FOUND: 'Plan not found.' } });
mapper.mapToUserMessage(error);
```
