'use client';

import type { InputProps as ChakraInputProps } from '@chakra-ui/react';
import { Box, Input as ChakraInput, Text } from '@chakra-ui/react';

export interface InputProps extends ChakraInputProps {
  label?: string;
  helperText?: string;
  error?: string;
  required?: boolean;
}

export function Input({ label, helperText, error, required, ...props }: InputProps) {
  if (label || helperText || error) {
    return (
      <Box>
        {label && (
          <Text as="label" fontSize="sm" fontWeight="medium" mb={2} display="block">
            {label}
            {required && (
              <Text as="span" color="text.fg_error" ml={1}>
                *
              </Text>
            )}
          </Text>
        )}
        <ChakraInput {...props} />
        {helperText && !error && (
          <Text fontSize="sm" color="fg.muted" mt={2}>
            {helperText}
          </Text>
        )}
        {error && (
          <Text fontSize="sm" color="text.fg_error" mt={2}>
            {error}
          </Text>
        )}
      </Box>
    );
  }

  return <ChakraInput {...props} />;
}
