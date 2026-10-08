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
          value: { base: '{colors.minion.50}', _dark: '{colors.denim.950}' },
        },
        'bg.surface': {
          value: { base: '{colors.white}', _dark: '{colors.denim.900}' },
        },
        'bg.muted': {
          value: { base: '{colors.goggle.50}', _dark: '{colors.denim.800}' },
        },

        'fg.default': {
          value: { base: '{colors.denim.950}', _dark: '{colors.minion.50}' },
        },
        'fg.muted': {
          value: { base: '{colors.goggle.800}', _dark: '{colors.goggle.200}' },
        },
        'fg.subtle': {
          value: { base: '{colors.goggle.600}', _dark: '{colors.goggle.400}' },
        },

        'border.default': {
          value: { base: '{colors.goggle.100}', _dark: '{colors.denim.800}' },
        },
        'border.subtle': {
          value: { base: '{colors.goggle.50}', _dark: '{colors.denim.900}' },
        },
        'border.muted': {
          value: { base: '{colors.goggle.100}', _dark: '{colors.denim.700}' },
        },

        primary: {
          solid: {
            value: { base: '{colors.denim.600}', _dark: '{colors.denim.300}' },
          },
          contrast: {
            value: { base: '{colors.white}', _dark: '{colors.denim.950}' },
          },
          fg: {
            value: { base: '{colors.denim.700}', _dark: '{colors.denim.300}' },
          },
          muted: {
            value: { base: '{colors.denim.100}', _dark: '{colors.denim.800}' },
          },
          subtle: {
            value: { base: '{colors.denim.50}', _dark: '{colors.denim.900}' },
          },
          emphasized: {
            value: { base: '{colors.denim.200}', _dark: '{colors.denim.700}' },
          },
          focusRing: {
            value: { base: '{colors.denim.500}', _dark: '{colors.denim.300}' },
          },
        },
        secondary: {
          solid: {
            value: { base: '{colors.goggle.700}', _dark: '{colors.goggle.300}' },
          },
          contrast: {
            value: { base: '{colors.white}', _dark: '{colors.denim.950}' },
          },
          fg: {
            value: { base: '{colors.goggle.800}', _dark: '{colors.goggle.200}' },
          },
          muted: {
            value: { base: '{colors.goggle.100}', _dark: '{colors.goggle.800}' },
          },
          subtle: {
            value: { base: '{colors.goggle.50}', _dark: '{colors.goggle.900}' },
          },
          emphasized: {
            value: { base: '{colors.goggle.200}', _dark: '{colors.goggle.700}' },
          },
          focusRing: {
            value: { base: '{colors.goggle.500}', _dark: '{colors.goggle.400}' },
          },
        },
        accent: {
          solid: {
            value: { base: '{colors.minion.400}', _dark: '{colors.minion.400}' },
          },
          contrast: {
            value: { base: '{colors.denim.950}', _dark: '{colors.denim.950}' },
          },
          fg: {
            value: { base: '{colors.minion.900}', _dark: '{colors.minion.200}' },
          },
          muted: {
            value: { base: '{colors.minion.100}', _dark: '{colors.minion.900}' },
          },
          subtle: {
            value: { base: '{colors.minion.100}', _dark: '{colors.minion.950}' },
          },
          emphasized: {
            value: { base: '{colors.minion.200}', _dark: '{colors.minion.800}' },
          },
          focusRing: {
            value: { base: '{colors.minion.500}', _dark: '{colors.minion.400}' },
          },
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
