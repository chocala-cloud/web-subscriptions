# @repo/ui

Component library on **Chakra UI v3**, themed from `@repo/design-tokens`.

## Entry points

| Import | Contents | Runtime |
|---|---|---|
| `@repo/ui` | Components, providers, toast helpers, re-exported Chakra primitives | Client module (`'use client'` at the top of `src/index.ts`) - safe to render from Server Components |
| `@repo/ui/theme` | `theme`, `themeConfig`, tenant helpers | Server-safe (no React) |
| `@repo/ui/brand` | `BrandIcon` (favicon markup for `next/og`), `BRAND_COLORS` (from the tokens), the mark's SVG paths | Server-safe (no `'use client'`): import it from `icon.tsx` / `opengraph-image.tsx` |
| `@repo/ui/next` | `StyleRegistry` | Next.js only (`next` is an optional peer): the main entry and Storybook never load it |

## Brand assets

The mark has three cuts. `BRAND_MARK` is the one in the UI (header, kudo signature). `BRAND_MARK_BOLD` is used for the app icons and the Open Graph image. `BRAND_MARK_SMALL` keeps the two hands, drops the sparks and thickens the strokes, so the mark still reads at 16 to 32 px.

Each app builds its icons from `BrandIcon`:

| File | What it serves |
|---|---|
| `app/favicon.ico` | 16, 32 and 48 px for crawlers and old browsers. A static file: rebuild it if the mark changes |
| `app/icon.tsx` | `/icon`, 96 px, for Google (a square larger than 48 px) |
| `app/icon1.tsx` | `/icon1`, 32 px in the small cut, for the browser tab |
| `app/apple-icon.tsx` | 180 px square: iOS rounds the corners itself |
| `app/icons/{192,512,maskable}/route.tsx` + `app/manifest.ts` | `INSTALL_ICONS`: 192 and 512 px, plus a maskable 512 px with the mark inside Android's safe zone |

Every icon is rendered at build time. That is why the tab icon is a second numbered file: with `generateImageMetadata`, Next 15 renders `/icon/<id>` on every request. The install icons are one folder each, not `icons/[name]`, because the subscriptions app allows no dynamic route segment (`architecture/analytics.test.ts`).

Inter is self-hosted through `@fontsource/inter` in each app's root layout, so the `chócala` wordmark looks the same on every system. The landing's Open Graph image reads a `.woff` copy from `apps/landing/assets/fonts`, because `next/og` can't read `.woff2`.

## Setup in a Next.js app

```tsx
// app/providers.tsx
'use client';
import { UIProvider } from '@repo/ui';
import { StyleRegistry } from '@repo/ui/next';

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <StyleRegistry>
      <UIProvider>{children}</UIProvider>
    </StyleRegistry>
  );
}
```

`<html suppressHydrationWarning>` is required in the root layout (color mode class is set on `<html>`).

`StyleRegistry` sends Chakra's styles (Emotion) to the `<head>` through Next's `useServerInsertedHTML`. Without it, Emotion renders each `<style>` inline in the `<body>`, beside its component: in production the client moves them to the `<head>` before hydrating, but in `next dev` (Turbopack) it moves them too late, React finds a `<style>` where it expects the color-mode `<script>`, and it throws the server's HTML away with a hydration error on every full page load. That first mismatch also hides any later one in development. It is MUI's App Router pattern: the cache runs in `compat` mode, so the server keeps each rule instead of rendering it, and the tags carry the `data-emotion` names Emotion's client adopts instead of inserting the rules again.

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
