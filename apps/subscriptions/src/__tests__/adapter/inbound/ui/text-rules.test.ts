import { describe, expect, it } from 'vitest';
import { collapseSpaces, isLabel, isPersonName, isSentence } from '@/adapter/inbound/ui/text-rules';

describe('collapseSpaces', () => {
  it('trims and leaves a single space between words', () => {
    expect(collapseSpaces('  Los   Halcones \n Madrid ')).toBe('Los Halcones Madrid');
  });
});

describe('isPersonName', () => {
  it.each([
    'Ana',
    'Ana María',
    "O'Neill",
    'D’Angelo',
    'Jean-Luc',
    'J. R. R.',
    'Mª José',
    'Nguyễn',
    'José'.normalize('NFD'),
    '李伟',
    'A',
  ])('takes %s', (name) => {
    expect(isPersonName(name)).toBe(true);
  });

  it.each([
    ['a number', 'Ana2'],
    ['a hyphen at the end', 'Ana-'],
    ['a hyphen at the start', '-Ana'],
    ['two marks in a row', 'Ana--María'],
    ['a symbol', 'Ana_'],
    ['a slash', 'Ana/María'],
    ['an emoji', 'Andy 😀'],
  ])('refuses %s', (_case, name) => {
    expect(isPersonName(name)).toBe(false);
  });
});

describe('isLabel', () => {
  it.each([
    'Los Halcones',
    'AT&T',
    'C.D. Leganés',
    "L'Oréal",
    'Los Pumas (Madrid)',
    'García-López',
    '3.º ESO B',
    'Acme Inc.',
    '1860',
  ])('takes %s', (label) => {
    expect(isLabel(label)).toBe(true);
  });

  it.each([
    ['symbols', 'we??..--1-/'],
    ['two marks in a row', 'Los--Pumas'],
    ['a mark at the end', 'Los Pumas-'],
    ['a mark at the start', '(Madrid)'],
    ['an underscore', 'Team_1'],
    ['a slash', 'Halcones/Madrid'],
    ['a colon', 'Rainbow Six: Siege'],
    ['an emoji', 'Halcones 🦅'],
  ])('refuses %s', (_case, label) => {
    expect(isLabel(label)).toBe(false);
  });
});

describe('isSentence', () => {
  it.each([
    'Amigos del barrio que hacen senderismo los domingos.',
    '¿Qué nos une? ¡El café!',
    'Familia/amigos, "los de siempre"',
  ])('takes %s', (sentence) => {
    expect(isSentence(sentence)).toBe(true);
  });

  it.each([
    ['no letter', '!!!'],
    ['an emoji', 'Café 😀'],
    ['an underscore', 'a_b'],
    ['markup', '<b>hola</b>'],
  ])('refuses %s', (_case, sentence) => {
    expect(isSentence(sentence)).toBe(false);
  });
});
