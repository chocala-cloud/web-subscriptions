// @vitest-environment node
import { Box, ChakraProvider, defaultSystem } from '@chakra-ui/react';
import type { ReactNode } from 'react';
import { renderToString } from 'react-dom/server';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { StyleRegistry } from '../../providers/style-registry';

const inserted = vi.hoisted(() => ({ callbacks: [] as (() => ReactNode)[] }));

vi.mock('next/navigation', () => ({
  useServerInsertedHTML: (callback: () => ReactNode) => {
    inserted.callbacks.push(callback);
  },
}));

function renderAsTheServer(): { html: string; flush: () => ReactNode } {
  const html = renderToString(
    <StyleRegistry>
      <ChakraProvider value={defaultSystem}>
        <Box color="tomato">hola</Box>
      </ChakraProvider>
    </StyleRegistry>
  );
  const flush = inserted.callbacks.at(-1);
  if (!flush) {
    throw new Error('StyleRegistry did not register with Next');
  }
  return { html, flush };
}

describe('StyleRegistry on the server', () => {
  beforeEach(() => {
    inserted.callbacks.length = 0;
  });

  it('leaves no <style> in the markup React hydrates', () => {
    const { html } = renderAsTheServer();

    expect(html).toContain('hola');
    expect(html).not.toContain('<style');
  });

  it("hands the styles to Next's head, the global ones first, as Emotion's client adopts them", () => {
    const { flush } = renderAsTheServer();
    const head = renderToString(flush());

    expect(head).toMatch(/^<style data-emotion="css-global [a-z0-9]+">/);
    expect(head).toMatch(/<style data-emotion="css [a-z0-9 ]+">[^<]*color:tomato/);
    expect(head.indexOf('css-global')).toBeLessThan(head.indexOf('data-emotion="css '));
  });

  it('sends each style once, however many times Next flushes', () => {
    const { flush } = renderAsTheServer();
    flush();

    expect(flush()).toBeNull();
  });
});
