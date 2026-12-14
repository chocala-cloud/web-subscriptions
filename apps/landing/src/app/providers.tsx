'use client';

import { UIProvider } from '@repo/ui';
import { StyleRegistry } from '@repo/ui/next';
import type { ReactNode } from 'react';

interface ProvidersProps {
  children: ReactNode;
}

export function Providers({ children }: ProvidersProps) {
  return (
    <StyleRegistry>
      <UIProvider colorMode={{ forcedColorMode: 'light' }}>{children}</UIProvider>
    </StyleRegistry>
  );
}
