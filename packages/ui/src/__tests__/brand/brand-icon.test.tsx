import { tokens } from '@repo/design-tokens';
import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { BRAND_COLORS, BRAND_MARK_BOLD, BRAND_MARK_SMALL, BrandIcon } from '../../brand';

const { colors } = tokens.primitives;

describe('BrandIcon', () => {
  it('takes its colours from the design tokens', () => {
    expect(BRAND_COLORS).toEqual({
      background: colors.minion['500'].value,
      foreground: colors.denim['900'].value,
      canvas: colors.minion['50'].value,
    });
  });

  it('draws the bold mark on the brand background', () => {
    const { container } = render(<BrandIcon size={100} />);
    const tile = container.firstElementChild as HTMLElement;

    expect(tile.style.borderRadius).toBe('0px');
    expect(container.querySelector('path')).toHaveAttribute('d', BRAND_MARK_BOLD.path);
    expect(container.querySelector('path')).toHaveAttribute('fill', BRAND_COLORS.foreground);
    expect(container.querySelector('svg')).toHaveAttribute('width', '84');
  });

  it('rounds the corners when asked', () => {
    const { container } = render(<BrandIcon size={100} rounded />);

    expect((container.firstElementChild as HTMLElement).style.borderRadius).toBe('20px');
  });

  it('draws the thickened hands without sparks for small favicons', () => {
    const { container } = render(<BrandIcon size={100} variant="small" />);

    expect(container.querySelector('path')).toHaveAttribute('d', BRAND_MARK_SMALL.path);
    expect(container.querySelector('svg')).toHaveAttribute('width', '96');
  });

  it('keeps the maskable mark inside the safe zone', () => {
    const { container } = render(<BrandIcon size={100} variant="maskable" />);

    expect(container.querySelector('path')).toHaveAttribute('d', BRAND_MARK_BOLD.path);
    expect(container.querySelector('svg')).toHaveAttribute('width', '60');
  });
});
