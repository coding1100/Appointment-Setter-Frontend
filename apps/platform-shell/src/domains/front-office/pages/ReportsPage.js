import React, { useState } from 'react';
import { format, subMonths } from 'date-fns';
import { Bar, BarChart, LabelList, Legend, ResponsiveContainer, Tooltip, XAxis } from 'recharts';

import { useAppointments, useBusinessInfo } from '../api/queries';
import { Button, Card, CardHeader, Page, SampleBadge, StatCard, StatGrid } from '../components/ui';
import { isActiveAppointment } from '../lib/appointments';
import { hasWorkingHours, isAfterHours, useBusinessClock } from '../lib/time';
import { SAMPLE_REPORTS } from '../sample/data';

const MONTHS_BACK = 6;
const BAR_COLORS = { ai: '#a3c41f', team: '#3a3b3f' };
const REASON_COLORS = { true: '#3a3b3f', false: '#a3c41f', null: '#bdbcb5' };
const TOP_REASON_SHARE = Math.max(...SAMPLE_REPORTS.reasons.map((reason) => reason.share));

const ReportsPage = () => {
  const clock = useBusinessClock();
  const now = clock.now();
  const [monthsAgo, setMonthsAgo] = useState(0);
  const month = subMonths(now, monthsAgo);
  const { data: appointments = [] } = useAppointments();
  const { data: businessInfo } = useBusinessInfo();

  const bookedInMonth = appointments
    .filter(isActiveAppointment)
    .map((item) => clock.toZoned(item.created_at))
    .filter((created) => created && format(created, 'yyyy-MM') === format(month, 'yyyy-MM'));
  const hoursKnown = hasWorkingHours(businessInfo?.working_hours);
  const afterHours = hoursKnown
    ? bookedInMonth.filter((created) => isAfterHours(businessInfo.working_hours, created)).length
    : null;

  return (
    <Page
      eyebrow={`Reports · ${format(month, 'MMMM')}`}
      title="What the front office did this month"
      actions={
        <>
          <select
            aria-label="Month"
            className="rounded-lg border border-line bg-white px-3 py-2.5 text-sm font-semibold text-ink"
            value={monthsAgo}
            onChange={(event) => setMonthsAgo(Number(event.target.value))}
          >
            {Array.from({ length: MONTHS_BACK }, (_, index) => (
              <option key={index} value={index}>
                {format(subMonths(now, index), 'MMMM yyyy')}
              </option>
            ))}
          </select>
          <Button variant="primary" onClick={() => window.print()}>
            Download PDF
          </Button>
        </>
      }
    >
      <StatGrid>
        <StatCard accent sample label="Calls & chats handled" value={SAMPLE_REPORTS.callsHandled} sub="0 missed" subTone="good" />
        <StatCard label="Appointments booked" value={bookedInMonth.length.toLocaleString()} sub={hoursKnown ? `${afterHours} after hours` : 'Opening hours not set'} />
        <StatCard
          sample
          label="Finished by AI alone"
          value={`${SAMPLE_REPORTS.finishedByAi.ai}%`}
          sub={`${SAMPLE_REPORTS.finishedByAi.team}% by your team`}
        />
        <StatCard sample label="Staff phone hours saved" value="–" sub="Set after baseline" />
      </StatGrid>

      <div className="grid gap-5 xl:grid-cols-2">
        <Card className="pb-4">
          <CardHeader title="Conversations per week" action={<SampleBadge />} />
          <div className="mt-2 h-72 px-3">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={SAMPLE_REPORTS.weeks} margin={{ top: 28, right: 8, left: 8, bottom: 0 }}>
                <XAxis dataKey="label" tickLine={false} axisLine={false} tick={{ fontSize: 13, fill: '#5b5d63' }} />
                <Tooltip cursor={{ fill: '#f4f3ee' }} />
                <Legend align="right" verticalAlign="top" iconType="square" wrapperStyle={{ fontSize: 13, top: -4 }} />
                <Bar dataKey="team" name="Team" stackId="total" fill={BAR_COLORS.team} maxBarSize={60} />
                <Bar dataKey="ai" name="AI" stackId="total" fill={BAR_COLORS.ai} radius={[6, 6, 0, 0]} maxBarSize={60}>
                  <LabelList
                    position="top"
                    valueAccessor={(entry) => (entry.ai + entry.team).toLocaleString()}
                    style={{ fontFamily: 'JetBrains Mono', fontSize: 13, fill: '#131416' }}
                  />
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card className="pb-5">
          <CardHeader title="Why people called" action={<SampleBadge />} />
          <ul className="mt-4 space-y-3 px-5">
            {SAMPLE_REPORTS.reasons.map((reason) => (
              <li key={reason.label} className="grid grid-cols-[150px_1fr_40px] items-center gap-3 text-sm">
                <span className="text-ink">{reason.label}</span>
                <span className="h-2.5 rounded-full bg-[#ecebe6]">
                  <span
                    className="block h-full rounded-full"
                    style={{ width: `${(reason.share / TOP_REASON_SHARE) * 100}%`, backgroundColor: REASON_COLORS[reason.routed] }}
                  />
                </span>
                <span className="text-right font-mono text-ink">{reason.share}%</span>
              </li>
            ))}
          </ul>
          <p className="mt-4 px-5 text-[13px] text-ink-500">Dark bars = topics routed to a person by design.</p>
        </Card>
      </div>

      <Card className="flex flex-wrap items-center justify-between gap-3 border-[#dfeab8] bg-lime-soft p-5">
        <div>
          <h2 className="font-display text-lg font-semibold text-ink">After-hours bookings</h2>
          <p className="mt-0.5 text-sm text-ink-500">
            {hoursKnown
              ? `Visits booked while the office was closed in ${format(month, 'MMMM')}.`
              : 'Set opening hours to see bookings made while the office was closed.'}
          </p>
        </div>
        <span className="font-mono text-3xl font-medium text-ink">{hoursKnown ? afterHours : '–'}</span>
      </Card>
    </Page>
  );
};

export default ReportsPage;
