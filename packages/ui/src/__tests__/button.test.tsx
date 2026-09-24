import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { Button } from '../components/button';
import { render } from './utils/test-utils';

describe('Button', () => {
  it('should render with text content', () => {
    render(<Button>Click me</Button>);
    expect(screen.getByRole('button', { name: /click me/i })).toBeInTheDocument();
  });

  it('should call onClick when clicked', async () => {
    const handleClick = vi.fn();
    const user = userEvent.setup();

    render(<Button onClick={handleClick}>Click me</Button>);

    const button = screen.getByRole('button', { name: /click me/i });
    await user.click(button);

    expect(handleClick).toHaveBeenCalledTimes(1);
  });

  it('should be disabled when disabled prop is true', () => {
    render(<Button disabled>Disabled Button</Button>);

    const button = screen.getByRole('button', { name: /disabled button/i });
    expect(button).toBeDisabled();
  });

  it('should accept custom className', () => {
    const { container } = render(<Button className="custom-class">Styled Button</Button>);
    expect(container.querySelector('.custom-class')).toBeInTheDocument();
  });

  it('should render with different color schemes', () => {
    const { rerender } = render(<Button colorPalette="blue">Blue Button</Button>);
    expect(screen.getByRole('button')).toBeInTheDocument();

    rerender(<Button colorPalette="red">Red Button</Button>);
    expect(screen.getByRole('button')).toBeInTheDocument();
  });
});
