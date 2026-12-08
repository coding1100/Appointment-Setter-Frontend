import { TZDate } from '@date-fns/tz';
import { format } from 'date-fns';

import { buildDaySlots, isAfterHours, summarizeWorkingHours } from './time';

const NEW_YORK = 'America/New_York';
const HOURS = { sunday: { start: '08:00', end: '10:00' }, monday: { start: '08:00', end: '17:00' } };

describe('buildDaySlots', () => {
  it('keeps opening hours on the wall clock across a daylight-saving change', () => {
    // 2026-03-08 is the US spring-forward day: the day is 23 hours long.
    const day = new TZDate(2026, 2, 8, 12, 0, NEW_YORK);
    const rows = buildDaySlots({ day, workingHours: HOURS, durationMinutes: 60, appointments: [] });
    expect(rows.map((row) => format(row.start, 'HH:mm'))).toEqual(['08:00', '09:00']);
  });

  it('marks a slot taken only by an active appointment', () => {
    const day = new TZDate(2026, 9, 26, 12, 0, NEW_YORK);
    const at = (hour, status) => ({ start: new TZDate(2026, 9, 26, hour, 0, NEW_YORK), status });
    const rows = buildDaySlots({
      day,
      workingHours: HOURS,
      durationMinutes: 60,
      appointments: [at(8, 'scheduled'), at(9, 'cancelled')],
    });
    expect(rows.slice(0, 2).map((row) => row.open)).toEqual([false, true]);
  });
});

describe('isAfterHours', () => {
  it('is unknown when no opening hours are saved', () => {
    expect(isAfterHours(undefined, new TZDate(2026, 9, 26, 22, 0, NEW_YORK))).toBeNull();
  });

  it('compares against the weekday hours', () => {
    expect(isAfterHours(HOURS, new TZDate(2026, 9, 26, 9, 0, NEW_YORK))).toBe(false);
    expect(isAfterHours(HOURS, new TZDate(2026, 9, 26, 18, 0, NEW_YORK))).toBe(true);
    expect(isAfterHours(HOURS, new TZDate(2026, 9, 27, 9, 0, NEW_YORK))).toBe(true);
  });
});

describe('summarizeWorkingHours', () => {
  it('collapses consecutive days with the same hours', () => {
    const weekdays = Object.fromEntries(
      ['monday', 'tuesday', 'wednesday', 'thursday', 'friday'].map((day) => [day, { start: '08:00', end: '17:00' }]),
    );
    expect(summarizeWorkingHours({ ...weekdays, saturday: { start: '09:00', end: '12:00' } })).toEqual([
      { days: 'Mon–Fri', hours: '08:00–17:00' },
      { days: 'Sat', hours: '09:00–12:00' },
    ]);
  });
});
