export interface ZonedParts {
  year: number;
  month: number;
  day: number;
  hour: number;
  minute: number;
  second: number;
}

export const POPULAR_ZONES = [
  'Pacific/Auckland',
  'Australia/Sydney',
  'Asia/Tokyo',
  'Asia/Dubai',
  'Europe/Kyiv',
  'Europe/Warsaw',
  'Europe/Berlin',
  'Europe/London',
  'America/New_York',
  'America/Toronto',
  'America/Los_Angeles',
];

/** Деякі браузери досі віддають стару назву Києва. */
export const canonicalZone = (zone: string): string => zone.replace('Europe/Kiev', 'Europe/Kyiv');

export function isValidZone(zone: string): boolean {
  try {
    new Intl.DateTimeFormat('en', { timeZone: zone });
    return true;
  } catch {
    return false;
  }
}

export const localZone = (): string =>
  canonicalZone(Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC');

export const allZones = (): string[] => [...new Set(Intl.supportedValuesOf('timeZone').map(canonicalZone))];

const formatters = new Map<string, Intl.DateTimeFormat>();

export function zonedParts(timestamp: number, zone: string): ZonedParts {
  let formatter = formatters.get(zone);
  if (!formatter) {
    formatter = new Intl.DateTimeFormat('en-US', {
      timeZone: zone,
      hourCycle: 'h23',
      year: 'numeric',
      month: 'numeric',
      day: 'numeric',
      hour: 'numeric',
      minute: 'numeric',
      second: 'numeric',
    });
    formatters.set(zone, formatter);
  }
  const entries = formatter
    .formatToParts(timestamp)
    .filter((part) => part.type !== 'literal')
    .map((part) => [part.type, Number(part.value)]);
  return Object.fromEntries(entries) as ZonedParts;
}

/** Зміщення поясу від UTC у мілісекундах у заданий момент. */
export function zoneOffset(timestamp: number, zone: string): number {
  const p = zonedParts(timestamp, zone);
  const asUtc = Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute, p.second);
  return asUtc - Math.floor(timestamp / 1000) * 1000;
}

/** Момент настання 1 січня `year` 00:00 у поясі. */
export function newYearMoment(year: number, zone: string): number {
  const guess = Date.UTC(year, 0, 1);
  // друга ітерація враховує, що зміщення біля півночі може відрізнятися
  return guess - zoneOffset(guess - zoneOffset(guess, zone), zone);
}

export function zoneLabel(zone: string, now = Date.now()): string {
  const total = Math.round(zoneOffset(now, zone) / 60_000);
  const hours = Math.floor(Math.abs(total) / 60);
  const minutes = Math.abs(total) % 60;
  const sign = total < 0 ? '−' : '+';
  const tail = minutes ? `:${String(minutes).padStart(2, '0')}` : '';
  return `${zone.replaceAll('_', ' ')} (UTC${sign}${hours}${tail})`;
}
