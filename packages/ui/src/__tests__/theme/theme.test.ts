import { describe, expect, it } from 'vitest';
import { baseTheme } from '../../theme/base-theme';
import { availableTenants, getTenantTheme } from '../../theme/tenant-themes';

const findDarkVars = (node: unknown): Record<string, string> | undefined => {
  if (typeof node !== 'object' || node === null) return undefined;
  for (const [key, value] of Object.entries(node)) {
    if (key.startsWith('.dark')) return value as Record<string, string>;
    const found = findDarkVars(value);
    if (found) return found;
  }
  return undefined;
};

const darkVars = () => findDarkVars(baseTheme.getTokenCss()) ?? {};

describe('theme', () => {
  it('builds the base theme from design tokens', () => {
    expect(baseTheme.token('colors.white')).toBeDefined();
  });

  it('falls back to the base theme when the tenant is unknown or missing', () => {
    expect(getTenantTheme('unknown')).toBe(baseTheme);
    expect(getTenantTheme(null)).toBe(baseTheme);
    expect(getTenantTheme()).toBe(baseTheme);
  });

  it('exposes the Chócala palettes used by components', () => {
    for (const palette of ['primary', 'secondary', 'accent', 'error', 'success']) {
      for (const role of [
        'solid',
        'contrast',
        'fg',
        'muted',
        'subtle',
        'emphasized',
        'focusRing',
      ]) {
        expect(baseTheme.token(`colors.${palette}.${role}`), `${palette}.${role}`).toBeDefined();
      }
    }
  });

  it('keeps the brand anchors from the palette', () => {
    expect(baseTheme.token('colors.minion.400')).toBe('#fde75b');
    expect(baseTheme.token('colors.denim.600')).toBe('#2e5fa8');
    expect(baseTheme.token('colors.goggle.400')).toBe('#a7adb2');
  });

  it('gives every semantic color a dark value from dark.json', () => {
    const dark = darkVars();
    expect(dark['--chakra-colors-text-fg']).toBe('#f8fafc');
    expect(dark['--chakra-colors-bg']).toBe('#1f2329');
    expect(dark['--chakra-colors-bg-panel']).toBe('#364963');
    expect(dark['--chakra-colors-bg-field']).toBe('#202c3c');
  });

  it('maps the brand surfaces to the dusk and graphite scales in dark mode', () => {
    const dark = darkVars();
    expect(dark['--chakra-colors-bg-canvas']).toBe('var(--chakra-colors-graphite-950)');
    expect(dark['--chakra-colors-bg-surface']).toBe('var(--chakra-colors-dusk-900)');
  });

  it('has no tenants registered (single brand)', () => {
    expect(availableTenants).toEqual([]);
  });
});
