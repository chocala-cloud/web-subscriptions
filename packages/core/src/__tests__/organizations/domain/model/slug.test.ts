import { describe, expect, it } from 'vitest';
import { isValidSlug, proposeSlug } from '../../../../organizations/domain/model/slug';

describe('isValidSlug', () => {
  it.each(['abc', 'acme-team', 'club-2026', 'a1b', 'x'.repeat(39)])('accepts %s', (slug) => {
    expect(isValidSlug(slug)).toBe(true);
  });

  it.each([
    ['too short', 'ab'],
    ['too long', 'x'.repeat(40)],
    ['upper case', 'Acme'],
    ['a leading hyphen', '-acme'],
    ['a trailing hyphen', 'acme-'],
    ['a double hyphen', 'acme--team'],
    ['a space', 'acme team'],
    ['an accent', 'café'],
    ['an underscore', 'acme_team'],
  ])('refuses %s', (_case, slug) => {
    expect(isValidSlug(slug)).toBe(false);
  });
});

describe('proposeSlug', () => {
  it.each([
    ['Acme Iberia', 'acme-iberia'],
    ['  Los Pumas  F.C. ', 'los-pumas-f-c'],
    ['Club Ñandú', 'club-nandu'],
    ['Straße & Søn', 'strasse-son'],
    ['Équipe Œuvre', 'equipe-oeuvre'],
    ['5º B — Colegio San José', '5o-b-colegio-san-jose'],
  ])('proposes %s as %s', (name, slug) => {
    expect(proposeSlug(name)).toBe(slug);
  });

  it('cuts at 39 characters without leaving a hyphen at the end', () => {
    const slug = proposeSlug('The very long name of a sports club in town');

    expect(slug).toBe('the-very-long-name-of-a-sports-club-in');
    expect(isValidSlug(slug)).toBe(true);
  });

  it.each([
    ['a name too short', 'Yo'],
    ['emoji only', '🏀🏆'],
    ['nothing', '   '],
  ])('proposes nothing for %s', (_case, name) => {
    expect(proposeSlug(name)).toBe('');
  });
});
