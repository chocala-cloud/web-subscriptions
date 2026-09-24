'use client';

import type { BoxProps } from '@chakra-ui/react';
import { Box } from '@chakra-ui/react';

export interface CardProps extends BoxProps {
  children: React.ReactNode;
  variant?: 'elevated' | 'outline' | 'filled' | 'ghost';
}

export function Card({ children, variant = 'elevated', ...props }: CardProps) {
  const variantStyles = {
    elevated: {
      bg: 'bg.surface',
      borderWidth: '0',
      shadow: 'md',
    },
    outline: {
      bg: 'bg.canvas',
      borderWidth: '1px',
      borderColor: 'border.default',
      shadow: 'none',
    },
    filled: {
      bg: 'bg.muted',
      borderWidth: '0',
      shadow: 'none',
    },
    ghost: {
      bg: 'transparent',
      borderWidth: '0',
      shadow: 'none',
    },
  }[variant];

  return (
    <Box borderRadius="lg" p={6} {...variantStyles} {...props}>
      {children}
    </Box>
  );
}

export interface CardHeaderProps extends BoxProps {
  children: React.ReactNode;
}

export function CardHeader({ children, ...props }: CardHeaderProps) {
  return (
    <Box mb={4} {...props}>
      {children}
    </Box>
  );
}

export interface CardBodyProps extends BoxProps {
  children: React.ReactNode;
}

export function CardBody({ children, ...props }: CardBodyProps) {
  return <Box {...props}>{children}</Box>;
}

export interface CardFooterProps extends BoxProps {
  children: React.ReactNode;
}

export function CardFooter({ children, ...props }: CardFooterProps) {
  return (
    <Box mt={4} pt={4} borderTopWidth="1px" borderColor="border.default" {...props}>
      {children}
    </Box>
  );
}
