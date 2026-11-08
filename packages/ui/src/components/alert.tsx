'use client';

import { Box, Flex, Text } from '@chakra-ui/react';
import { LuCircleAlert } from 'react-icons/lu';

export interface AlertProps {
  message: string;
  type?: 'error';
}

export function Alert({ message, type = 'error' }: AlertProps) {
  return (
    <Box
      w="full"
      bg="bg.panel"
      borderRadius="lg"
      p={4}
      boxShadow="0px 0px 1px 0px rgba(24, 24, 27, 0.3), 0px 16px 24px 0px rgba(24, 24, 27, 0.1)"
    >
      <Flex gap={3} alignItems="start">
        {type === 'error' && (
          <Box color="text.fg_error" flexShrink={0}>
            <LuCircleAlert size={20} />
          </Box>
        )}
        <Text fontSize="sm" lineHeight="20px" color="text.fg" flex="1">
          {message}
        </Text>
      </Flex>
    </Box>
  );
}
