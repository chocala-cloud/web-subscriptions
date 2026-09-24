# @repo/design-tokens

Design tokens pipeline: **Figma (Tokens Studio) → JSON → Style Dictionary → TypeScript for Chakra UI v3**.

## Structure

```
tokens/
├── primitives.json   # Raw scales: colors, spacing, radii, font sizes/weights, shadows...
├── semantic.json     # Semantic aliases (light mode) referencing primitives
├── dark.json         # Dark mode overrides for semantic tokens
└── tenants/          # Optional per-tenant overrides: <tenant-id>.json (empty = single brand)
build/                # Generated (gitignored)
├── base/tokens.ts    # Consumed by @repo/ui base theme
├── base/tokens.css
├── dark/tokens.ts
└── tenants/<id>/tokens.ts
```

## Commands

```bash
pnpm --filter @repo/design-tokens build   # generate build/
pnpm --filter @repo/design-tokens watch   # rebuild on token changes
```

`turbo build` runs this automatically before `@repo/ui` (dependency `^build`).

## Changing the palette

1. Edit `tokens/primitives.json` (color scales) and `tokens/semantic.json` / `tokens/dark.json` (aliases),
   or export them from Tokens Studio in Figma with the same structure.
2. `pnpm --filter @repo/design-tokens build`
3. Semantic tokens used by components (`bg.canvas`, `fg.default`, `border.default`...) are mapped in
   `packages/ui/src/theme/base-theme.ts`.

## Adding a tenant (future)

1. Create `tokens/tenants/<id>.json` with overrides. It is picked up automatically by `config.js`.
2. Register the theme overrides in `packages/ui/src/theme/tenant-themes.ts`.
3. Render `<UIProvider tenantId="<id>">`.
