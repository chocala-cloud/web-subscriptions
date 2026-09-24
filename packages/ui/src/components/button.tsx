'use client';

import type { ButtonProps as ChakraButtonProps } from '@chakra-ui/react';
import { Button as ChakraButton } from '@chakra-ui/react';

export interface ButtonProps extends ChakraButtonProps {
  children: React.ReactNode;
  variant?: 'solid' | 'outline' | 'ghost' | 'subtle';
  colorScheme?: 'primary' | 'secondary' | 'success' | 'error' | 'gray';
}

export function Button({
  children,
  colorScheme = 'primary',
  variant = 'solid',
  ...props
}: ButtonProps) {
  return (
    <ChakraButton colorPalette={colorScheme} variant={variant} {...props}>
      {children}
    </ChakraButton>
  );
}
