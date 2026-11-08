import { createSystem, defaultConfig, defineConfig } from '@chakra-ui/react';
import { darkTokens, tokens } from '@repo/design-tokens';

interface TokenLeaf {
  value: string;
}
interface TokenTree {
  [key: string]: TokenLeaf | TokenTree;
}
interface SemanticLeaf {
  value: { base: string; _dark: string };
}
interface SemanticTree {
  [key: string]: SemanticLeaf | SemanticTree;
}

const isLeaf = (node: unknown): node is { value: unknown } =>
  typeof node === 'object' && node !== null && 'value' in node;

const isObject = (node: unknown): node is Record<string, unknown> =>
  typeof node === 'object' && node !== null;

const toChakraTokens = (group: unknown): TokenTree => {
  const result: TokenTree = {};
  if (!isObject(group)) return result;

  for (const [key, node] of Object.entries(group)) {
    if (isLeaf(node)) {
      result[key] = { value: String(node.value) };
    } else if (isObject(node)) {
      result[key] = toChakraTokens(node);
    }
  }
  return result;
};

const darkValue = (node: unknown): string | undefined => {
  if (!(isLeaf(node) && isObject(node.value) && '_dark' in node.value)) return undefined;
  return String(node.value._dark);
};

// A JSON `default` is Chakra's DEFAULT: `bg` paints the body, `border` the default borders
const chakraKey = (key: string) => (key === 'default' ? 'DEFAULT' : key);

const toSemanticTokens = (light: unknown, dark: unknown): SemanticTree => {
  const result: SemanticTree = {};
  if (!isObject(light)) return result;
  const darkGroup = isObject(dark) ? dark : {};

  for (const [key, node] of Object.entries(light)) {
    const darkNode = darkGroup[key];
    if (isLeaf(node)) {
      const base = String(node.value);
      result[chakraKey(key)] = { value: { base, _dark: darkValue(darkNode) ?? base } };
    } else if (isObject(node)) {
      result[key] = toSemanticTokens(node, darkNode);
    }
  }
  return result;
};

const mergeTrees = (target: SemanticTree, source: SemanticTree): SemanticTree => {
  const result: SemanticTree = { ...target };
  for (const [key, node] of Object.entries(source)) {
    const current = result[key];
    result[key] = current && !isLeaf(current) && !isLeaf(node) ? mergeTrees(current, node) : node;
  }
  return result;
};

const pair = (base: string, dark: string): SemanticLeaf => ({
  value: { base: `{colors.${base}}`, _dark: `{colors.${dark}}` },
});

const brandTokens: SemanticTree = {
  bg: {
    canvas: pair('minion.50', 'graphite.950'),
    surface: pair('white', 'dusk.900'),
    header: pair('white', 'dusk.950'),
    muted: pair('goggle.50', 'dusk.800'),
  },
  fg: {
    default: pair('denim.950', 'minion.50'),
    muted: pair('goggle.800', 'goggle.200'),
    subtle: pair('goggle.600', 'goggle.400'),
  },
  border: {
    default: pair('goggle.100', 'dusk.700'),
    subtle: pair('goggle.50', 'dusk.800'),
    muted: pair('goggle.100', 'dusk.600'),
  },
  primary: {
    solid: pair('denim.600', 'denim.300'),
    contrast: pair('white', 'denim.950'),
    fg: pair('denim.700', 'denim.300'),
    muted: pair('denim.100', 'dusk.700'),
    subtle: pair('denim.50', 'dusk.800'),
    emphasized: pair('denim.200', 'dusk.600'),
    focusRing: pair('denim.500', 'denim.300'),
  },
  secondary: {
    solid: pair('goggle.700', 'goggle.300'),
    contrast: pair('white', 'denim.950'),
    fg: pair('goggle.800', 'goggle.200'),
    muted: pair('goggle.100', 'goggle.800'),
    subtle: pair('goggle.50', 'goggle.900'),
    emphasized: pair('goggle.200', 'goggle.700'),
    focusRing: pair('goggle.500', 'goggle.400'),
  },
  accent: {
    solid: pair('minion.400', 'minion.400'),
    contrast: pair('denim.950', 'denim.950'),
    fg: pair('minion.900', 'minion.200'),
    muted: pair('minion.100', 'minion.900'),
    subtle: pair('minion.100', 'minion.950'),
    emphasized: pair('minion.200', 'minion.800'),
    focusRing: pair('minion.500', 'minion.400'),
  },
};

const { primitives, semantic } = tokens as {
  primitives?: Record<string, unknown>;
  semantic?: Record<string, unknown>;
};
const { dark } = darkTokens as { dark?: Record<string, unknown> };

export const themeConfig = defineConfig({
  theme: {
    tokens: {
      colors: toChakraTokens(primitives?.colors),
      spacing: toChakraTokens(primitives?.spacing),
      radii: toChakraTokens(primitives?.radii),
      fontSizes: toChakraTokens(primitives?.fontSizes),
      fontWeights: toChakraTokens(primitives?.fontWeights),
      lineHeights: toChakraTokens(primitives?.lineHeights),
      shadows: toChakraTokens(primitives?.shadows),
      fonts: toChakraTokens(primitives?.fonts),
    },
    semanticTokens: {
      colors: mergeTrees(toSemanticTokens(semantic?.colors, dark?.colors), brandTokens),
    },
    recipes: {
      input: { variants: { variant: { outline: { bg: 'bg.field' } } } },
    },
    slotRecipes: {
      nativeSelect: {
        slots: ['root', 'field', 'indicator'],
        variants: { variant: { outline: { field: { bg: 'bg.field' } } } },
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
