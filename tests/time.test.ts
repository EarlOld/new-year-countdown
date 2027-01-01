import { describe, expect, it } from 'vitest';
import { getCountdown } from '../src/time/countdown';
import { canonicalZone, newYearMoment, zoneLabel } from '../src/time/zones';

const iso = (zone: string) => new Date(newYearMoment(2027, zone)).toISOString();

describe('newYearMoment', () => {
  it.each([
    ['Europe/Kyiv', '2026-12-31T22:00:00.000Z'],
    ['Pacific/Auckland', '2026-12-31T11:00:00.000Z'],
    ['America/New_York', '2027-01-01T05:00:00.000Z'],
    ['Australia/Adelaide', '2026-12-31T13:30:00.000Z'],
    ['Asia/Kathmandu', '2026-12-31T18:15:00.000Z'],
  ])('%s', (zone, expected) => expect(iso(zone)).toBe(expected));
});

describe('getCountdown', () => {
  const midnight = Date.parse('2026-12-31T22:00:00Z');

  it('counts the last second of the year', () => {
    const result = getCountdown(midnight - 1000, 'Europe/Kyiv');
    expect(result).toMatchObject({ isNewYearDay: false, secondsLeft: 1, partyYear: 2027 });
  });

  it('greets with the current year on 1 January', () => {
    const result = getCountdown(midnight, 'Europe/Kyiv');
    expect(result).toMatchObject({ isNewYearDay: true, partyYear: 2027, nextYear: 2028, days: 365 });
  });

  it('counts down to the rehearsal end instead of midnight', () => {
    const now = Date.parse('2026-06-01T12:00:00Z');
    expect(getCountdown(now, 'UTC', now + 10_000).secondsLeft).toBe(10);
  });
});

describe('zone names', () => {
  it('uses the modern name of Kyiv', () => {
    expect(canonicalZone('Europe/Kiev')).toBe('Europe/Kyiv');
  });

  it('shows half-hour offsets', () => {
    expect(zoneLabel('Asia/Kolkata', Date.parse('2027-01-01T00:00:00Z'))).toBe('Asia/Kolkata (UTC+5:30)');
  });
});
