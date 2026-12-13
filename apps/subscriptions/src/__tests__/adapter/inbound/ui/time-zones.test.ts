import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  detectTimeZone,
  listTimeZones,
  timeZoneLabel,
  withTimeZone,
} from '@/adapter/inbound/ui/time-zones';

afterEach(() => vi.restoreAllMocks());

const WINTER = new Date('2026-01-15T12:00:00Z');
const SUMMER = new Date('2026-07-15T12:00:00Z');

describe('listTimeZones', () => {
  it('lists the IANA zones the runtime knows, labelled and sorted by city', () => {
    const options = listTimeZones(WINTER);

    expect(options).toEqual(
      expect.arrayContaining([
        { zone: 'Europe/Madrid', label: 'Madrid (GMT+1)' },
        { zone: 'America/Santiago', label: 'Santiago (GMT−3)' },
      ])
    );
    const labels = options.map(({ label }) => label);
    expect(labels).toEqual([...labels].sort((a, b) => a.localeCompare(b, 'en')));
  });
});

describe('withTimeZone', () => {
  const options = [
    { zone: 'Europe/Madrid', label: 'Madrid (GMT+1)' },
    { zone: 'America/Santiago', label: 'Santiago (GMT−3)' },
  ];

  it('keeps the list when it has the zone', () => {
    expect(withTimeZone(options, 'Europe/Madrid')).toEqual(options);
  });

  it('offers first an alias the list lacks', () => {
    expect(withTimeZone(options, 'Asia/Calcutta')).toEqual([
      { zone: 'Asia/Calcutta', label: 'Calcutta (GMT+5:30)' },
      ...options,
    ]);
  });

  it('adds nothing for an unknown browser zone', () => {
    expect(withTimeZone(options, '')).toEqual(options);
  });
});

describe('detectTimeZone', () => {
  it('reads the zone the runtime resolves', () => {
    expect(detectTimeZone()).toBe(Intl.DateTimeFormat().resolvedOptions().timeZone);
  });

  it('answers nothing when the runtime cannot tell', () => {
    vi.spyOn(Intl, 'DateTimeFormat').mockImplementation(() => {
      throw new RangeError('no ICU');
    });

    expect(detectTimeZone()).toBe('');
  });
});

describe('timeZoneLabel', () => {
  it('shows the city with spaces and the offset of the day, as the design writes it', () => {
    expect(timeZoneLabel('Europe/Madrid', SUMMER)).toBe('Madrid (GMT+2)');
    expect(timeZoneLabel('America/Argentina/Buenos_Aires', WINTER)).toBe('Buenos Aires (GMT−3)');
    expect(timeZoneLabel('Europe/Lisbon', WINTER)).toBe('Lisbon (GMT+0)');
    expect(timeZoneLabel('UTC', WINTER)).toBe('UTC (GMT+0)');
  });

  it('shows the city alone when the runtime does not know the zone', () => {
    expect(timeZoneLabel('Mars/Olympus_Mons', WINTER)).toBe('Olympus Mons');
  });
});
