import { describe, expect, it } from 'vitest';
import { emphasis, fill, translateCode } from '@/i18n/fill';

describe('fill', () => {
  it('fills every hole it has a value for', () => {
    expect(fill('Free for up to {people} people, {people} at most', { people: 5 })).toBe(
      'Free for up to 5 people, 5 at most'
    );
  });

  it('leaves a hole without a value as written', () => {
    expect(fill('{slug} is available', {})).toBe('{slug} is available');
  });
});

describe('translateCode', () => {
  it('translates a known code, else shows the name the API served', () => {
    const kinds = { SPORTS_TEAM: 'Equipo o club deportivo' };

    expect(translateCode(kinds, 'SPORTS_TEAM', 'Sports team or club')).toBe(
      'Equipo o club deportivo'
    );
    expect(translateCode(kinds, 'ROBOTS', 'Robot league')).toBe('Robot league');
  });
});

describe('emphasis', () => {
  it('sets the words between ** marks in bold', () => {
    expect(emphasis('Free for up to **5 people**, with **10 chócalas** each month.')).toEqual([
      { text: 'Free for up to ', strong: false },
      { text: '5 people', strong: true },
      { text: ', with ', strong: false },
      { text: '10 chócalas', strong: true },
      { text: ' each month.', strong: false },
    ]);
  });

  it('keeps a text without marks whole', () => {
    expect(emphasis('No marks here')).toEqual([{ text: 'No marks here', strong: false }]);
  });
});
