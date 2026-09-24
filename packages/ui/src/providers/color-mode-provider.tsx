'use client';

import type { ReactNode } from 'react';
import { ColorModeProvider as NextThemesColorModeProvider } from '../components/ui/color-mode';

export interface ColorModeProviderProps {
  children?: ReactNode;
  defaultColorMode?: 'light' | 'dark' | 'system';
  forcedColorMode?: 'light' | 'dark';
}

export function ColorModeProvider({
  children,
  defaultColorMode = 'system',
  forcedColorMode,
}: ColorModeProviderProps) {
  return (
    <NextThemesColorModeProvider
      defaultTheme={defaultColorMode}
      enableSystem={defaultColorMode === 'system'}
      {...(forcedColorMode ? { forcedTheme: forcedColorMode } : {})}
    >
      {children}
    </NextThemesColorModeProvider>
  );
}
