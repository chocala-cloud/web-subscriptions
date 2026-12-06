import { describe, expect, it } from 'vitest';
import { BrandMark } from '../../../components/icons';
import { render, screen } from '../../test-utils';

describe('BrandMark', () => {
  it('keeps the aspect ratio from the given height', () => {
    const { container } = render(<BrandMark size={28} />);
    const svg = container.querySelector('svg');

    expect(svg).toHaveAttribute('height', '28');
    expect(svg).toHaveAttribute('width', '31');
  });

  it('is decorative without a title', () => {
    const { container } = render(<BrandMark />);

    expect(container.querySelector('svg')).toHaveAttribute('aria-hidden', 'true');
  });

  it('is announced as an image with a title', () => {
    render(<BrandMark title="Chócala" />);

    expect(screen.getByRole('img', { name: 'Chócala' })).toBeInTheDocument();
  });
});
