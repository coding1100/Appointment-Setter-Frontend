import React, { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { TZDate } from '@date-fns/tz';
import { addDays, format, isPast } from 'date-fns';
import clsx from 'clsx';
import { ChevronLeft, ChevronRight } from 'lucide-react';

import { appointmentAPI } from '../../../shared/api/client';
import { appointmentKeys, useAppointments, useBusinessInfo, useWorkspaceScope } from '../api/queries';
import {
  Button,
  Card,
  CardHeader,
  Dialog,
  EmptyNote,
  ErrorNote,
  Field,
  KeyValueList,
  Page,
  Pill,
  inputClass,
} from '../components/ui';
import { appointmentStatusPill, isActiveAppointment, isBookedByAi, isOpenAppointment } from '../lib/appointments';
import { buildDaySlots, hasWorkingHours, onDay, summarizeWorkingHours, useBusinessClock } from '../lib/time';

const AppointmentCard = ({ appointment, selected, onSelect }) => (
  <button
    type="button"
    onClick={onSelect}
    className={clsx(
      'w-full rounded-lg border px-3 py-2 text-left transition',
      !isActiveAppointment(appointment)
        ? 'border-dashed border-line bg-white text-ink-500 line-through'
        : appointment.byAi
          ? 'border-[#cfe38a] bg-lime-soft'
          : 'border-line bg-[#f1f0eb]',
      selected && 'ring-2 ring-ink',
    )}
  >
    <span className="block truncate text-sm font-semibold text-ink">{appointment.customer_name}</span>
    <span className="block truncate text-xs text-ink-500">{appointment.service_type}</span>
  </button>
);

const LegendSwatch = ({ className, label }) => (
  <span className="inline-flex items-center gap-2">
    <span className={clsx('h-3.5 w-3.5 rounded border', className)} />
    {label}
  </span>
);

const RescheduleDialog = ({ appointment, timeZone, onClose }) => {
  const { tenantId } = useWorkspaceScope();
  const queryClient = useQueryClient();
  const [value, setValue] = useState(() => format(appointment.start, "yyyy-MM-dd'T'HH:mm"));

  const reschedule = useMutation({
    mutationFn: () => {
      const [date, time] = value.split('T');
      const [year, month, day] = date.split('-').map(Number);
      const [hours, minutes] = time.split(':').map(Number);
      const start = new TZDate(year, month - 1, day, hours, minutes, timeZone);
      // Send UTC: the backend stores and compares these as strings, and existing rows are "+00:00".
      const startUtc = new Date(start.getTime()).toISOString();
      return appointmentAPI.rescheduleAppointment(appointment.id, startUtc, 'Rescheduled from the schedule');
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: appointmentKeys.all(tenantId) });
      onClose();
    },
  });

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()} title={`Reschedule ${appointment.customer_name}`}>
      <form
        className="space-y-4"
        onSubmit={(event) => {
          event.preventDefault();
          reschedule.mutate();
        }}
      >
        <Field label={`New time (${timeZone})`}>
          <input
            type="datetime-local"
            className={inputClass}
            value={value}
            onChange={(event) => setValue(event.target.value)}
            required
          />
        </Field>
        <ErrorNote error={reschedule.error} />
        <div className="flex justify-end gap-2">
          <Button onClick={onClose}>Cancel</Button>
          <Button type="submit" variant="primary" disabled={reschedule.isPending}>
            Save new time
          </Button>
        </div>
      </form>
    </Dialog>
  );
};

const AppointmentPanel = ({ appointment, timeZone }) => {
  const { tenantId } = useWorkspaceScope();
  const queryClient = useQueryClient();
  const [rescheduling, setRescheduling] = useState(false);

  const updateStatus = useMutation({
    mutationFn: (action) =>
      action === 'complete'
        ? appointmentAPI.completeAppointment(appointment.id, '')
        : appointmentAPI.cancelAppointment(appointment.id, 'Cancelled from the schedule'),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: appointmentKeys.all(tenantId) }),
  });

  const isOpen = isOpenAppointment(appointment);
  const status = appointmentStatusPill(appointment.status);

  return (
    <Card className="pb-5">
      <CardHeader
        title={appointment.customer_name}
        subtitle={`${format(appointment.start, 'EEE MMM d, H:mm')} · ${appointment.duration_minutes || 30} min`}
        action={<Pill tone={status.tone}>{status.label}</Pill>}
      />
      <KeyValueList
        className="mx-5 mt-4"
        rows={[
          { label: 'Visit', value: appointment.service_type },
          { label: 'Phone', value: appointment.customer_phone },
          { label: 'Email', value: appointment.customer_email || 'Not given' },
          { label: 'Booked by', value: appointment.byAi ? 'AI agent' : 'Staff' },
          ...(appointment.service_details ? [{ label: 'Notes', value: appointment.service_details }] : []),
        ]}
      />
      {isOpen ? (
        <div className="mt-4 flex flex-wrap gap-2 px-5">
          <Button onClick={() => setRescheduling(true)}>Reschedule</Button>
          <Button disabled={updateStatus.isPending} onClick={() => updateStatus.mutate('cancel')}>
            Cancel visit
          </Button>
          {isPast(appointment.start) ? (
            <Button variant="accent" disabled={updateStatus.isPending} onClick={() => updateStatus.mutate('complete')}>
              Mark completed
            </Button>
          ) : null}
        </div>
      ) : null}
      <div className="px-5">
        <ErrorNote error={updateStatus.error} />
      </div>
      {rescheduling ? (
        <RescheduleDialog appointment={appointment} timeZone={timeZone} onClose={() => setRescheduling(false)} />
      ) : null}
    </Card>
  );
};

const SchedulePage = () => {
  const clock = useBusinessClock();
  const [offset, setOffset] = useState(0);
  const [selectedId, setSelectedId] = useState(null);
  const day = addDays(clock.now(), offset);
  const { data: rawAppointments = [], isLoading, error } = useAppointments();
  const { data: businessInfo } = useBusinessInfo();

  const appointments = rawAppointments
    .map((item) => ({ ...item, start: clock.toZoned(item.appointment_datetime), byAi: isBookedByAi(item) }))
    .filter((item) => onDay(item.start, day))
    .sort((a, b) => a.start - b.start);
  const active = appointments.filter(isActiveAppointment);
  // The backend books 60-minute visits unless the business sets its own length.
  const duration = businessInfo?.appointment_duration || 60;
  const workingHours = businessInfo?.working_hours;
  const hoursKnown = hasWorkingHours(workingHours);
  const rows = hoursKnown ? buildDaySlots({ day, workingHours, durationMinutes: duration, appointments }) : [];
  const openSlots = hoursKnown ? rows.filter((row) => row.open && !isPast(row.start)).length : '–';
  const unslotted = appointments.filter((item) => !rows.some((row) => row.appointments.includes(item)));
  const selected = appointments.find((item) => item.id === selectedId) || null;

  return (
    <Page
      eyebrow={`Schedule · ${clock.timeZone}`}
      title={format(day, 'EEEE, MMMM d')}
      actions={
        <>
          <Button aria-label="Previous day" className="px-3" onClick={() => setOffset((value) => value - 1)}>
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <Button onClick={() => setOffset(0)}>Today</Button>
          <Button aria-label="Next day" className="px-3" onClick={() => setOffset((value) => value + 1)}>
            <ChevronRight className="h-4 w-4" />
          </Button>
        </>
      }
    >
      <div className="flex flex-wrap gap-5 text-sm text-ink">
        <LegendSwatch className="border-[#cfe38a] bg-lime-soft" label="Booked by AI" />
        <LegendSwatch className="border-line bg-[#f1f0eb]" label="Booked by staff" />
        <LegendSwatch className="border-dashed border-line bg-white" label="Open" />
      </div>

      <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_300px]">
        <Card className="p-5">
          <ErrorNote error={error} />
          {isLoading ? <EmptyNote>Loading schedule…</EmptyNote> : null}
          {!isLoading && hoursKnown && !rows.length ? <EmptyNote>Closed on this day.</EmptyNote> : null}
          {!isLoading && !hoursKnown ? (
            <EmptyNote>Opening hours are not set, so open slots cannot be shown.</EmptyNote>
          ) : null}
          <ol className="space-y-2">
            {rows.map((row) => (
              <li key={row.start.toISOString()} className="grid grid-cols-[56px_1fr] items-start gap-3">
                <span className="pt-2 font-mono text-sm text-ink-700">{format(row.start, 'H:mm')}</span>
                {row.appointments.length ? (
                  <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                    {row.appointments.map((appointment) => (
                      <AppointmentCard
                        key={appointment.id}
                        appointment={appointment}
                        selected={appointment.id === selectedId}
                        onSelect={() => setSelectedId(appointment.id)}
                      />
                    ))}
                  </div>
                ) : (
                  <span className="rounded-lg border border-dashed border-line px-3 py-2.5 text-sm text-ink-500">Open</span>
                )}
              </li>
            ))}
          </ol>
          {unslotted.length ? (
            <>
              {hoursKnown ? <p className="mb-2 mt-4 text-xs text-ink-500">Outside opening hours</p> : null}
              <div className="grid gap-2 sm:grid-cols-2">
                {unslotted.map((appointment) => (
                  <AppointmentCard
                    key={appointment.id}
                    appointment={appointment}
                    selected={appointment.id === selectedId}
                    onSelect={() => setSelectedId(appointment.id)}
                  />
                ))}
              </div>
            </>
          ) : null}
        </Card>

        <div className="flex flex-col gap-5">
          <Card className="p-5">
            <h2 className="font-display text-lg font-semibold text-ink">{offset === 0 ? 'Today' : format(day, 'EEE, MMM d')}</h2>
            <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-4">
              {[
                ['Booked', active.length],
                ['By AI', active.filter((item) => item.byAi).length],
                ['Cancelled', appointments.length - active.length],
                ['Open slots', openSlots],
              ].map(([label, value]) => (
                <div key={label}>
                  <dd className="font-mono text-3xl font-medium text-ink">{value}</dd>
                  <dt className="text-[13px] text-ink-500">{label}</dt>
                </div>
              ))}
            </dl>
          </Card>

          {selected ? <AppointmentPanel key={selected.id} appointment={selected} timeZone={clock.timeZone} /> : null}

          <Card className="pb-3">
            <CardHeader title="AI booking rules" />
            <KeyValueList
              className="mx-5 mt-3"
              rows={[
                { label: 'Visit length', value: `${duration} min` },
                ...(hoursKnown
                  ? summarizeWorkingHours(workingHours).map((row) => ({ label: row.days, value: row.hours }))
                  : [{ label: 'Opening hours', value: 'Not set' }]),
              ]}
            />
          </Card>
        </div>
      </div>
    </Page>
  );
};

export default SchedulePage;
