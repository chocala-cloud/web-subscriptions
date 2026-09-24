---
name: design-tokens-workflow
description: Change the brand palette, typography or spacing of this monorepo through the design tokens pipeline (Tokens Studio JSON -> Style Dictionary -> Chakra UI v3), or add a tenant theme. Use when asked to restyle, rebrand, change colors/fonts, sync tokens from Figma, or add a tenant.
---

# Design Tokens Workflow

Look & feel is driven by tokens, never by hardcoded values in components.

## Where things live

| Layer | File | Holds |
|---|---|---|
| Primitives | `packages/design-tokens/tokens/primitives.json` | Raw scales: `colors.<name>.<50-950>`, spacing, radii, shadows, fonts, fontSizes, fontWeights, lineHeights |
| Semantic (light) | `packages/design-tokens/tokens/semantic.json` | Named roles: `text.*`, `bg.*`, `border.*` |
| Dark overrides | `packages/design-tokens/tokens/dark.json` | Dark values for semantic roles |
| Tenants (optional) | `packages/design-tokens/tokens/tenants/<id>.json` | Auto-discovered per-tenant overrides |
| Chakra mapping | `packages/ui/src/theme/base-theme.ts` | `toChakraTokens()` + `semanticTokens` (`bg.canvas`, `fg.default`, `border.default`...) with `{ base, _dark }` |
| Tenant registry | `packages/ui/src/theme/tenant-themes.ts` | `tenantOverrides` merged over the base config |

## Change the palette

1. Replace/add color scales in `primitives.json` (keep the `{ "value": "#hex", "type": "color" }` shape and the 50-950 steps).
2. Update semantic roles in `semantic.json` and `dark.json` to point to the new values.
3. If a brand scale is new (e.g. `brand`), map the semantic tokens that should use it in `base-theme.ts` → `semanticTokens.colors`.
4. Build and verify:
   ```bash
   pnpm --filter @repo/design-tokens build
   pnpm --filter @repo/ui test
   pnpm --filter @repo/ui storybook   # visual check, light + dark
   ```
5. Grep components for hardcoded colors (`#`, `rgba(`, `red.500`...) and replace them with semantic tokens.

## Add a tenant

1. `tokens/tenants/<id>.json` with only the overrides.
2. Register `<id>: defineConfig({...})` in `tenantOverrides` (`tenant-themes.ts`).
3. `<UIProvider tenantId="<id>">` in the app.

## Rules

- Never edit `packages/design-tokens/build/` (generated, gitignored).
- Keep WCAG AA contrast (4.5:1 body text) for both light and dark.
- `base-theme.ts` token extraction must stay generic; brand decisions live in the JSON files.
