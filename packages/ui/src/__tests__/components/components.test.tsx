import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { Alert } from '../../components/alert';
import { Card, CardBody, CardFooter, CardHeader } from '../../components/card';
import { ColorModeToggle } from '../../components/color-mode-toggle';
import { Header } from '../../components/header';
import { CheckIcon } from '../../components/icons';
import { Input } from '../../components/input';
import { HStack, PageContainer, ResponsiveGrid, Section, VStack } from '../../components/layout';
import { ScrollableBox } from '../../components/scrollable-box';
import { Tooltip } from '../../components/ui/tooltip';
import { render, screen } from '../test-utils';

describe('Alert', () => {
  it('renders the message with the error icon', () => {
    const { container } = render(<Alert message="Something failed" />);

    expect(screen.getByText('Something failed')).toBeInTheDocument();
    expect(container.querySelector('svg')).toBeInTheDocument();
  });
});

describe('Header', () => {
  it('renders logo and actions inside a banner', () => {
    render(<Header logo={<span>Brand</span>} actions={<button type="button">Menu</button>} />);

    expect(screen.getByRole('banner')).toBeInTheDocument();
    expect(screen.getByText('Brand')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Menu' })).toBeInTheDocument();
  });

  it('omits the actions container when there are no actions', () => {
    render(<Header logo={<span>Brand</span>} />);

    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });
});

describe('Input', () => {
  it('renders a bare input without decorations', () => {
    render(<Input placeholder="Email" />);

    expect(screen.getByPlaceholderText('Email')).toBeInTheDocument();
  });

  it('renders label, required marker and helper text', () => {
    render(<Input label="Email" required helperText="We never share it" />);

    expect(screen.getByText('Email')).toBeInTheDocument();
    expect(screen.getByText('*')).toBeInTheDocument();
    expect(screen.getByText('We never share it')).toBeInTheDocument();
  });

  it('shows the error instead of the helper text', () => {
    render(<Input helperText="Helper" error="Required" />);

    expect(screen.getByText('Required')).toBeInTheDocument();
    expect(screen.queryByText('Helper')).not.toBeInTheDocument();
  });
});

describe('Layout', () => {
  it('renders every layout primitive', () => {
    render(
      <PageContainer size="md">
        <Section variant="muted">
          <VStack>
            <HStack>
              <span>row</span>
            </HStack>
          </VStack>
          <ResponsiveGrid columns={{ base: 1, sm: 2, md: 3, lg: 4, xl: 5 }}>
            <span>cell</span>
          </ResponsiveGrid>
        </Section>
      </PageContainer>
    );

    expect(screen.getByText('row')).toBeInTheDocument();
    expect(screen.getByText('cell')).toBeInTheDocument();
  });

  it('uses defaults', () => {
    render(
      <PageContainer>
        <Section>
          <ResponsiveGrid>
            <span>default</span>
          </ResponsiveGrid>
        </Section>
      </PageContainer>
    );

    expect(screen.getByText('default')).toBeInTheDocument();
  });
});

describe('Card composition', () => {
  it('renders header, body and footer', () => {
    render(
      <Card>
        <CardHeader>Head</CardHeader>
        <CardBody>Body</CardBody>
        <CardFooter>Foot</CardFooter>
      </Card>
    );

    for (const text of ['Head', 'Body', 'Foot']) {
      expect(screen.getByText(text)).toBeInTheDocument();
    }
  });
});

describe('ScrollableBox', () => {
  it('renders children', () => {
    render(<ScrollableBox h="100px">Long content</ScrollableBox>);

    expect(screen.getByText('Long content')).toBeInTheDocument();
  });
});

describe('CheckIcon', () => {
  it('renders an svg with the given size', () => {
    const { container } = render(<CheckIcon size={16} />);

    expect(container.querySelector('svg')).toHaveAttribute('width', '16');
  });
});

describe('Tooltip', () => {
  it('returns the trigger untouched when disabled', () => {
    render(
      <Tooltip content="Hint" disabled>
        <button type="button">Trigger</button>
      </Tooltip>
    );

    expect(screen.getByRole('button', { name: 'Trigger' })).toBeInTheDocument();
  });

  it('renders the trigger when enabled', () => {
    render(
      <Tooltip content="Hint" showArrow>
        <button type="button">Trigger</button>
      </Tooltip>
    );

    expect(screen.getByRole('button', { name: 'Trigger' })).toBeInTheDocument();
  });
});

describe('ColorModeToggle', () => {
  it('has an accessible name and toggles the color mode class', async () => {
    const user = userEvent.setup();
    render(<ColorModeToggle />);

    const button = await screen.findByRole('button', { name: 'Toggle color mode' });
    const before = document.documentElement.classList.contains('dark');
    await user.click(button);

    expect(document.documentElement.classList.contains('dark')).toBe(!before);
  });
});
