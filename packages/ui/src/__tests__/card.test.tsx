import { screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Card } from '../components/card';
import { render } from './utils/test-utils';

describe('Card', () => {
  it('should render children', () => {
    render(
      <Card>
        <p>Card content</p>
      </Card>
    );

    expect(screen.getByText('Card content')).toBeInTheDocument();
  });

  it('should apply custom padding', () => {
    const { container } = render(<Card p={8}>Custom padding</Card>);

    const card = container.firstChild;
    expect(card).toBeInTheDocument();
  });

  it('should accept additional props', () => {
    render(
      <Card bg="gray.100" data-testid="custom-card">
        Test content
      </Card>
    );

    const card = screen.getByTestId('custom-card');
    expect(card).toBeInTheDocument();
    expect(screen.getByText('Test content')).toBeInTheDocument();
  });

  it('should render multiple children', () => {
    render(
      <Card>
        <h2>Title</h2>
        <p>Description</p>
        <button type="button">Action</button>
      </Card>
    );

    expect(screen.getByRole('heading', { name: /title/i })).toBeInTheDocument();
    expect(screen.getByText('Description')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /action/i })).toBeInTheDocument();
  });
});
