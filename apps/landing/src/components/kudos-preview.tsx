import { Box, Text, VStack } from '@repo/ui';

const SAMPLE_KUDOS = [
  {
    from: 'Ana',
    to: 'Luis',
    value: 'Ownership',
    message: 'You shipped Friday’s release on your own.',
    palette: 'accent',
  },
  {
    from: 'Marta',
    to: 'Diego',
    value: 'Customer first',
    message: 'That call saved the account.',
    palette: 'primary',
  },
  {
    from: 'Leo',
    to: 'Sofía',
    value: 'Teamwork',
    message: 'Thanks for unblocking all of us.',
    palette: 'secondary',
  },
] as const;

export function KudosPreview() {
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
      {SAMPLE_KUDOS.map((kudo, index) => (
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
          <Text fontSize="xs" fontWeight="semibold" color={`${kudo.palette}.fg`}>
            {kudo.from} → {kudo.to} · {kudo.value}
          </Text>
          <Text mt={2} fontSize="sm" color="fg.default">
            {kudo.message}
          </Text>
          <Text mt={3} fontSize="xs" color="fg.muted">
            🙌 chócala
          </Text>
        </Box>
      ))}
    </VStack>
  );
}
