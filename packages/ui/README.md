# @repo/ui

Component library on **Chakra UI v3**, themed from `@repo/design-tokens`.

## Entry points

| Import | Contents | Runtime |
|---|---|---|
| `@repo/ui` | Components, providers, toast helpers, re-exported Chakra primitives | Client module (`'use client'` at the top of `src/index.ts`) - safe to render from Server Components |
| `@repo/ui/theme` | `theme`, `themeConfig`, tenant helpers | Server-safe (no React) |
| `@repo/ui/brand` | `BrandIcon` (favicon markup for `next/og`), `BRAND_COLORS` (from the tokens), the mark's SVG paths | Server-safe (no `'use client'`): import it from `icon.tsx` / `opengraph-image.tsx` |

## Setup in a Next.js app

```tsx
// app/providers.tsx
'use client';
import { UIProvider } from '@repo/ui';

export function Providers({ children }: { children: React.ReactNode }) {
  return <UIProvider>{children}</UIProvider>;
}
```

`<html suppressHydrationWarning>` is required in the root layout (color mode class is set on `<html>`).

`UIProvider` props:

| Prop | Default | Purpose |
|---|---|---|
| `tenantId` | – | Tenant theme (falls back to base theme). See `src/theme/tenant-themes.ts` |
| `colorMode` | `{ defaultColorMode: 'system' }` | `defaultColorMode`, `forcedColorMode` |
| `chakraProps` | – | Extra `ChakraProvider` props |

## Components

| Component | Notes |
|---|---|
| `Button` | Chakra button; supports `asChild` for links |
| `Card`, `CardHeader`, `CardBody`, `CardFooter` | Surface container |
| `Input` | Optional `label`, `helperText`, `error`, `required` |
| `Alert` | Error message block |
| `Header` | Fixed top bar: `logo` (required) + `actions` |
| `PageContainer`, `Section`, `VStack`, `HStack`, `ResponsiveGrid` | Layout primitives |
| `ScrollableBox` | Box with themed scrollbar |
| `BrandMark` | The high-five logo; `size` is its height, colour from `currentColor` |
| `Tooltip`, `ColorModeToggle`, `CheckIcon` | Utilities |
| `useColorMode`, `useColorModeValue` | Read or toggle the color mode from any client component |
| `showSuccessToast`, `showErrorToast`, ... | Toasts (rendered by `UIProvider`) |

Chakra primitives (`Box`, `Flex`, `Heading`, `Text`, `Link`, `Container`...) are re-exported, so apps import everything from `@repo/ui`.

## Theming

- Tokens and palette: see `packages/design-tokens/README.md`.
- Semantic tokens used by components (`bg.canvas`, `fg.default`, `border.default`...): `src/theme/base-theme.ts`.
- Tenants: `src/theme/tenant-themes.ts` (none registered - single brand).

## Development

```bash
pnpm --filter @repo/ui test           # Vitest + Testing Library
pnpm --filter @repo/ui test:coverage  # 80% threshold
pnpm --filter @repo/ui storybook      # http://localhost:6006
```

Conventions:
- One component per file in `src/components/`, exported from `src/index.ts`.
- Tests in `src/__tests__/`, in folders that mirror `src/` (`__tests__/components/button.test.tsx`), rendered
  with `render` from `src/__tests__/test-utils` (wraps `UIProvider`).
- Stories in `src/components/__stories__/`.
