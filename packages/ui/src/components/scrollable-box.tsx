import type { SystemStyleObject } from '@chakra-ui/react';
import { Box, type BoxProps } from '@chakra-ui/react';
import { scrollbarStyles } from '../styles/scrollbar';

export interface ScrollableBoxProps extends Omit<BoxProps, 'overflow'> {
  children: React.ReactNode;
  css?: SystemStyleObject;
}

export function ScrollableBox({ children, css, ...props }: ScrollableBoxProps) {
  return (
    <Box
      overflow="auto"
      css={{
        ...scrollbarStyles,
        ...css,
      }}
      {...props}
    >
      {children}
    </Box>
  );
}
