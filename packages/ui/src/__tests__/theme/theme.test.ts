import { describe, expect, it } from 'vitest';
import { baseTheme } from '../../theme/base-theme';
import { availableTenants, getTenantTheme } from '../../theme/tenant-themes';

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
    for (const palette of ['primary', 'secondary', 'accent']) {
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

  it('has no tenants registered (single brand)', () => {
    expect(availableTenants).toEqual([]);
  });
});
