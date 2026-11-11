# web-subscriptions

Avila Labs subscriptions platform - frontend monorepo (Turborepo + pnpm + Next.js 15).

## Structure

```
web-subscriptions/
├── apps/
│   ├── landing/         # Public site: service offering, CTA to sign up (port 3000)
│   └── subscriptions/   # Authenticated area: adapters + composition around @repo/core (port 3001)
├── packages/
│   ├── core/            # The hexagon: domain model, ports and use cases per module
│   ├── ui/              # Chakra UI v3 component library + theme
│   ├── design-tokens/   # Tokens Studio JSON -> Style Dictionary -> Chakra tokens
│   ├── utils/           # Env validation, error types, cookie naming, BFF login URLs
│   ├── types/           # Shared domain types
│   └── config/          # Shared tsconfig presets + createNextConfig()
├── infra/               # AWS CDK: Amplify Hosting apps, WAF association (dev/prod accounts)
├── .github/workflows/   # CI, Deploy DEV (infra), Deploy PROD (infra + release)
└── amplify.yml          # AWS Amplify Hosting build spec (monorepo)
```

## Tech stack

| Area | Choice |
|---|---|
| Runtime | Node.js 24 LTS · pnpm 12 · versions managed with mise (`.node-version`, `packageManager`) |
| Monorepo | Turborepo 2 + pnpm workspaces |
| Framework | Next.js 15.5 (App Router; Turbopack in dev) · React 19 — latest major supported by Amplify Hosting |
| Language | TypeScript 6 (strict + `noUncheckedIndexedAccess`) |
| UI | Chakra UI v3 + Emotion · next-themes (dark mode) |
| Design tokens | Style Dictionary 5 + Tokens Studio transforms |
| Validation | Zod 4 |
| Lint/format | Biome 2 (no ESLint/Prettier) |
| Tests | Vitest 5 + Testing Library (80% coverage gate) · Playwright · Storybook 10 |
| Git hooks | Husky + lint-staged |
| Auth | Cognito managed login through a BFF in `cdk-bff-subscriptions` (session cookie `__Host-avl-session`) |
| Hosting | AWS Amplify Hosting (DEV auto on `main`, PROD via GitHub Actions) |
| Infrastructure | AWS CDK v2 (TypeScript) · one stack per AWS account |

## Getting started

Requirements: [mise](https://mise.jdx.dev) (installs Node from `.node-version` and pnpm from
`package.json#packageManager`, the same sources CI and Amplify use). Without mise: Node from
`.node-version` with any version manager, plus `corepack enable`.

```bash
mise trust && mise install
pnpm install
cp apps/landing/.env.example apps/landing/.env.local
cp apps/subscriptions/.env.example apps/subscriptions/.env.local
pnpm dev                   # landing :3000 · subscriptions :3001
```

Never commit `.env*` files (except `.env.example`). Don't run `pnpm build` while `pnpm dev` is
running: both write to each app's `.next/`.

## Commands

| Command | What |
|---|---|
| `pnpm dev` | All apps in dev mode (generates design tokens first) |
| `pnpm --filter @repo/landing dev` | One app |
| `pnpm build` | Build packages + apps |
| `pnpm lint` / `pnpm format:write` | Biome |
| `pnpm type-check` | TypeScript |
| `pnpm test` / `pnpm test:coverage` | Vitest |
| `pnpm test:e2e` | Playwright (both apps; first time: `pnpm exec playwright install chromium`) |
| `pnpm storybook` | UI catalog on :6006 |
| `pnpm synth` | Synthesize CDK stacks (no AWS access) |

## Architecture

### Monorepo

- **pnpm workspaces** (`apps/*`, `packages/*`, `infra`), internal deps as `workspace:*`, scope `@repo/*`.
- **Turborepo** orchestrates and caches tasks; tasks depend on `^build`, which in practice generates
  the design tokens before `ui` and the apps.
- `core`, `ui`, `utils` and `types` are **Just-in-Time packages**: no build step, `exports` point to `src/*.ts`
  and each Next app compiles them via `transpilePackages`. `design-tokens` is the only package with a
  build (generates TypeScript from JSON into `build/`, gitignored).
- `config` holds the `tsconfig` presets and `createNextConfig()`.

```
landing ─┐
         ├─> @repo/ui ──> @repo/design-tokens
subs. ───┤
   │     └─> @repo/utils (env, errors, cookies, login URLs)
   └───────> @repo/core (session, onboarding: model, ports, use cases)
```

### Hexagonal architecture (subscriptions)

Ports and adapters ([Cockburn](https://alistair.cockburn.us/hexagonal-architecture/)), with the layer
names of `cdk-bff-subscriptions` and `cdk-modulith-core`:

| Piece | Where |
|---|---|
| Domain model, inbound ports (`*Port`, `*OutputValue`), outbound ports (`*Client`), use cases | `packages/core/src/<module>/domain/{model,port/{inbound,outbound},usecase}` |
| Inbound adapters | `apps/subscriptions/src/app` (routes), `src/middleware.ts`, `src/adapter/inbound/{next,ui}` (redirects, forms and their validation) |
| Outbound adapters | `src/adapter/outbound/bff` (BFF clients: SSR via `WEB_API_URL`, browser via `/api/*`) and `src/adapter/outbound/mock` (`NEXT_PUBLIC_MOCK_MODE`) |
| Composition roots | `src/composition/server.ts` (per request, React `cache`) and `src/composition/browser.ts` (module scope) |

`@repo/core` has no dependencies and compiles without DOM types, so the domain cannot import Next,
React or `fetch`: the package boundary is what enforces the rule. Wire formats (Zod) and form
validation live in the adapters. A new feature is a module in `packages/core/src/<module>` plus its
adapters and wiring in the app; the code walkthrough is local, in `docs/guia-codigo` (gitignored).

`@repo/types` exists but no app consumes it yet; add it as a dependency when needed.

### Apps

- **landing (3000)**: public site (service offering, plans, CTA), static-first and indexable, always
  in light mode. Sign in / Sign up link to `<subscriptions>/api/auth/login` (`?screen=signup` for
  sign-up), where cdk-bff-subscriptions starts the Cognito managed-login flow; with `NEXT_PUBLIC_MOCK_MODE=true`
  both go straight to the subscriptions app.
- **subscriptions (3001)**: authenticated area, not indexed. Authentication is a BFF in the
  `cdk-bff-subscriptions` repo: `lambda-auth` runs the OAuth 2.0 flow with **Cognito managed login**,
  keeps the tokens in DynamoDB and sets the session cookie `__Host-avl-session`. The browser calls
  `/api/*` on its own origin and Amplify proxies it to `cdk-bff-subscriptions` (see
  [infra/README.md](./infra/README.md)). This app never handles tokens:
  - `src/middleware.ts` only checks that the session cookie exists (`needsLogin()` in `@repo/utils`)
    and otherwise answers 307 to `/api/auth/login?returnTo=<page>`. The matcher skips `/api/*` and
    static files.
  - Pages resolve the onboarding step with `ResolveAccessUseCase` (ADR-013: the step is derived from
    the data, never stored) over `BffSessionClient`, which asks `GET ${WEB_API_URL}/auth/session`
    forwarding the browser's `Cookie`: no session → login; no person → `person`; a person →
    `organization` (there is no organization API yet, so nobody gets past it). Each step page calls
    `requireOnboardingStep(<step>)`, which sends any other step to its own page; `/` and
    `/onboarding` only call `redirectToCurrentStep()`. A BFF failure (5xx, timeout, unreadable body)
    is a `BackendServiceError`, never a trip to the login.
  - **Person step** (`/onboarding/person`): the form asks for what `CreatePerson` needs (first name,
    optional last name, email prefilled from `GET ${WEB_API_URL}/v1/identities/me`, empty if that
    fails, and nationality from the 249 ISO 3166-1 codes, named on the server). It posts
    `/api/v1/people`; on `201` or `409` it repeats `POST /api/auth/refresh`
    (`RefreshUntilPersonLinkedUseCase`) until the session carries the `personId`, one call at a time
    with backoff (`PERSON_LINK_BACKOFF_MS`), then goes to the organization step or offers
    **Try again**, which repeats only the refresh. A `401` (no session, or one the BFF's authorizer
    no longer accepts) goes to the login; a `403` is a refusal, not a lost session.
  - **Organization step** (`/onboarding/organization`): the form is visual only until the
    organization API exists; **Create organization** does nothing.
  - **Sign out** is a form `POST /api/auth/logout`, not `fetch`: only a navigation follows the BFF's
    302 to Cognito's logout.
  - With `NEXT_PUBLIC_MOCK_MODE=true` the composition uses the mock adapters (always signed in, with a
    person) and nothing calls the BFF; otherwise `WEB_API_URL` is required.

  Locally `/api` doesn't exist (it lives behind Amplify): the E2E starts a fake BFF for the SSR
  (`e2e/fake-bff.mjs`), fakes `/api/*` in the browser with `page.route`, and waits on the port
  instead of `/`.

### Conventions

- **Environment**: each app declares its variables once with `createEnv()` (`@repo/utils`) and a Zod
  schema. Server-only config imports `'server-only'`; `NEXT_PUBLIC_*` values are referenced one by one
  so Next inlines them. Invalid variables fail the build listing every issue.
- **Errors**: extend `AppError` (`ConfigurationError`, `BackendServiceError`); user-facing messages go
  through `ErrorMapper`, which never leaks internal details.
- **Services** (server-side integrations): interface `IXxxService` + class + exported singleton.
- **Styling**: Chakra UI v3 with semantic tokens only (no hardcoded colors); palette and typography
  from `@repo/design-tokens`; dark mode via `next-themes`. Single brand, tenant-ready.

## Development

### Code quality

- **Biome 2** is the only linter/formatter: single quotes, semicolons, trailing commas (es5),
  2 spaces, line width 100, strict a11y rules, organized imports.
- **pre-commit**: `lint-staged` runs `biome check --write` on staged files.
- **commit-msg**: minimum 10 characters. Convention: `feat(TICKET-123) short description`.
- VS Code: install the recommended extensions; format on save uses Biome.

### Testing

| Level | Tool | Location | Command |
|---|---|---|---|
| Unit / component | Vitest + Testing Library (jsdom) | `packages/*/src/__tests__/`, `apps/subscriptions/src/__tests__/` (its adapters), `infra/test/` (folders mirror the source) | `pnpm test` |
| Coverage | v8, **80%** lines/branches/functions/statements | – | `pnpm test:coverage` |
| E2E | Playwright (Chromium) | `apps/*/e2e/` | `pnpm test:e2e` |
| Visual | Storybook 10 (+ a11y addon) | `packages/ui/src/components/__stories__/` | `pnpm storybook` |

Locally Playwright starts the dev server; in CI it runs against `next start` after `pnpm build`.

### AWS access

AWS credentials come from **IAM Identity Center (SSO)** profiles in `~/.aws/config`
(`avila-labs-dev`, `avila-labs-prod`, region `eu-west-1`); no long-lived access keys. The repo
`.envrc` ([direnv](https://direnv.net)) sets `AWS_PROFILE=avila-labs-dev` on entering the directory.
PROD always needs an explicit `--profile avila-labs-prod`.

```bash
direnv allow                             # once, and after .envrc changes
aws sso login --sso-session avila-labs   # once per session
aws sts get-caller-identity              # confirm you are in the DEV account
```

Personal overrides go in `.envrc.local` (gitignored).

### Adding things

- **Dependency to one workspace:** `pnpm --filter @repo/subscriptions add <pkg>`
- **New package:** copy `packages/utils`, rename, add it to the root `tsconfig.json` paths and to
  `transpilePackages` in `packages/config/next.config.base.ts`.
- **New UI component:** file in `packages/ui/src/components/`, export in `src/index.ts`, test + story.
- **Dependency build scripts:** pnpm blocks them by default; allowed ones are listed in
  `pnpm-workspace.yaml` → `allowBuilds` (approve new ones with `pnpm approve-builds`).

## Infrastructure and deployment

DEV frontends deploy automatically on merge to `main`; PROD deploys from a `vX.Y.Z` tag, which only repository admins can create.
Infrastructure (AWS CDK), Amplify, custom domains, the contract with `cdk-platform-infra` and the
CI/CD pipelines are documented in [infra/README.md](./infra/README.md).

## Package docs

[core](./packages/core/README.md) · [ui](./packages/ui/README.md) · [design-tokens](./packages/design-tokens/README.md) ·
[utils](./packages/utils/README.md) · [config](./packages/config/README.md)
