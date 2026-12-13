'use client';

import type { Category, Plan, Value } from '@repo/core/catalog';
import { type KindDetailField, kindDetailFields } from '@repo/core/organizations';
import { Box, Field, Grid, Input, NativeSelect, RadioCard, Text, VStack, Wrap } from '@repo/ui';
import { LineIcon, type LineIconName } from '@/components/line-icon';
import type { OrganizationFormTexts } from '@/i18n/dictionary';
import { fill, translateCode } from '@/i18n/fill';

// The design draws the four categories it knows; one the catalogue adds later gets the generic icon
const CATEGORY_ICONS: Readonly<Record<string, LineIconName>> = {
  WORK: 'briefcase',
  SPORTS: 'trophy',
  EDUCATION: 'graduationCap',
  COMMUNITY: 'heart',
};

export interface KindPickerProps {
  categories: Category[];
  // The starting values of the kind picked, from GET /v1/values
  values: Value[];
  freePlan: Plan | null;
  category: string;
  kind: string;
  details: Readonly<Record<string, string>>;
  // Keyed by the question, as details
  detailErrors: Readonly<Record<string, string>>;
  error: string | undefined;
  disabled: boolean;
  texts: OrganizationFormTexts;
  onCategoryChange: (category: string) => void;
  onKindChange: (kind: string) => void;
  onDetailChange: (key: string, value: string) => void;
}

interface DetailFieldProps {
  field: KindDetailField;
  value: string;
  error: string | undefined;
  disabled: boolean;
  texts: OrganizationFormTexts;
  onChange: (value: string) => void;
}

function DetailField({ field, value, error, disabled, texts, onChange }: DetailFieldProps) {
  const { label, placeholder } = texts.details[field.key] ?? { label: field.key, placeholder: '' };

  return (
    <Field.Root disabled={disabled} invalid={error !== undefined}>
      <Field.Label>{label}</Field.Label>
      {field.type === 'text' ? (
        <Input
          name={`kindDetails.${field.key}`}
          value={value}
          maxLength={field.maxLength}
          placeholder={placeholder}
          onChange={(event) => onChange(event.target.value)}
        />
      ) : (
        <NativeSelect.Root>
          <NativeSelect.Field
            name={`kindDetails.${field.key}`}
            value={value}
            placeholder={placeholder}
            onChange={(event) => onChange(event.target.value)}
          >
            {field.options.map((option) => (
              <option key={option} value={option}>
                {texts.companySizes[option] ?? option}
              </option>
            ))}
          </NativeSelect.Field>
          <NativeSelect.Indicator />
        </NativeSelect.Root>
      )}
      {error ? (
        <Field.ErrorText>{error}</Field.ErrorText>
      ) : (
        <Field.HelperText>{texts.optional}</Field.HelperText>
      )}
    </Field.Root>
  );
}

// Category, then kind: picking a category preselects its first kind (BDR-005 decision 2)
export function KindPicker({
  categories,
  values,
  freePlan,
  category,
  kind,
  details,
  detailErrors,
  error,
  disabled,
  texts,
  onCategoryChange,
  onKindChange,
  onDetailChange,
}: KindPickerProps) {
  const { catalog } = texts;
  const picked = categories.find(({ code }) => code === category);

  return (
    <VStack alignItems="stretch" gap={5}>
      <RadioCard.Root
        name="category"
        value={category || null}
        disabled={disabled}
        invalid={error !== undefined}
        colorPalette="primary"
        onValueChange={({ value }) => value && onCategoryChange(value)}
      >
        <RadioCard.Label fontSize="sm" fontWeight="medium" color="fg.default">
          {texts.category}
        </RadioCard.Label>
        <Text fontSize="sm" color="fg.muted" mb={2}>
          {texts.categoryHelper}
        </Text>
        <Grid templateColumns="repeat(auto-fill, minmax(240px, 1fr))" gap="10px">
          {categories.map(({ code, name }) => (
            <RadioCard.Item
              key={code}
              value={code}
              bg="bg.surface"
              borderWidth="2px"
              borderRadius="xl"
              borderColor={error === undefined ? 'border.default' : 'border.error'}
              _checked={{ borderColor: 'primary.solid' }}
            >
              <RadioCard.ItemHiddenInput />
              <RadioCard.ItemControl alignItems="start" gap={3} p="14px">
                <RadioCard.ItemIndicator mt="3px" />
                <LineIcon name={CATEGORY_ICONS[code] ?? 'users'} size={22} color="primary.solid" />
                <RadioCard.ItemContent gap="2px">
                  <RadioCard.ItemText fontSize="15px" fontWeight="semibold">
                    {catalog.categories[code]?.name ?? name}
                  </RadioCard.ItemText>
                  <RadioCard.ItemDescription
                    fontSize="13px"
                    lineHeight="18px"
                    color="fg.muted"
                    opacity={1}
                  >
                    {catalog.categories[code]?.description}
                  </RadioCard.ItemDescription>
                </RadioCard.ItemContent>
              </RadioCard.ItemControl>
            </RadioCard.Item>
          ))}
        </Grid>
        {error !== undefined && (
          <Text fontSize="sm" color="text.fg_error">
            {error}
          </Text>
        )}
      </RadioCard.Root>

      {picked && (
        <RadioCard.Root
          name="kind"
          value={kind || null}
          disabled={disabled}
          colorPalette="primary"
          onValueChange={({ value }) => value && onKindChange(value)}
        >
          <RadioCard.Label fontSize="sm" fontWeight="medium" color="fg.default" mb={1}>
            {texts.kind}
          </RadioCard.Label>
          <Wrap gap={2}>
            {picked.kinds.map(({ code, name }) => (
              <RadioCard.Item
                key={code}
                value={code}
                flex="none"
                bg="bg.surface"
                borderWidth="2px"
                borderRadius="full"
                _checked={{ bg: 'primary.subtle', borderColor: 'primary.solid' }}
              >
                <RadioCard.ItemHiddenInput />
                <RadioCard.ItemControl alignItems="center" gap={2} minH="44px" px={4} py={0}>
                  <RadioCard.ItemIndicator />
                  <RadioCard.ItemText fontSize="sm" fontWeight="medium">
                    {translateCode(catalog.kinds, code, name)}
                  </RadioCard.ItemText>
                </RadioCard.ItemControl>
              </RadioCard.Item>
            ))}
          </Wrap>
        </RadioCard.Root>
      )}

      {kind !== '' &&
        kindDetailFields(kind).map((field) => (
          <DetailField
            key={`${kind}.${field.key}`}
            field={field}
            value={details[field.key] ?? ''}
            error={detailErrors[field.key]}
            disabled={disabled}
            texts={texts}
            onChange={(value) => onDetailChange(field.key, value)}
          />
        ))}

      {kind !== '' && values.length > 0 && (
        <VStack
          alignItems="start"
          gap="10px"
          p={4}
          bg="bg.subtle"
          borderWidth="1px"
          borderColor="border.subtle"
          borderRadius="xl"
        >
          <Text fontSize="sm" fontWeight="semibold" color="fg.default">
            {texts.values}
          </Text>
          <Wrap gap={2} as="ul" listStyleType="none" aria-label={texts.values}>
            {values.map(({ code, name }) => (
              <Box
                as="li"
                key={code}
                display="inline-flex"
                alignItems="center"
                h="28px"
                px={3}
                borderRadius="full"
                bg="primary.subtle"
                color="primary.fg"
                fontSize="13px"
                fontWeight="semibold"
              >
                {translateCode(catalog.values, code, name)}
              </Box>
            ))}
          </Wrap>
          {freePlan && (
            <Text fontSize="13px" lineHeight="18px" color="fg.muted">
              {fill(texts.valuesHelper, { count: freePlan.entitlements.maxValues })}
            </Text>
          )}
        </VStack>
      )}
    </VStack>
  );
}
