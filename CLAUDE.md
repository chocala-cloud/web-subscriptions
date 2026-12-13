# web-subscriptions

Turborepo + pnpm monorepo: `apps/landing` (public, :3000) and `apps/subscriptions` (authenticated, :3001),
Next.js 15.5 App Router (pinned: Amplify Hosting supports up to 15) + React 19 + Chakra UI v3. Details: `README.md` (app/architecture) and `infra/README.md` (infra, Amplify, CI/CD).

## Commands

- `pnpm build` · `pnpm lint` · `pnpm type-check` · `pnpm test` · `pnpm test:coverage` · `pnpm test:e2e`
- One workspace: `pnpm --filter @repo/<name> <script>`
- Before finishing a change: `pnpm exec biome check --write .`, `pnpm type-check`, `pnpm test:coverage`

## Conventions

- TypeScript strict with `noUncheckedIndexedAccess`; no `any`, no `@ts-ignore`.
- Biome is the only linter/formatter. Single quotes, semicolons, width 100.
- Apps import UI only from `@repo/ui` (Chakra primitives are re-exported there), never `@chakra-ui/react` directly for components.
- Styling via semantic tokens (`bg.canvas`, `fg.muted`, `border.default`...); no hardcoded colors. Palette changes: skill `design-tokens-workflow`.
- Env vars: declare in the app's `createEnv()` schema (`@repo/utils`) and in `.env.example`. Server-only modules import `'server-only'`.
- Errors: extend `AppError` (`@repo/utils`); user-facing messages through `ErrorMapper`.
- Hexagonal (subscriptions): model, ports and use cases in `@repo/core` (`packages/core/src/<module>/domain/{model,port/{inbound,outbound},usecase}`, no dependencies, no Next/React/fetch); adapters in `apps/subscriptions/src/adapter/{inbound,outbound}` (BFF clients implement the `*Client` ports; Zod wire formats live there); wiring only in `src/composition/{server,browser}.ts`. Layer names follow `cdk-bff-subscriptions`.
- Cookies: names via `buildCookieName()` → `avl-<name>` / `__Host-avl-<name>` on HTTPS; always httpOnly. One exception: `avl-consent` (`@repo/analytics`) is readable by JS and set on the zone (`NEXT_PUBLIC_CONSENT_COOKIE_DOMAIN`) so the static landing and the app share it; it holds only the analytics choice.
- Analytics: Clarity only through `@repo/analytics`, behaviour only: never `identify`/`setTag`, the app's `<body>` keeps `data-clarity-mask="True"`, no person data in URLs. A new cookie or data store means updating `/privacy` (`apps/landing/src/lib/privacy.ts`).
- Auth: BFF in the `cdk-bff-subscriptions` repo (Cognito Hosted UI, sessions in DynamoDB, cookie `__Host-avl-session`). This app never handles tokens: the browser calls `/api/*` (Amplify proxy to cdk-bff-subscriptions) and `src/middleware.ts` only checks the cookie; pages call `requireOnboardingStep()` / `redirectToCurrentStep()` (`ResolveAccessUseCase` over the BFF via `WEB_API_URL`; no person → `/onboarding/person`, a person → `/onboarding/organization` until the organization API exists). Next has no routes under `/api`.
- Tests: `packages/*/src/__tests__/`, `apps/subscriptions/src/__tests__/` (adapters) and `infra/test/`, in folders that mirror the source (`src/components/button.tsx` → `src/__tests__/components/button.test.tsx`). Import `describe/it/expect` from `vitest`; UI tests use `render` from `src/__tests__/test-utils`. Coverage gate 80%.
- Commits and branches: `.claude/rules/git.md` (`type(AVL-123): Title in sentence case`, branches `type/AVL-123-short-ref`; min 10 chars enforced by husky).
- Comments only when the code can't be understood without them (non-obvious constraint or workaround), one short line. No JSDoc restating names, no section banners. Rationale goes in the relevant README.

## Infrastructure (`infra/`)

- AWS CDK v2 in TypeScript, run with `tsx`. One `WebStack` per account; all account-specific values in `infra/lib/config/environments.ts`.
- This repo owns no Cognito resources. Optional features are behind flags in `environments.ts`: `domain.enabled`, `basicAuth.enabled` (DEV branches behind username/password), `webApi.enabled` (subscriptions `/api/<*>` rewrite to the cdk-bff-subscriptions `api-url` read from SSM, plus `WEB_API_URL`). The WAF association (`ChocalaWebWaf-<slug>`, us-east-1, subscriptions app only) follows cdk-platform-infra: created only while it publishes a web ACL ARN instead of `none`.
- Cross-repo contracts go through SSM Parameter Store (never CloudFormation exports).
- Naming: SSM `/avila-labs/<env-slug>/<producer-repo>/<service-or-area>/<name>` (exact name of the repo that writes it), secrets `avila-labs/<env|technology>/<name>`.
- Custom domains (`chocala.cloud`, `dev.chocala.cloud`) are behind `domain.enabled` per environment; hosted zones and Cognito `auth.*` belong to cdk-platform-infra.
- Local AWS access: SSO profiles `avila-labs-dev` (default via `.envrc`/direnv) and `avila-labs-prod` (always explicit `--profile`), region `eu-west-1`. Never add access keys.
- No secrets in Amplify environment variables. Every infra change needs a test in `infra/test/` (assertions on the template).

## Deploy

DEV: Amplify auto-builds `main`. PROD: `.github/workflows/deploy-prod.yml` (tag `v*.*.*` or manual). See `infra/README.md`.
