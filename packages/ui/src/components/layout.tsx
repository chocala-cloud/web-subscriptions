'use client';

import { Box, type BoxProps, Container, Grid } from '@chakra-ui/react';

export interface PageContainerProps extends BoxProps {
  children: React.ReactNode;
  size?: 'sm' | 'md' | 'lg' | 'xl' | 'full';
}

export function PageContainer({ children, size = 'xl', ...props }: PageContainerProps) {
  const maxW = {
    sm: '640px',
    md: '768px',
    lg: '1024px',
    xl: '1280px',
    full: '100%',
  }[size];

  return (
    <Container maxW={maxW} px={{ base: 4, md: 6 }} {...props}>
      {children}
    </Container>
  );
}

export interface VStackProps extends BoxProps {
  children: React.ReactNode;
  gap?: number | string;
}

export function VStack({ children, gap = 4, ...props }: VStackProps) {
  return (
    <Box display="flex" flexDirection="column" gap={gap} {...props}>
      {children}
    </Box>
  );
}

export interface HStackProps extends BoxProps {
  children: React.ReactNode;
  gap?: number | string;
}

export function HStack({ children, gap = 4, ...props }: HStackProps) {
  return (
    <Box display="flex" flexDirection="row" gap={gap} {...props}>
      {children}
    </Box>
  );
}

export interface ResponsiveGridProps extends BoxProps {
  children: React.ReactNode;
  columns?: { base?: number; sm?: number; md?: number; lg?: number; xl?: number };
  gap?: number | string;
}

export function ResponsiveGrid({
  children,
  columns = { base: 1, md: 2, lg: 3 },
  gap = 4,
  ...props
}: ResponsiveGridProps) {
  return (
    <Grid
      templateColumns={{
        base: `repeat(${columns.base || 1}, 1fr)`,
        sm: columns.sm ? `repeat(${columns.sm}, 1fr)` : undefined,
        md: columns.md ? `repeat(${columns.md}, 1fr)` : undefined,
        lg: columns.lg ? `repeat(${columns.lg}, 1fr)` : undefined,
        xl: columns.xl ? `repeat(${columns.xl}, 1fr)` : undefined,
      }}
      gap={gap}
      {...props}
    >
      {children}
    </Grid>
  );
}

export interface SectionProps extends BoxProps {
  children: React.ReactNode;
  variant?: 'default' | 'subtle' | 'muted';
}

export function Section({ children, variant = 'default', ...props }: SectionProps) {
  const bg = {
    default: 'bg.canvas',
    subtle: 'bg.surface',
    muted: 'bg.muted',
  }[variant];

  return (
    <Box as="section" bg={bg} py={{ base: 8, md: 12 }} {...props}>
      {children}
    </Box>
  );
}
