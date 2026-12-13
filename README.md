# web-subscriptions

[![CI](https://github.com/chocala-cloud/web-subscriptions/actions/workflows/ci.yml/badge.svg)](https://github.com/chocala-cloud/web-subscriptions/actions/workflows/ci.yml)

The web of [Chocala](https://github.com/chocala-cloud/ai-product-engineering-context): the public landing
page and the subscriptions app, a Next.js monorepo hosted on AWS Amplify, with its infrastructure in the
AWS CDK. It runs locally in a mock mode that needs no AWS account.

## Why it exists

Chocala is a SaaS where the members of an organization recognise each other with kudos. The web comes
first: it is where people sign up, set up their organization and administer it, and its quick kudo works
on a phone's browser before any mobile app exists
([BDR-004](https://github.com/chocala-cloud/ai-product-engineering-context/blob/main/business-decisions/BDR-004-mobile-first-kudos-and-chat-channels.md)).
The decisions that shape it:

- **Hosted on Amplify** with server-side rendering, on the Next.js major Amplify supports
  ([ADR-004](https://github.com/chocala-cloud/ai-product-engineering-context/blob/main/decisions/ADR-004-host-frontends-on-amplify-hosting.md)).
- **The browser holds no token.** Sign-in goes through the BFF in
  [`cdk-bff-subscriptions`](https://github.com/chocala-cloud/cdk-bff-subscriptions), which keeps the session
  and sets one cookie
  ([ADR-003](https://github.com/chocala-cloud/ai-product-engineering-context/blob/main/decisions/ADR-003-authenticate-with-cognito-managed-login.md)).
- **The Next.js server is the view BFF**: it composes each screen and calls client-agnostic API routes,
  with no business rule of its own
  ([ADR-016](https://github.com/chocala-cloud/ai-product-engineering-context/blob/main/decisions/ADR-016-nextjs-server-is-the-web-view-bff.md)).
- **Onboarding is derived from the data**, never stored: the app asks the backend whether the person
  exists and sends them to the step they are on
  ([ADR-013](https://github.com/chocala-cloud/ai-product-engineering-context/blob/main/decisions/ADR-013-onboarding-user-driven-free-tier.md)).

## Architecture

[![web-subscriptions: the ChocalaWeb stack with its two Amplify apps, and the repositories and services around it](.github/readme/architecture.drawio.svg)](.github/readme/architecture.drawio.svg)

The diagram shows what `main` deploys, read on 2026-12-06. Development and production are identical, each
in its own account; development adds basic auth on both apps.

- **`ChocalaWeb`** holds two Amplify apps with their custom domains: the landing at the zone's apex
  (`chocala.cloud`, with `www` redirected, and in production its Amplify domain too) and the
  subscriptions app at `app.<zone>`. The subscriptions app proxies `/api/*` to the BFF's HTTP API, so
  the browser talks to one origin, the BFF's cookies land on `app.<zone>` and there is no CORS. Its
  server-side rendering calls the same API and adds the WAF's origin header, read from a secret through
  its compute role. Only production's landing lets search engines in; the subscriptions app tells them
  to index nothing (`X-Robots-Tag`). In production both apps load Microsoft Clarity behind one
  consent, kept in a cookie on the zone; Clarity sets cookies only once the visitor accepts, and the
  app masks all of its text in the browser (`/privacy` says what each one collects).
- **`ChocalaWebWaf`**, in `us-east-1`, associates the platform's web ACL with the subscriptions app.
  The landing stays out: it calls no API. It creates nothing while the platform's WAF is off, as it is
  today.
- **Builds.** In development, Amplify builds `main` on every merge; in production, the release workflow
  moves the `deploy-prod` branch and starts the build.

Inside, it is a [Turborepo](https://turbo.build) with pnpm workspaces:

| Workspace                     | What it holds                                                                    |
| ----------------------------- | -------------------------------------------------------------------------------- |
| `apps/landing`                | The public site in Spanish and English: what Chocala offers, the way in (3000)   |
| `apps/subscriptions`          | The signed-in area: sign-in, onboarding, the adapters around `@repo/core` (3001) |
| `packages/core`               | The hexagon: domain models, ports and use cases per module, with no dependencies |
| `packages/analytics`          | Microsoft Clarity behind one consent banner, shared by both apps                 |
| `packages/ui`                 | The Chakra UI component library and theme                                        |
| `packages/design-tokens`      | Tokens Studio JSON turned into Chakra tokens by Style Dictionary                 |
| `packages/utils`, `types`, `config` | Environment validation and errors, shared types, `tsconfig` presets        |
| `infra`                       | The AWS CDK app (TypeScript)                                                     |

`@repo/core` compiles without DOM types, so the domain cannot import Next, React or `fetch`: the package
boundary is the rule. The subscriptions app wires its adapters in two composition roots, one per request
on the server and one in the browser, each with a real and a mock factory typed by one interface. The
package graph is drawn in the context repository's
[`ARCHITECTURE.md`](https://github.com/chocala-cloud/ai-product-engineering-context/blob/main/repos/web-subscriptions/ARCHITECTURE.md),
the infrastructure in [`infra/README.md`](infra/README.md), and the whole system in the context
repository's
[AWS architecture](https://github.com/chocala-cloud/ai-product-engineering-context/blob/main/infrastructure/aws-architecture.md).

## Costs

Measured in AWS Cost Explorer for November 2026, in US dollars, per environment:

| Service and resource                                 | Development | Production |
| ---------------------------------------------------- | ----------: | ---------: |
| Amplify Hosting: builds, hosting and SSR             |        0.23 |       0.45 |
| Secrets Manager: the GitHub token Amplify uses       |        0.40 |       0.40 |
| **This repository**                                  |    **0.63** |   **0.85** |
| The whole account, every repository and tax included |        4.56 |       4.49 |

The split is by service, because the `Project` tag on every stack is not yet a cost allocation tag, so
Cost Explorer cannot group by repository. Every figure but the last row is before tax.

## Getting started

Prerequisites: [mise](https://mise.jdx.dev), which installs Node from [`.node-version`](.node-version) and
pnpm from `packageManager` in [`package.json`](package.json), the same sources CI and Amplify use.

```bash
mise trust && mise install
pnpm install
cp apps/landing/.env.example apps/landing/.env.local
cp apps/subscriptions/.env.example apps/subscriptions/.env.local
pnpm dev    # landing on :3000, subscriptions on :3001, in mock mode
```

The `.env.example` files start in **mock mode**: no AWS account, every outbound port answered by an
in-memory mock. Sign in at `http://localhost:3001/mock/login` with `MOCK_USER_EMAIL` and
`MOCK_USER_PASSWORD` from `apps/subscriptions/.env.local`. Two other modes need AWS:

| Mode              | Set in `apps/subscriptions/.env.local` | Run               | Sign in                                                         |
| ----------------- | -------------------------------------- | ----------------- | --------------------------------------------------------------- |
| **Mock**          | `NEXT_PUBLIC_MOCK_MODE=true` (default) | `pnpm dev`        | `/mock/login`                                                   |
| **Development**   | `WEB_API_URL=<the BFF's dev api-url>`  | `pnpm dev:remote` | Cognito's managed login in development, back to `https://localhost:3001` |
| **Local backend** | `WEB_API_URL=http://localhost:<port>`  | `pnpm dev:remote` | Whatever that backend does                                       |

`pnpm dev:remote` turns mock mode off, proxies `/api/*` to `WEB_API_URL` as Amplify does, and serves the
subscriptions app on `https://localhost:3001` (the BFF's cookies are `__Host-` and `Secure`); the first
run asks for your password to trust a local certificate authority (mkcert). The BFF's development URL is
in SSM Parameter Store:

```bash
aws ssm get-parameter --profile avila-labs-dev \
  --name /avila-labs/development/cdk-bff-subscriptions/api-url --query Parameter.Value --output text
```

A new git worktree has no `.env.local`: copy them there too. Never commit an `.env*` file other than
`.env.example`, and do not run `pnpm build` while `pnpm dev` runs: both write to each app's `.next/`.

Commands verified on 2026-12-06.

## Deploy

| When                                  | Workflow                                          | What it does                                                                     |
| ------------------------------------- | ------------------------------------------------- | -------------------------------------------------------------------------------- |
| A pull request, a merge to `main`     | [CI](.github/workflows/ci.yml)                    | Lint, types, tests, build, CDK synth and the end-to-end tests                    |
| A pull request touching `infra/`      | [Deploy DEV](.github/workflows/deploy-dev.yml)    | `cdk diff` against development, in the job summary                               |
| A merge to `main`                     | Amplify, on its own                               | Builds both apps for development                                                 |
| A merge to `main` touching `infra/`   | [Deploy DEV](.github/workflows/deploy-dev.yml)    | `cdk deploy 'ChocalaWeb*-development'`                                           |
| A `vX.Y.Z` tag, or by hand            | [Deploy PROD](.github/workflows/deploy-prod.yml)  | CI, moves `deploy-prod`, `cdk deploy 'ChocalaWeb*-production'`, Amplify release  |

The workflows reach AWS through GitHub OIDC roles; only repository admins can push a release tag. The
first rollout's order across repositories, the custom domains, the flags in
[`infra/lib/config/environments.ts`](infra/lib/config/environments.ts) and the Amplify build spec
([`amplify.yml`](amplify.yml)) are explained in [`infra/README.md`](infra/README.md).

## Usage

What a person sees today, from the mock mode (the onboarding on 2026-12-13, the rest on 2026-12-06):

| The landing page, in English at `/en`                    | Signing in (mock mode)                                       |
| -------------------------------------------------------- | ------------------------------------------------------------ |
| ![The landing page](.github/readme/landing.png)          | ![The mock sign-in](.github/readme/sign-in-mock.png)         |
| **Onboarding, step 1: your details**                     | **Onboarding, step 2: your organization**                    |
| ![The person step](.github/readme/onboarding-person.png) | ![The organization step](.github/readme/onboarding-organization.png) |
| **You're all set**                                       |                                                              |
| ![The done screen](.github/readme/onboarding-done.png)   |                                                              |

1. **Landing.** Spanish at `/` and English at `/en`, each page linking to its twin. _Sign up_ and
   _Sign in_ go to the subscriptions app's `/api/auth/login`, where the BFF starts Cognito's managed
   login; in mock mode both go to `/mock/login`. Both carry the page's language. Every page links the
   privacy policy at its foot, and the home page under its buttons too.
2. **Sign-in.** The app's middleware only checks that the session cookie exists; the BFF decides the
   rest. The app speaks the language the landing passed (`?lang=`, then kept in a cookie), else the
   browser's, else Spanish.
3. **Your details.** The page asks the backend for the person (`GET /v1/people/me`). Without one, it
   shows this form, with the email prefilled from the account, and posts `/api/v1/people` with the
   person's phone and language.
4. **Your organization.** With a person but no organization (`GET /v1/people/me/organizations`), the
   page loads the catalogue (categories, values and plans) and asks for the name, the web address
   (proposed from the name and checked as the person types), the kind of group with its optional
   details, and the time zone. It posts `/api/v1/organizations`.
5. **You're all set.** The organization just created, and a note that the rest of Chócala is under
   construction. Nothing leads out of `/onboarding` until the home exists: signing in again lands
   here too.

## Tests

```bash
pnpm test             # Vitest: unit, component, integration and architecture tests
pnpm test:coverage    # the same, with the 80% coverage gate
pnpm test:e2e         # Playwright, both apps (first time: pnpm exec playwright install chromium)
pnpm storybook        # the UI catalogue on :6006
```

| Layer            | Tool                                        | Proves                                                                       |
| ---------------- | ------------------------------------------- | ---------------------------------------------------------------------------- |
| Unit, component  | Vitest and Testing Library                  | The use cases, the adapters and the components, next to their source         |
| Integration      | Vitest, the real AWS SDK against a local fake | An adapter that talks to AWS, such as the origin-verify secret's reader     |
| Architecture     | Vitest, rules over the source graph         | The app's layers import only what they may; the landing keeps one route tree per language and SEO on every page; Clarity sits behind one module, identifies nobody and sees no text of the app |
| End to end       | Playwright                                  | The onboarding against a fake BFF, the whole flow against a mock build, the landing's languages and SEO, and the shared consent banner against builds with a fake Clarity project |
| Visual           | Storybook, with its accessibility addon     | Each UI component in isolation                                               |

A new feature is a module in `packages/core/src/<module>` with its use-case tests, its adapters and
their tests in the app, its mock adapter (the composition's types refuse a port without one), and an
end-to-end path when it adds a screen.

## Development

- **Code quality.** [Biome](https://biomejs.dev) is the only linter and formatter (`pnpm lint`,
  `pnpm format:write`); TypeScript is strict (`pnpm type-check`). A pre-commit hook runs Biome on the
  staged files.
- **Environment.** Each app declares its variables once, with a Zod schema; invalid variables fail the
  build and list every issue.
- **Styling.** Chakra UI with semantic tokens only, from `@repo/design-tokens`; dark mode through
  `next-themes`.
- **Debugging.** [`.vscode/launch.json`](.vscode/launch.json) starts both apps in mock or remote mode
  with the debugger attached to the Next server, in VS Code or Kiro.
- **AWS access** comes from the SSO profiles `avila-labs-dev` and `avila-labs-prod`; the repository's
  `.envrc` sets the development profile through [direnv](https://direnv.net).
- **Adding a package:** copy `packages/utils`, then add it to the root `tsconfig.json` paths and to
  `transpilePackages` in [`packages/config/next.config.base.ts`](packages/config/next.config.base.ts).

Each package documents itself: [core](packages/core/README.md), [ui](packages/ui/README.md),
[analytics](packages/analytics/README.md), [design-tokens](packages/design-tokens/README.md),
[utils](packages/utils/README.md), [config](packages/config/README.md).

## Security

- **No token in the browser.** The session is the BFF's `__Host-` cookie; the app's middleware never
  reads a token.
- **The mock sign-in exists only in mock builds.** Its page is added only when mock mode is on, and its
  server actions refuse to run otherwise; Amplify builds with mock mode off.
- **Secrets stay in AWS.** The GitHub token Amplify uses and the origin-verify value live in Secrets
  Manager; no `.env` file other than the examples is committed.
- **Reporting a vulnerability:** use this repository's Security tab, _Report a vulnerability_, rather
  than a public issue.

## Contributing

Contributions are by invitation, and issues are welcome. Branches, commits and pull requests follow the
conventions in the context repository's
[`CONTRIBUTING.md`](https://github.com/chocala-cloud/ai-product-engineering-context/blob/main/CONTRIBUTING.md).
`.orca/new-worktree.sh` creates a worktree for a new branch with that naming.

## Status

The landing page, sign-in and the first onboarding step are deployed in both environments. The
organization step waits for the organization API; the product tour, teams and the kudos follow
([BDR-005](https://github.com/chocala-cloud/ai-product-engineering-context/blob/main/business-decisions/BDR-005-mvp-first-steps.md)).
Work in progress is tracked in this repository's
[issues](https://github.com/chocala-cloud/web-subscriptions/issues).

## Licence

© 2026 Anderson Gonzalez. All rights reserved.
