# @repo/config

Shared configuration for the monorepo.

## Contents

- `tsconfig.base.json` - Base TypeScript configuration (strict mode)
- `tsconfig.nextjs.json` - Next.js app TypeScript configuration
- `next.config.base.ts` - `createNextConfig()` factory shared by every Next.js app

## Usage

Next.js app `tsconfig.json`:

```json
{
  "extends": "../../packages/config/tsconfig.nextjs.json",
  "compilerOptions": {
    "paths": { "@/*": ["./src/*"] }
  }
}
```

Next.js app `next.config.ts`:

```ts
import { createNextConfig } from '@repo/config/next';

export default createNextConfig();
```
