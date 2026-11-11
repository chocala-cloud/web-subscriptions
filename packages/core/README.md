# @repo/core

The hexagon of `apps/subscriptions` ([ports and adapters](https://alistair.cockburn.us/hexagonal-architecture/)):
domain model, ports and use cases, one module per context. No dependencies and no DOM types, so it
cannot import Next, React or `fetch`; adapters and wiring live in the app.

| Module | Use cases (inbound ports) | Outbound ports |
|---|---|---|
| `session` | `ResolveAccessUseCase` (login / person / organization step, ADR-013), `RefreshUntilPersonLinkedUseCase` (refreshes the session with backoff until it carries the `personId`, one run at a time) | `SessionClient`, `SessionRefreshClient` |
| `onboarding` | `CreatePersonUseCase` (create, then wait for the link), `PrefillPersonUseCase` | `PersonClient`, `IdentityClient` |

Layout per module, as in `cdk-bff-subscriptions` and `cdk-modulith-core`:

```
src/<module>/
├── domain/model/           # data only
├── domain/port/inbound/    # <UseCase>Port + <UseCase>OutputValue
├── domain/port/outbound/   # <Thing>Client: what the use cases need from the outside
├── domain/usecase/         # <UseCase>UseCase implements its port
└── index.ts                # the module's public API (`@repo/core/<module>`)
```

Tests (`src/__tests__/`, mirroring the source) drive the use cases with in-memory fakes of the outbound
ports.
