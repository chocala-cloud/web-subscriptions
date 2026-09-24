'use client';

import { ChakraProvider, type ChakraProviderProps, Toast, Toaster } from '@chakra-ui/react';
import { getTenantTheme, type TenantId } from '../theme/tenant-themes';
import { toaster } from '../utils/toast';
import { ColorModeProvider, type ColorModeProviderProps } from './color-mode-provider';

export interface UIProviderProps {
  children: React.ReactNode;
  tenantId?: TenantId | null;
  colorMode?: ColorModeProviderProps;
  chakraProps?: Omit<ChakraProviderProps, 'children' | 'value'>;
}

export function UIProvider({ children, tenantId, colorMode, chakraProps }: UIProviderProps) {
  const theme = getTenantTheme(tenantId);

  return (
    <ChakraProvider value={theme} {...chakraProps}>
      <ColorModeProvider {...colorMode}>
        <Toaster toaster={toaster}>
          {(toast) => (
            <Toast.Root>
              {toast.type === 'loading' ? <Toast.Indicator /> : <Toast.CloseTrigger />}
              {toast.title && <Toast.Title>{toast.title}</Toast.Title>}
              {toast.description && <Toast.Description>{toast.description}</Toast.Description>}
            </Toast.Root>
          )}
        </Toaster>
        {children}
      </ColorModeProvider>
    </ChakraProvider>
  );
}
