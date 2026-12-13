export interface TimeZoneOption {
  zone: string;
  label: string;
}

// The design's "GMT+1": Intl writes UTC itself as a bare "GMT", and a hyphen for minus
function gmtOffset(zone: string, at: Date): string {
  const name = new Intl.DateTimeFormat('en-US', { timeZone: zone, timeZoneName: 'shortOffset' })
    .formatToParts(at)
    .find(({ type }) => type === 'timeZoneName')?.value;
  const offset = !name || name === 'GMT' ? 'GMT+0' : name;
  return offset.replace('-', '−');
}

// "Madrid (GMT+1)": the zone's city, and its offset on the given day
export function timeZoneLabel(zone: string, at: Date = new Date()): string {
  const city = (zone.split('/').at(-1) ?? zone).replaceAll('_', ' ');
  try {
    return `${city} (${gmtOffset(zone, at)})`;
  } catch {
    return city;
  }
}

// Labelled on the server, so the server's render and the browser's first one agree
export function listTimeZones(at: Date = new Date()): TimeZoneOption[] {
  return Intl.supportedValuesOf('timeZone')
    .map((zone) => ({ zone, label: timeZoneLabel(zone, at) }))
    .sort((a, b) => a.label.localeCompare(b.label, 'en'));
}

// A browser may name its zone with an alias (Asia/Calcutta) the list lacks: it is offered first
export function withTimeZone(options: readonly TimeZoneOption[], zone: string): TimeZoneOption[] {
  return zone === '' || options.some((option) => option.zone === zone)
    ? [...options]
    : [{ zone, label: timeZoneLabel(zone) }, ...options];
}

export function detectTimeZone(): string {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone ?? '';
  } catch {
    return '';
  }
}
