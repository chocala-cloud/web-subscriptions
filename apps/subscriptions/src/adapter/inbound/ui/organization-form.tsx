'use client';

import { Box, Button, Field, Grid, Input, NativeSelect, Text, VStack } from '@repo/ui';
import type { FormEvent, ReactNode } from 'react';
import { ONBOARDING_PATH } from '@/adapter/inbound/paths';
import type { Country } from '@/adapter/inbound/ui/countries';

const INDUSTRIES = [
  { value: 'technology', label: 'Technology and software' },
  { value: 'professional-services', label: 'Professional services' },
  { value: 'finance', label: 'Finance and insurance' },
  { value: 'healthcare', label: 'Healthcare' },
  { value: 'retail', label: 'Retail and e-commerce' },
  { value: 'manufacturing', label: 'Manufacturing' },
  { value: 'education', label: 'Education' },
  { value: 'hospitality', label: 'Hospitality and travel' },
  { value: 'public-sector', label: 'Public sector and non-profit' },
  { value: 'other', label: 'Other' },
] as const;

export interface Currency {
  code: string;
  name: string;
}

export interface OrganizationFormProps {
  countries: Country[];
  currencies: Currency[];
}

interface SectionProps {
  title: string;
  divided?: boolean;
  children: ReactNode;
}

function Section({ title, divided = false, children }: SectionProps) {
  return (
    <Box
      as="fieldset"
      minW={0}
      borderTopWidth={divided ? '1px' : 0}
      borderColor="border.default"
      pt={divided ? 6 : 0}
    >
      <Text as="legend" float="left" w="full" mb={4} fontWeight="semibold" color="fg.default">
        {title}
      </Text>
      <Grid
        clear="both"
        templateColumns={{ base: '1fr', sm: 'repeat(2, minmax(0, 1fr))' }}
        columnGap={4}
        rowGap={5}
      >
        {children}
      </Grid>
    </Box>
  );
}

interface SelectFieldProps {
  label: string;
  name: string;
  placeholder?: string;
  defaultValue?: string;
  helperText?: string;
  options: readonly { value: string; label: string }[];
}

function SelectField({
  label,
  name,
  placeholder,
  defaultValue = '',
  helperText,
  options,
}: SelectFieldProps) {
  return (
    <Field.Root required>
      <Field.Label>
        {label} <Field.RequiredIndicator />
      </Field.Label>
      <NativeSelect.Root>
        <NativeSelect.Field name={name} defaultValue={defaultValue} placeholder={placeholder}>
          {options.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </NativeSelect.Field>
        <NativeSelect.Indicator />
      </NativeSelect.Root>
      {helperText && <Field.HelperText>{helperText}</Field.HelperText>}
    </Field.Root>
  );
}

interface TextFieldProps {
  label: string;
  name: string;
  required?: boolean;
  placeholder?: string;
  autoComplete?: string;
  helperText?: string;
  wide?: boolean;
}

function TextField({
  label,
  name,
  required = false,
  placeholder,
  autoComplete,
  helperText,
  wide = false,
}: TextFieldProps) {
  return (
    <Field.Root required={required} gridColumn={wide ? '1 / -1' : undefined}>
      <Field.Label>
        {label} {required && <Field.RequiredIndicator />}
      </Field.Label>
      <Input name={name} placeholder={placeholder} autoComplete={autoComplete} />
      {helperText && <Field.HelperText>{helperText}</Field.HelperText>}
    </Field.Root>
  );
}

// Visual only: creating the organization is wired with its API
export function OrganizationForm({ countries, currencies }: OrganizationFormProps) {
  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
  }

  return (
    <form onSubmit={handleSubmit} noValidate>
      <VStack alignItems="stretch" gap={8}>
        <VStack alignItems="stretch" gap={6}>
          <Section title="Company">
            <TextField
              label="Organization name"
              name="name"
              required
              placeholder="Acme Iberia S.L."
              autoComplete="organization"
              wide
            />
            <SelectField
              label="Industry"
              name="industry"
              placeholder="Choose an industry"
              options={INDUSTRIES}
            />
            <SelectField
              label="Currency"
              name="currency"
              defaultValue="EUR"
              helperText="Suggested from the address country."
              options={currencies.map(({ code, name }) => ({
                value: code,
                label: `${code} · ${name}`,
              }))}
            />
            <TextField
              label="Registration number"
              name="registrationNumber"
              required
              placeholder="B12345678"
              helperText="As it appears in the company registry."
            />
            <TextField
              label="VAT number"
              name="vatNumber"
              required
              placeholder="ESB12345678"
              helperText="Include the country prefix."
            />
          </Section>

          <Section title="Address" divided>
            <TextField
              label="Street address"
              name="street"
              required
              placeholder="Carrer de Mallorca 123, 2º 1ª"
              autoComplete="street-address"
              wide
            />
            <TextField
              label="City"
              name="city"
              required
              placeholder="Barcelona"
              autoComplete="address-level2"
            />
            <TextField
              label="State / Province"
              name="region"
              placeholder="Barcelona"
              autoComplete="address-level1"
            />
            <TextField
              label="Postal code"
              name="postalCode"
              required
              placeholder="08036"
              autoComplete="postal-code"
            />
            <SelectField
              label="Country"
              name="country"
              defaultValue="ES"
              options={countries.map(({ code, name }) => ({ value: code, label: name }))}
            />
          </Section>
        </VStack>

        <VStack alignItems="stretch" gap={4}>
          <Box display="flex" gap={3}>
            <Button asChild size="lg" variant="outline" colorScheme="secondary">
              <a href={ONBOARDING_PATH}>Back</a>
            </Button>
            <Button type="submit" size="lg" flex="1">
              Create organization
            </Button>
          </Box>
          <Text textAlign="center" fontSize="sm" color="fg.muted">
            You can change these details later in Settings.
          </Text>
        </VStack>
      </VStack>
    </form>
  );
}
