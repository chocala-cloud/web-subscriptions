import { createSystem, defaultConfig, defineConfig } from '@chakra-ui/react';
import { tokens } from '@repo/design-tokens';

interface TokenLeaf {
  value: string;
}
interface TokenTree {
  [key: string]: TokenLeaf | TokenTree;
}

const isLeaf = (node: unknown): node is { value: string | number } =>
  typeof node === 'object' && node !== null && 'value' in node;

const toChakraTokens = (group: unknown): TokenTree => {
  const result: TokenTree = {};
  if (typeof group !== 'object' || group === null) return result;

  for (const [key, node] of Object.entries(group)) {
    if (isLeaf(node)) {
      result[key] = { value: String(node.value) };
    } else if (typeof node === 'object' && node !== null) {
      result[key] = toChakraTokens(node);
    }
  }
  return result;
};

const { primitives, semantic } = tokens as {
  primitives?: Record<string, unknown>;
  semantic?: Record<string, unknown>;
};

export const themeConfig = defineConfig({
  theme: {
    tokens: {
      colors: { ...toChakraTokens(primitives?.colors), ...toChakraTokens(semantic?.colors) },
      spacing: toChakraTokens(primitives?.spacing),
      radii: toChakraTokens(primitives?.radii),
      fontSizes: toChakraTokens(primitives?.fontSizes),
      fontWeights: toChakraTokens(primitives?.fontWeights),
      lineHeights: toChakraTokens(primitives?.lineHeights),
      shadows: toChakraTokens(primitives?.shadows),
      fonts: toChakraTokens(primitives?.fonts),
    },
    semanticTokens: {
      colors: {
        'bg.canvas': {
          value: { base: '{colors.white}', _dark: '{colors.gray.950}' },
        },
        'bg.surface': {
          value: { base: '{colors.slate.50}', _dark: '{colors.gray.900}' },
        },
        'bg.muted': {
          value: { base: '{colors.slate.100}', _dark: '{colors.gray.800}' },
        },

        'fg.default': {
          value: { base: '{colors.black}', _dark: '{colors.gray.50}' },
        },
        'fg.muted': {
          value: { base: '{colors.slate.600}', _dark: '{colors.gray.400}' },
        },
        'fg.subtle': {
          value: { base: '{colors.slate.400}', _dark: '{colors.gray.500}' },
        },

        'border.default': {
          value: { base: '{colors.slate.200}', _dark: '{colors.gray.800}' },
        },
        'border.subtle': {
          value: { base: '{colors.slate.50}', _dark: '{colors.gray.900}' },
        },
        'border.muted': {
          value: { base: '{colors.slate.100}', _dark: '{colors.gray.700}' },
        },
      },
    },
    breakpoints: {
      sm: '640px',
      md: '768px',
      lg: '1024px',
      xl: '1280px',
      '2xl': '1536px',
    },
  },
});

export const baseTheme = createSystem(defaultConfig, themeConfig);

export type BaseTheme = typeof baseTheme;
