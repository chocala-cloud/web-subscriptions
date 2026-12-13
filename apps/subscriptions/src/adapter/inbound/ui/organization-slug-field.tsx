'use client';

import type { CheckSlugOutputValue } from '@repo/core/organizations';
import { Button, Field, HStack, Input, InputGroup, Text, VStack, Wrap } from '@repo/ui';
import { ORGANIZATION_ADDRESS_PREFIX } from '@/adapter/inbound/paths';
import { LineIcon } from '@/components/line-icon';
import type { OrganizationFormTexts } from '@/i18n/dictionary';
import { fill } from '@/i18n/fill';

// A null result is a check on its way
export interface SlugCheck {
  slug: string;
  result: CheckSlugOutputValue | null;
}

const REFUSED: ReadonlySet<CheckSlugOutputValue['status']> = new Set([
  'taken',
  'reserved',
  'retired',
  'invalid',
]);

export function isSlugRefused(check: SlugCheck | null, slug: string): boolean {
  return check?.slug === slug && check.result !== null && REFUSED.has(check.result.status);
}

export interface OrganizationSlugFieldProps {
  slug: string;
  check: SlugCheck | null;
  error: string | undefined;
  disabled: boolean;
  texts: Pick<OrganizationFormTexts, 'slug' | 'slugStatus'>;
  onChange: (value: string) => void;
  onPick: (suggestion: string) => void;
}

export function OrganizationSlugField({
  slug,
  check,
  error,
  disabled,
  texts,
  onChange,
  onPick,
}: OrganizationSlugFieldProps) {
  const current = check?.slug === slug ? check : null;
  const result = current?.result;
  const refused = isSlugRefused(check, slug);
  const status = texts.slugStatus;
  const suggestions = result?.status === 'taken' ? result.suggestions : [];

  function message(): string | undefined {
    if (current === null) {
      return undefined;
    }
    if (!result) {
      return status.checking;
    }
    if (result.status === 'taken') {
      const template = suggestions.length > 0 ? status.taken : status.takenWithoutSuggestions;
      return fill(template, { slug });
    }
    return result.status === 'invalid' ? status.invalid : fill(status[result.status], { slug });
  }

  const text = error ?? message();

  return (
    <Field.Root required disabled={disabled} invalid={error !== undefined || refused}>
      <Field.Label>
        {texts.slug} <Field.RequiredIndicator />
      </Field.Label>
      <InputGroup startAddon={ORGANIZATION_ADDRESS_PREFIX}>
        <Input
          name="slug"
          value={slug}
          autoComplete="off"
          spellCheck={false}
          onChange={(event) => onChange(event.target.value)}
        />
      </InputGroup>
      <VStack alignItems="start" gap={2} aria-live="polite" w="full">
        {text !== undefined &&
          (error !== undefined || refused ? (
            <Field.ErrorText fontSize="sm">{text}</Field.ErrorText>
          ) : result?.status === 'available' ? (
            <HStack gap="6px" fontSize="sm" color="success.fg">
              <LineIcon name="check" strokeWidth={2.5} />
              <Text>{text}</Text>
            </HStack>
          ) : (
            <Text fontSize="sm" color="fg.muted">
              {text}
            </Text>
          ))}
        {suggestions.length > 0 && (
          <Wrap gap={2}>
            {suggestions.map((suggestion) => (
              <Button
                key={suggestion}
                type="button"
                size="sm"
                variant="outline"
                colorScheme="secondary"
                disabled={disabled}
                onClick={() => onPick(suggestion)}
              >
                {suggestion}
              </Button>
            ))}
          </Wrap>
        )}
      </VStack>
    </Field.Root>
  );
}
