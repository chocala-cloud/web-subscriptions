# @repo/infra

AWS CDK infrastructure for the web apps (Amplify Hosting apps, the `/api/*` proxy to the BFF and
the WAF association) and the CI/CD pipelines that deploy them. Workflows live in `.github/workflows/`; the Amplify build spec is
`amplify.yml` at the repo root.

## Overview

| Trigger | Workflow | Result |
|---|---|---|
| Pull request | `ci.yml` | Lint, types, tests, build, CDK synth, E2E |
| Pull request touching `infra/**` | `deploy-dev.yml` | `cdk diff` against the DEV account (job summary) |
| Merge to `main` | `ci.yml` + Amplify auto-build | Frontends deployed to **DEV** |
| Merge to `main` touching `infra/**` | `deploy-dev.yml` | `cdk deploy 'ChocalaWeb*-development'` |
| Tag `vX.Y.Z` or manual | `deploy-prod.yml` | CI → move `deploy-prod` branch to the commit → `cdk deploy 'ChocalaWeb*-production'` → Amplify release (**PROD**) |

## Stacks

Per AWS account:

| Stack | Region | Contents |
|---|---|---|
| `ChocalaWeb-<slug>` | eu-west-1 | Amplify apps `chocala-web-landing-<slug>` and `chocala-web-subscriptions-<slug>` (DEV: `main`, auto-build ON; PROD: `deploy-prod`, auto-build OFF), custom domains, `/api/*` proxy |
| `ChocalaWebWaf-<slug>` | us-east-1 | WAF association for the subscriptions app (not the landing), created only while cdk-platform-infra publishes a web ACL ARN (condition `WebAclPublished`: the parameter is `none` while the platform's WAF is off). Amplify only accepts CloudFront-scope web ACLs, which live in us-east-1 |

Config per environment: `infra/lib/config/environments.ts` (accounts, region, branch, flags, SSM paths).
Environments are `DEVELOPMENT` and `PRODUCTION` (also the Amplify branch stage); `getEnvironmentSlug()`
lowercases them into the `<slug>` (`development` / `production`) used in stack names, app names and
the SSM parameters this repo publishes. Parameters and secrets read from elsewhere keep their
`dev` / `prod` paths.

The CDK scripts and workflows select stacks with `'ChocalaWeb*-<slug>'`, which includes the WAF stack.
It reads the app ARNs through weak cross-region references (`Fn::GetStackOutput` of the
`Publish*` outputs of `ChocalaWeb-<slug>`). The platform's WAF is the only switch: turning it on or
off needs a `cdk deploy` here, with no code change (the CLI never skips a stack whose parameters
come from SSM). The stack attaches one app on purpose: Amplify throttles a second association for
minutes ("Rate exceeded"), so attaching both apps failed and rolled back (AVL-53). The landing
serves marketing pages and calls no API, so it stays out of the WAF.

### Code

- Amplify resources use the L2 constructs of `@aws-cdk/aws-amplify-alpha`, pinned to the exact
  version that matches `aws-cdk-lib` (alpha modules have no stable API).
- `GitHubAppSourceCodeProvider` (`lib/constructs/`) passes the GitHub token as `accessToken`: the
  alpha's `GitHubSourceCodeProvider` only sends the legacy `oauthToken`.
- The alpha has no `framework` prop: `Next.js - SSR` is set on the underlying `CfnBranch` (escape
  hatch). It also enables PR previews by default; they are turned off.
- With `WEB_COMPUTE`, the alpha creates a service role and an SSR compute role per app.
  The subscriptions compute role may read cdk-platform-infra's origin-verify secret (its eu-west-1
  replica, by name): the SSR sends it as `x-amzn-waf-origin-verify` on its calls to `WEB_API_URL`.
  It goes to `computeRole`, never `grantPrincipal` (in the alpha that is the service role).

### Authentication and API (architecture)

This repo owns no Cognito resources. Sign-in is a BFF in the `cdk-bff-subscriptions` repo
(`lambda-auth`, sessions in DynamoDB, cookie `__Host-avl-session`). The subscriptions app reaches it
through an Amplify reverse-proxy rule, `app.chocala.cloud/api/<*>` → `<api-url>/<*>` (rewrite 200),
so the browser only talks to one origin (no CORS) and the BFF's `Set-Cookie` lands on the app
domain. `<api-url>` is the BFF's HTTP API endpoint, read from SSM at deploy time; the `/api` prefix
is stripped, so `/api/auth/login` reaches the BFF route `/auth/login`. SSR calls use the same URL
through `WEB_API_URL`.

The rule applies on `cdk deploy`; `WEB_API_URL` is written to `.env.production` at build, so the
branch needs a rebuild after the URL changes (also after `WEB_API_ORIGIN_SECRET_NAME` changes). The subscriptions build **fails** without
`WEB_API_URL` unless `mockMode` is on: an environment needs `webApi.enabled` before it can release
that app. To check the proxy in DEV, `curl -sI -u <basic-auth> https://app.dev.chocala.cloud/api/auth/login`
should answer `302` to `https://auth.dev.chocala.cloud/oauth2/authorize?...` with a
`__Host-avl-login` cookie.

| Flag | Default | When on |
|---|---|---|
| `webApi.enabled` | `true` | Adds the `/api/<*>` rewrite to the subscriptions app and sets `WEB_API_URL` on its branch, both from `/avila-labs/<env-slug>/cdk-bff-subscriptions/api-url` |
| `domain.enabled` | `true` | Custom domains (below) |
| `basicAuth.enabled` | DEV `true`, PROD `false` | Username/password on both apps' branches, read at deploy time from the String parameters `/avila-labs/<env-slug>/web-subscriptions/basic-auth/username` and `…/password` |
| `seo.indexable` | DEV `false`, PROD `true` | Sets `NEXT_PUBLIC_SEO_INDEXABLE` on the landing's branch: `robots.txt` allows crawling and the pages drop `noindex`. Off, the landing stays out of search engines. The branch also gets `NEXT_PUBLIC_SITE_URL` (the landing's URL), which canonical, `hreflang`, sitemap and Open Graph use |
| `analytics.clarityProjectId` | DEV unset, PROD `zox0zz3ddt` | Sets `NEXT_PUBLIC_CLARITY_PROJECT_ID` on both branches: the landing and the app load Microsoft Clarity, the consent banner and the _Cookie preferences_ link. One project, so a visit is one journey from the landing into the app. Unset, none of them. Public (it is in Clarity's script URL), so it lives here and not in Parameter Store. Inlined at build: deploy, then rebuild both branches |
| `mockMode` | DEV `false`, PROD unset | Sets `NEXT_PUBLIC_MOCK_MODE` on both branches; `true` turns the apps into the local mock (no `/api/*`, `/mock/login`), so it stays off in Amplify. Inlined at build: change it in `environments.ts`, deploy, then rebuild the branch (a value edited in the Amplify console is overwritten by the next `cdk deploy`) |

### Contract with other repos (SSM Parameter Store)

| Direction | Parameter | Owner |
|---|---|---|
| Reads | `/avila-labs/<env-slug>/cdk-bff-subscriptions/api-url` (when `webApi.enabled`) | cdk-bff-subscriptions |
| Reads, us-east-1 | `/avila-labs/<env>/cdk-platform-infra/waf/amplify-web-acl-arn` (always; `none` while the platform's WAF is off) | cdk-platform-infra |
| Reads | `/avila-labs/<env>/cdk-platform-infra/waf/origin-verify-secret-name` (when `webApi.enabled`) | cdk-platform-infra |
| Publishes | `/avila-labs/<slug>/web-subscriptions/chocala-web-<app>-<slug>/amplify-app-id` (read by `deploy-prod.yml`) | this repo |
| Publishes | `/avila-labs/<slug>/web-subscriptions/chocala-web-<app>-<slug>/url` (cdk-bff-subscriptions will use the subscriptions URL for the Cognito callback/logout) | this repo |

A stack fails to deploy if a flag is on and the parameter it needs doesn't exist yet.

Naming: SSM parameters `/avila-labs/<env-slug>/<producer-repo>/<service-or-area>/<name>`, where
`<producer-repo>` is the exact name of the repo that writes the parameter; secrets `avila-labs/<env-slug|technology>/<name>`
(Secrets Manager names conventionally have no leading slash).

### Custom domains

| App | DEV (zone `dev.chocala.cloud`) | PROD (zone `chocala.cloud`) |
|---|---|---|
| landing | `https://dev.chocala.cloud` | `https://chocala.cloud` (`www` and the amplifyapp host → 301 to apex) |
| subscriptions | `https://app.dev.chocala.cloud` | `https://app.chocala.cloud` |
| Cognito Hosted UI (platform) | `https://auth.dev.chocala.cloud` | `https://auth.chocala.cloud` |

- Controlled by `domain.enabled` per environment in `environments.ts` (on in both). While off,
  apps use their Amplify URLs (`https://<branch>.<appId>.amplifyapp.com`) everywhere.
- When on, the stack creates one Amplify domain association per app (Amplify-managed certificate) and
  every URL (`NEXT_PUBLIC_*`, SSM `.../url`) switches to the custom domain. Both branches also get
  `NEXT_PUBLIC_CONSENT_COOKIE_DOMAIN` = the zone, so the consent cookie (`avl-consent`) set on the
  landing reaches `app.<zone>`. On an amplifyapp host the browser drops a cookie for the zone, and the
  banner asks on every visit.
- `domain.landingDefaultHost` (PROD only) sends the landing's `deploy-prod.<appId>.amplifyapp.com`
  to the apex with a 301, so Google never indexes it as a duplicate. It is written out because a
  rule of the App that references its own `defaultDomain` is a circular dependency: update it if the
  App is ever recreated, and check after deploy with
  `curl -sI https://deploy-prod.d3al9ewlvvp7g.amplifyapp.com/` (expect `301` to `https://chocala.cloud/`).
  DEV needs none: basic auth answers 401 on every host.
- The hosted zones belong to `cdk-platform-infra`: `chocala.cloud` in the prod account, and
  `dev.chocala.cloud` in the dev account, delegated from the parent with an NS record.

### First rollout order (across repos)

Cognito requires the parent of its custom domain (`dev.chocala.cloud` / `chocala.cloud`) to have an A
record, and that record is created by the landing app's domain association in this repo:

1. **platform-infra**: hosted zones + delegation, User Pool with its default `*.amazoncognito.com`
   domain, SSM parameters.
2. **this repo**: deploy with `domain.enabled: true` (creates the apex A records).
3. **platform-infra**: ACM certificate in `us-east-1`, Cognito custom domain `auth.*`.
4. **cdk-bff-subscriptions**: point `lambda-auth` to `auth.*`.

After the first rollout the order no longer matters.

Not verified yet (only testable on a real deploy): that Amplify configures DNS and certificates
automatically when the zone is in the same account, and that dev/prod domains in different accounts
of the same region don't trigger Amplify's cross-account domain verification.

### Migration: rebuild on the Amplify alpha (AVL-4)

Logical IDs and names changed, so the new stacks are deployed from scratch, not updated in place:

1. Destroy `ChocalaWeb-dev` from `main` before merging (`cdk destroy` only finds stacks the current
   code defines), and `ChocalaWeb-prod` with `aws cloudformation delete-stack` (turn off its
   termination protection first).
2. Delete the Amplify records left in each hosted zone (apex/`app`/`www` aliases and the Amplify
   certificate CNAMEs). Keep NS, SOA, `NS dev.chocala.cloud` in the prod zone and the platform
   wildcard certificate CNAME.
3. Wait at least one hour before re-associating the domains (`CNAMEAlreadyExistsException`
   otherwise), deploy locally, then start the first build of each app.
4. **Before the first PROD release**: the prod deploy role needs `ssm:GetParameter` on
   `/avila-labs/production/web-subscriptions/*`, the new path `deploy-prod.yml` reads.

### Migration: SSM paths by producer repo (AVL-2)

The parameters moved from `/avila-labs/<env>/web/...` to `/avila-labs/<env>/web-subscriptions/...`
(and the ones read from other repos to `cdk-platform-infra/waf/...` and `cdk-bff-subscriptions/...`).

1. **Before deploying**: create `/avila-labs/dev/web-subscriptions/basic-auth/username` and
   `.../password` (`String`, copies of the old values), and the Amplify token as
   `avila-labs/<env>/web-subscriptions/github/amplify-access-token` in each account (copy of
   `avila-labs/github/amplify-access-token`). The deploy fails without them. _Done on 2026-10-08._
2. Deploy. The CloudFormation-managed `web-subscriptions/<app>/{amplify-app-id,url}` parameters
   replace the old `web/<app>/*` ones automatically (renaming forces a replacement). No other repo
   consumes them yet.
3. **After the DEV deploy**: delete `/avila-labs/dev/web/dev-user-web-username` and `...-password`, and
   the old `avila-labs/github/amplify-access-token` in the dev account (in prod, after the PROD release).
4. **Before the next PROD release**: the prod deploy role must allow `ssm:GetParameter` on
   `/avila-labs/prod/web-subscriptions/*` (`deploy-prod.yml` reads the app IDs from there). _Added on
   2026-10-08 next to the old `/avila-labs/prod/web/*`, which is removed after the PROD release._

### Local commands

```bash
pnpm --filter @repo/infra test         # assertions on the synthesized templates
pnpm synth                             # cdk synth (no AWS access)
pnpm --filter @repo/infra diff:dev     # needs AWS credentials for the dev account
pnpm --filter @repo/infra deploy:dev
```

## Prerequisites (once per AWS account)

1. **CDK bootstrap**: `cdk bootstrap aws://<account>/eu-west-1` and `aws://<account>/us-east-1`
   (the WAF stack always deploys).
2. **GitHub token for Amplify** in Secrets Manager, named
   `avila-labs/<env-slug>/web-subscriptions/github/amplify-access-token` (plain text, one per account). A classic personal access token with scopes `admin:repo_hook` and
   `repo` (the repo is private; without `repo` Amplify gets a 404). Ideally owned by a machine account
   with access only to the repos Amplify deploys. On GitHub:
   - the *AWS Amplify* GitHub App for `eu-west-1` installed on the organization, limited to this repo
     (the "Bad request" page AWS shows after installing from the direct link is harmless);
   - **deploy keys allowed** in the organization settings: Amplify adds a read-only deploy key to the
     repo when it creates each app.
3. **GitHub OIDC provider + deploy role** trusted by this repo, for the right environment. The
   organization uses immutable IDs in the OIDC `sub` claim (org `328672814`, repo `1385478655`), so
   the trust policy must match exactly (`StringEquals`):
   `repo:chocala-cloud@328672814/web-subscriptions@1385478655:environment:development` (dev account)
   or `...:environment:production` (prod account). Role name:
   `GitHubAvilaLabsDev_WebSubscriptions_Deploy` in dev. Permissions:
   - `sts:AssumeRole` on `arn:aws:iam::<account>:role/cdk-hnb659fds-*` (CDK bootstrap roles)
   - prod only: `amplify:StartJob`, `amplify:GetJob`, `ssm:GetParameter` on `/avila-labs/production/web-subscriptions/*`
4. **First build**: creating the branch from CloudFormation does not start an Amplify job. After the
   first `cdk deploy`, push to the tracked branch or run `aws amplify start-job --job-type RELEASE`
   per app.
5. **Parameters for enabled flags**: the web ACL ARN in us-east-1 (always, published by
   cdk-platform-infra), the hosted zone
   (`domain.enabled`), the basic auth username and password (`basicAuth.enabled`). The basic auth
   ones are plain `String` parameters: Amplify does not accept a
   SecureString there, and it returns the credentials through its own API to anyone who can read the
   app anyway.

### Why a `deploy-prod` branch

An Amplify `RELEASE` job always builds the **latest commit of its branch** (it cannot target an
arbitrary commit). So PROD apps track a dedicated `deploy-prod` branch that only `deploy-prod.yml`
moves (force-push to the tagged commit) right before starting the release. Never push to it by hand:
the next release overwrites it.

## GitHub configuration

Environments (Settings → Environments), each with variables `AWS_REGION` and `AWS_DEPLOY_ROLE_ARN`
(the full role ARN, not just its name):

| Environment | Account | Protection |
|---|---|---|
| `development` | dev | none |
| `production` | prod | Deployment branches and tags: tags `v*.*.*` and branch `main` (manual runs) |

The organization is on GitHub Free and the repo is private, so there is no approval step and no
repository-level protection:

- Required reviewers on an environment need GitHub Enterprise for private repositories.
- Rulesets (e.g. limiting who can create `v*` tags) and branch protection on `main` need GitHub Pro
  or Team; the API answers "Upgrade to GitHub Pro or make this repository public".

Pushing a `v*` tag is therefore the release decision, and anyone with write access to the repo can
make it. The only gates are who has write access and the `production` environment's deployment
branch policy above. If the plan is upgraded, add a `release-tags` ruleset (tags `v*`, restrict
creations, updates and deletions, bypass for repository admins) and branch protection on `main`
requiring `Lint, format & types`, `Unit tests & coverage`, `Build` and `E2E (Playwright)`.

## Amplify build (`amplify.yml`)

- Node from `.node-version` (`nvm`), pnpm via corepack (`packageManager`).
- Hoisted `node_modules`: Amplify packages the SSR runtime from the root `node_modules`, so it needs
  `next` there. `pnpm_config_node_linker: hoisted` is set as a build env var because pnpm 12 ignores
  `node-linker` in `.npmrc`, and a CLI flag only applies to `pnpm install`: the next `pnpm turbo`
  silently reinstalls with the isolated layout. The root `.npmrc` stays because Amplify's docs
  require it for pnpm monorepos.
- Variables `NEXT_PUBLIC_*`, `APP_*`, `COOKIE_*`, `WEB_API_*` are written to `.env.production` so
  SSR code can read them at runtime.
