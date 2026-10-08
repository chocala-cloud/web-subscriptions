'use client';

import { UIProvider } from '@repo/ui';
import type { ReactNode } from 'react';

interface ProvidersProps {
  children: ReactNode;
}

export function Providers({ children }: ProvidersProps) {
  return <UIProvider colorMode={{ forcedColorMode: 'light' }}>{children}</UIProvider>;
}
