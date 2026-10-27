import React, { useState } from 'react';
import { format, formatDistanceToNowStrict } from 'date-fns';

import { WORKSPACE_ROUTES } from '../../../platform/appCatalog';
import { useAppointments, useBusinessInfo, useWorkspaceScope } from '../api/queries';
import { useConversations } from '../api/useConversations';
import { StatusPill } from '../components/conversation';
import PatientPreviewDialog from '../components/PatientPreviewDialog';
import {
  Button,
  ButtonLink,
  Card,
  CardHeader,
  EmptyNote,
  Page,
  Pill,
  SampleBadge,
  StatCard,
  StatGrid,
  TextLink,
} from '../components/ui';
import { formatClock } from '../lib/conversations';
import { useTerms } from '../lib/terms';
import { isActiveAppointment } from '../lib/appointments';
import { hasWorkingHours, isAfterHours, onDay, useBusinessClock } from '../lib/time';
import { SAMPLE_FRONT_DESK } from '../sample/data';

const FrontDeskPage = () => {
  const { tenantName } = useWorkspaceScope();
  const terms = useTerms();
  const clock = useBusinessClock();
  const today = clock.now();
  const { data: appointments = [] } = useAppointments();
  const { data: businessInfo } = useBusinessInfo();
  const { conversations } = useConversations();
  const [previewOpen, setPreviewOpen] = useState(false);

  const bookedToday = appointments
    .filter(isActiveAppointment)
    .map((item) => clock.toZoned(item.created_at))
    .filter((created) => onDay(created, today));
  const bookedAfterHours = hasWorkingHours(businessInfo?.working_hours)
    ? `${bookedToday.filter((created) => isAfterHours(businessInfo.working_hours, created)).length} after hours`
    : 'Opening hours not set';

  const handoffs = conversations.filter((item) => item.status === 'human');

  return (
    <Page
      eyebrow={[tenantName, format(today, 'EEE, MMM d')].filter(Boolean).join(' · ')}
      title="Your front desk today"
      actions={
        <>
          <ButtonLink to={`${WORKSPACE_ROUTES.conversations}?channel=voice`}>Listen to a call</ButtonLink>
          <Button variant="primary" onClick={() => setPreviewOpen(true)}>
            See the {terms.customer} side
          </Button>
        </>
      }
    >
      <StatGrid>
        <StatCard
          accent
          sample
          label="Calls & chats handled"
          value={SAMPLE_FRONT_DESK.callsHandled}
          sub={`${SAMPLE_FRONT_DESK.missed} missed`}
          subTone="good"
        />
        <StatCard label="Appointments booked" value={bookedToday.length} sub={bookedAfterHours} />
        <StatCard label="Waiting for the team" value={handoffs.length} sub="Web chats and texts" />
        <StatCard
          sample
          label="No-show slots refilled"
          value={`${SAMPLE_FRONT_DESK.slotsRefilled.refilled} / ${SAMPLE_FRONT_DESK.slotsRefilled.cancelled}`}
          sub="From waitlist"
        />
      </StatGrid>

      <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_380px]">
        <Card className="overflow-hidden">
          <CardHeader
            title="Live conversations"
            className="pb-4"
            action={<TextLink to={WORKSPACE_ROUTES.conversations}>View all</TextLink>}
          />
          {conversations.length ? (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[620px] text-left text-sm">
                <thead className="bg-[#f7f6f2] text-xs uppercase tracking-[0.06em] text-ink-500">
                  <tr>
                    <th className="px-5 py-3 font-medium">Time</th>
                    <th className="px-3 py-3 font-medium">{terms.Customer}</th>
                    <th className="px-3 py-3 font-medium">Latest activity</th>
                    <th className="px-3 py-3 font-medium">Channel</th>
                    <th className="px-5 py-3 font-medium">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {conversations.slice(0, 6).map((item) => (
                    <tr key={item.id}>
                      <td className="px-5 py-3.5 font-mono font-medium text-ink">{formatClock(clock.toZoned(item.at))}</td>
                      <td className="px-3 py-3.5 text-ink">{item.name}</td>
                      <td className="max-w-[240px] truncate px-3 py-3.5 text-ink">{item.preview}</td>
                      <td className="px-3 py-3.5 text-ink-500">{item.channel}</td>
                      <td className="px-5 py-3.5">
                        <StatusPill status={item.status} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <EmptyNote>No web chats or text conversations yet.</EmptyNote>
          )}
        </Card>

        <div className="flex flex-col gap-5">
          <Card className="pb-5">
            <CardHeader
              title="Human team queue"
              action={handoffs.length ? <Pill tone="amber">{handoffs.length} open</Pill> : null}
            />
            {handoffs.length ? (
              <ul className="mt-4 space-y-2.5 px-5">
                {handoffs.slice(0, 3).map((item) => (
                  <li key={item.id} className="rounded-lg border border-line bg-[#f7f6f2] px-4 py-3">
                    <div className="flex items-baseline justify-between gap-3">
                      <span className="truncate text-sm font-semibold text-ink">
                        {item.name} · {item.channel}
                      </span>
                      {item.handedOffAt ? (
                        <span className="shrink-0 font-mono text-xs text-[#8a4b08]">
                          {formatDistanceToNowStrict(item.handedOffAt)}
                        </span>
                      ) : null}
                    </div>
                    <p className="mt-1 truncate text-[13px] text-ink-500">{item.assignee || 'Unassigned'}</p>
                  </li>
                ))}
              </ul>
            ) : (
              <EmptyNote className="py-6">Nothing waiting for the team.</EmptyNote>
            )}
            {handoffs.length ? (
              <div className="mt-4 px-5">
                <TextLink to={WORKSPACE_ROUTES.teamQueue}>Open team queue</TextLink>
              </div>
            ) : null}
          </Card>

          <Card className="pb-5">
            <CardHeader title="Cancellation just now" action={<SampleBadge />} />
            <p className="mt-1 px-5 text-sm text-ink-500">
              {SAMPLE_FRONT_DESK.cancellation.provider} · {SAMPLE_FRONT_DESK.cancellation.slot} slot opened. AI is
              texting the waitlist.
            </p>
            <ol className="mt-3 space-y-2 px-5 text-sm">
              {SAMPLE_FRONT_DESK.cancellation.offers.map((offer, index) => (
                <li key={offer.name} className="flex items-center justify-between">
                  <span className={index === 0 ? 'text-ink' : 'text-ink-500'}>
                    {index + 1}. {offer.name}
                  </span>
                  {offer.outcome === 'Accepted' ? (
                    <Pill tone="lime">{offer.outcome}</Pill>
                  ) : (
                    <span className="text-ink-500">{offer.outcome}</span>
                  )}
                </li>
              ))}
            </ol>
          </Card>
        </div>
      </div>

      <PatientPreviewDialog open={previewOpen} onOpenChange={setPreviewOpen} />
    </Page>
  );
};

export default FrontDeskPage;
