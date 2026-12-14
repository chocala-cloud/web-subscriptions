import { Box, ChakraProvider, defaultSystem } from '@chakra-ui/react';
import { render, screen } from '@testing-library/react';
import type { ReactNode } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { StyleRegistry } from '../../providers/style-registry';

const inserted = vi.hoisted(() => ({ callbacks: [] as (() => ReactNode)[] }));

vi.mock('next/navigation', () => ({
  useServerInsertedHTML: (callback: () => ReactNode) => {
    inserted.callbacks.push(callback);
  },
}));

describe('StyleRegistry in the browser', () => {
  it('renders its children styled, with nothing left to hand to Next', () => {
    render(
      <StyleRegistry>
        <ChakraProvider value={defaultSystem}>
          <Box color="tomato">hola</Box>
        </ChakraProvider>
      </StyleRegistry>
    );

    expect(screen.getByText('hola')).toHaveStyle({ color: 'rgb(255, 99, 71)' });
    expect(inserted.callbacks.at(-1)?.()).toBeNull();
  });
});
