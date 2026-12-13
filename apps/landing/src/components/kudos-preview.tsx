import { Box, BrandMark, HStack, Text, VStack } from '@repo/ui';
import type { SampleKudo } from '@/i18n/dictionary';

const PALETTES = ['accent', 'primary', 'secondary'] as const;

interface KudosPreviewProps {
  kudos: readonly SampleKudo[];
}

export function KudosPreview({ kudos }: KudosPreviewProps) {
  return (
    <VStack
      aria-hidden
      display={{ base: 'none', lg: 'flex' }}
      flex="1"
      justifyContent="center"
      alignItems="center"
      gap={5}
      p={10}
      bg="accent.solid"
      borderRadius="2xl"
    >
      {kudos.map((kudo, index) => (
        <Box
          key={kudo.from}
          w="full"
          maxW="sm"
          p={5}
          borderRadius="xl"
          bg="bg.surface"
          shadow="md"
          transform={`rotate(${(index - 1) * 2}deg)`}
        >
          <Text
            fontSize="xs"
            fontWeight="semibold"
            color={`${PALETTES[index % PALETTES.length] ?? 'primary'}.fg`}
          >
            {kudo.from} → {kudo.to} · {kudo.value}
          </Text>
          <Text mt={2} fontSize="sm" color="fg.default">
            {kudo.message}
          </Text>
          <HStack mt={3} gap={1.5} color="fg.muted">
            <BrandMark size={12} />
            <Text fontSize="xs">chócala</Text>
          </HStack>
        </Box>
      ))}
    </VStack>
  );
}
