'use client';

import { Box, Flex, HStack } from '@chakra-ui/react';
import type { ReactNode } from 'react';

export interface HeaderProps {
  logo: ReactNode;
  actions?: ReactNode;
}

export function Header({ logo, actions }: HeaderProps) {
  return (
    <Box
      as="header"
      bg="bg.surface"
      borderBottomWidth="1px"
      borderColor="border.default"
      w="full"
      h="64px"
      px={4}
      display="flex"
      alignItems="center"
      position="fixed"
      top={0}
      left={0}
      right={0}
      zIndex={100}
    >
      <Flex w="full" alignItems="center" gap={4}>
        <Box flex="1">{logo}</Box>
        {actions && <HStack gap={2}>{actions}</HStack>}
      </Flex>
    </Box>
  );
}
