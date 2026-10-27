import { TZDate } from '@date-fns/tz';
import { addMinutes, format, isSameDay, parseISO, set } from 'date-fns';

import { useBusinessInfo } from '../api/queries';
import { isActiveAppointment } from './appointments';

const browserTimeZone = () => Intl.DateTimeFormat().resolvedOptions().timeZone;

/** Clock in the tenant's time zone, so "today" and slot times match the business, not the viewer. */
export const useBusinessClock = () => {
  const { data: businessInfo } = useBusinessInfo();
  const timeZone = businessInfo?.timezone || browserTimeZone();
  return {
    timeZone,
    now: () => TZDate.tz(timeZone),
    toZoned: (value) => (value ? new TZDate(typeof value === 'string' ? parseISO(value) : value, timeZone) : null),
  };
};

// Wall-clock time on `day`, so opening hours stay put across daylight-saving changes.
const parseClock = (day, hhmm) => {
  const [hours, minutes] = hhmm.split(':').map(Number);
  return set(day, { hours, minutes, seconds: 0, milliseconds: 0 });
};

/** Whether the business has saved any opening hours; without them, "closed" and "after hours" are unknown. */
export const hasWorkingHours = (workingHours) => Boolean(workingHours && Object.keys(workingHours).length);

/** Opening hours for the weekday of `day`, as zoned dates, or null when closed. */
const getOpeningHours = (workingHours, day) => {
  const hours = workingHours?.[format(day, 'EEEE').toLowerCase()];
  if (!hours?.start || !hours?.end) return null;
  return { open: parseClock(day, hours.start), close: parseClock(day, hours.end) };
};

/** True/false when opening hours are known, null when they are not set. */
export const isAfterHours = (workingHours, moment) => {
  if (!hasWorkingHours(workingHours)) return null;
  const hours = getOpeningHours(workingHours, moment);
  return !hours || moment < hours.open || moment >= hours.close;
};

/**
 * Day grid rows: one row per visit-length step across opening hours, each with the
 * appointments that start in it. A row with no active appointment is an open slot.
 */
export const buildDaySlots = ({ day, workingHours, durationMinutes, appointments }) => {
  const hours = getOpeningHours(workingHours, day);
  if (!hours) return [];
  const step = durationMinutes || 30;
  const rows = [];
  for (let start = hours.open; addMinutes(start, step) <= hours.close; start = addMinutes(start, step)) {
    const end = addMinutes(start, step);
    rows.push({
      start,
      appointments: appointments.filter((item) => item.start >= start && item.start < end),
    });
  }
  return rows.map((row) => ({ ...row, open: !row.appointments.some(isActiveAppointment) }));
};

export const onDay = (date, day) => Boolean(date) && isSameDay(date, day);

const DAY_ORDER = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'];
const shortDay = (key) => key.slice(0, 1).toUpperCase() + key.slice(1, 3);

/** Collapses consecutive days with identical hours: `Mon–Fri 08:00–17:00`. */
export const summarizeWorkingHours = (workingHours) => {
  const groups = [];
  DAY_ORDER.forEach((key) => {
    const hours = workingHours?.[key];
    const label = hours?.start && hours?.end ? `${hours.start}–${hours.end}` : null;
    const last = groups[groups.length - 1];
    if (label && last && last.label === label && DAY_ORDER.indexOf(last.to) === DAY_ORDER.indexOf(key) - 1) {
      last.to = key;
    } else if (label) {
      groups.push({ from: key, to: key, label });
    }
  });
  return groups.map((group) => ({
    days: group.from === group.to ? shortDay(group.from) : `${shortDay(group.from)}–${shortDay(group.to)}`,
    hours: group.label,
  }));
};
