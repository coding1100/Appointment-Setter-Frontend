import React from "react";

const WEEKDAYS = ["monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday"];
const DEFAULT_DAY = { start: "09:00", end: "17:00" };
const TIME_ZONES = Intl.supportedValuesOf("timeZone");

const dayLabel = (day) => day.charAt(0).toUpperCase() + day.slice(1);

/** Why the agent's time zone and opening hours cannot be saved, or "" when they can. */
export const openingHoursError = (timezone, workingHours) => {
  if (!timezone) return "Choose the time zone the business runs in.";
  const days = Object.entries(workingHours || {});
  if (!days.length) return "Set opening hours for at least one day.";
  const invalid = days.find(([, hours]) => !hours.start || !hours.end || hours.end <= hours.start);
  return invalid ? `${dayLabel(invalid[0])}: closing time must be after opening time.` : "";
};

/**
 * Time zone and weekly opening hours the voice agent books within.
 * Hours are business-local 24-hour "HH:MM"; an unticked day is closed.
 */
const OpeningHoursFields = ({ timezone, workingHours, onTimezoneChange, onHoursChange, error, inputClassName }) => {
  const hours = workingHours || {};

  const toggleDay = (day, open) => {
    const { [day]: _removed, ...rest } = hours;
    onHoursChange(open ? { ...rest, [day]: DEFAULT_DAY } : rest);
  };
  const setTime = (day, edge, value) => onHoursChange({ ...hours, [day]: { ...hours[day], [edge]: value } });

  return (
    <fieldset className="space-y-3">
      <legend className="mb-1.5 text-sm font-medium text-slate-800">Opening hours *</legend>
      <p className="text-xs text-slate-500">The agent only books appointments that start and finish inside these hours.</p>

      <label className="block">
        <span className="mb-1 block text-xs font-medium text-slate-600">Time zone</span>
        <select
          className={inputClassName}
          value={timezone || ""}
          onChange={(event) => onTimezoneChange(event.target.value)}
          required
        >
          <option value="">Select a time zone</option>
          {TIME_ZONES.map((zone) => (
            <option key={zone} value={zone}>
              {zone.replace(/_/g, " ")}
            </option>
          ))}
        </select>
      </label>

      <ul className="space-y-2">
        {WEEKDAYS.map((day) => {
          const open = Boolean(hours[day]);
          return (
            <li key={day} className="grid grid-cols-[7.5rem_1fr_1fr] items-center gap-2">
              <label className="flex items-center gap-2 text-sm text-slate-700">
                <input type="checkbox" checked={open} onChange={(event) => toggleDay(day, event.target.checked)} />
                {dayLabel(day)}
              </label>
              {open ? (
                <>
                  <input
                    type="time"
                    aria-label={`${dayLabel(day)} opens`}
                    className={inputClassName}
                    value={hours[day].start}
                    onChange={(event) => setTime(day, "start", event.target.value)}
                    required
                  />
                  <input
                    type="time"
                    aria-label={`${dayLabel(day)} closes`}
                    className={inputClassName}
                    value={hours[day].end}
                    onChange={(event) => setTime(day, "end", event.target.value)}
                    required
                  />
                </>
              ) : (
                <span className="col-span-2 text-sm text-slate-400">Closed</span>
              )}
            </li>
          );
        })}
      </ul>

      {error ? <p className="text-xs text-rose-600">{error}</p> : null}
    </fieldset>
  );
};

export default OpeningHoursFields;
