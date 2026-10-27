import React from 'react';
import { addDays, format } from 'date-fns';

import { useAppointments } from '../api/queries';
import {
  Button,
  Card,
  CardHeader,
  CheckBox,
  EmptyNote,
  Page,
  Pill,
  SampleBadge,
  StatCard,
  StatGrid,
} from '../components/ui';
import { appointmentStatusPill } from '../lib/appointments';
import { useTerms } from '../lib/terms';
import { onDay, useBusinessClock } from '../lib/time';
import { SAMPLE_REMINDERS } from '../sample/data';

const RemindersPage = () => {
  const terms = useTerms();
  const clock = useBusinessClock();
  const tomorrow = addDays(clock.now(), 1);
  const { data = [], isLoading } = useAppointments();

  const tomorrowsVisits = data
    .map((item) => ({ ...item, start: clock.toZoned(item.appointment_datetime) }))
    .filter((item) => onDay(item.start, tomorrow))
    .sort((a, b) => a.start - b.start);

  return (
    <Page eyebrow="Reminders & waitlist · this month" title="Fewer no-shows, empty slots refilled">
      <StatGrid>
        <StatCard accent sample label="Confirmation rate" value={SAMPLE_REMINDERS.confirmationRate} />
        <StatCard sample label="No-shows this month" value={SAMPLE_REMINDERS.noShows} />
        <StatCard
          sample
          label="Cancelled slots refilled"
          value={`${SAMPLE_REMINDERS.refilled.refilled} / ${SAMPLE_REMINDERS.refilled.cancelled}`}
        />
        <StatCard sample label="On waitlist now" value={SAMPLE_REMINDERS.waitlistSize} />
      </StatGrid>

      <Card className="pb-5">
        <CardHeader
          title="Reminder sequence"
          action={
            <>
              <span className="hidden text-[13px] text-ink-500 sm:inline">Sent in the {terms.customer}'s language</span>
              <SampleBadge />
            </>
          }
        />
        <div className="mt-4 grid gap-4 px-5 lg:grid-cols-3">
          {SAMPLE_REMINDERS.steps.map((step) => (
            <div key={step.key} className="rounded-xl border border-line p-4">
              <div className="flex items-center justify-between">
                <span className="font-mono text-sm font-medium text-ink">{step.when}</span>
                <CheckBox checked label="On" />
              </div>
              <p className="mt-3 rounded-lg bg-[#f4f3ee] p-3 text-sm text-ink">{step.body}</p>
              <p className="mt-3 text-[13px] text-ink-500">{step.result}</p>
            </div>
          ))}
        </div>
      </Card>

      <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_400px]">
        <Card className="overflow-hidden">
          <CardHeader title="Tomorrow's visits" subtitle={format(tomorrow, 'EEEE, MMM d')} className="pb-4" />
          {tomorrowsVisits.length ? (
            <ul className="divide-y divide-line border-t border-line">
              {tomorrowsVisits.map((visit) => {
                const pill = appointmentStatusPill(visit.status);
                return (
                  <li key={visit.id} className="grid grid-cols-[1fr_auto] items-center gap-3 px-5 py-3 text-sm sm:grid-cols-[1fr_180px_160px]">
                    <span className="truncate text-ink">{visit.customer_name}</span>
                    <span className="hidden truncate text-ink-500 sm:block">
                      {format(visit.start, 'H:mm')} · {visit.service_type}
                    </span>
                    <Pill tone={pill.tone} className="justify-self-end sm:w-full">
                      {pill.label}
                    </Pill>
                  </li>
                );
              })}
            </ul>
          ) : (
            <EmptyNote>{isLoading ? 'Loading…' : 'No visits booked for tomorrow.'}</EmptyNote>
          )}
        </Card>

        <Card className="pb-3">
          <CardHeader
            title="Waitlist"
            action={
              <>
                <SampleBadge />
                <Button disabled title="Waitlist is not connected yet">
                  Add {terms.customer}
                </Button>
              </>
            }
          />
          <ol className="mt-3 divide-y divide-line border-t border-line">
            {SAMPLE_REMINDERS.waitlist.map((entry, index) => (
              <li key={entry.name} className="flex items-center gap-4 px-5 py-3">
                <span className="font-mono text-sm text-ink-500">{index + 1}</span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-semibold text-ink">{entry.name}</span>
                  <span className="block truncate text-[13px] text-ink-500">{entry.wants}</span>
                </span>
                <Pill tone={entry.status.tone}>{entry.status.label}</Pill>
              </li>
            ))}
          </ol>
        </Card>
      </div>
    </Page>
  );
};

export default RemindersPage;
