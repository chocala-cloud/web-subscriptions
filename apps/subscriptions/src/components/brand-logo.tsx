import { BrandMark, HStack, Text } from '@repo/ui';

export function BrandLogo() {
  return (
    <HStack gap={2} color="secondary.fg">
      <BrandMark size={28} />
      <Text fontWeight="bold" fontSize="lg" letterSpacing="tight">
        chócala
      </Text>
    </HStack>
  );
}
