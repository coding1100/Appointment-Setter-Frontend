import React, { useState } from 'react';
import { format, formatDistanceToNowStrict } from 'date-fns';

import { WORKSPACE_ROUTES } from '../../../platform/appCatalog';
import { useConversations } from '../api/useConversations';
import ConversationDetail from '../components/ConversationDetail';
import { ConversationRow } from '../components/conversation';
import { ButtonLink, Card, EmptyNote, Page, Pill, UnderlineTabs } from '../components/ui';
import { formatWhen } from '../lib/conversations';
import { useTerms } from '../lib/terms';
import { useBusinessClock } from '../lib/time';

const HANDOFF_REASONS = {
  chat: 'A team member took over this web chat from the AI.',
  sms: 'They replied to an automated text. Replies always go to a person, and the sequence is paused.',
};

const TeamQueuePage = () => {
  const terms = useTerms();
  const clock = useBusinessClock();
  const { conversations, isLoading } = useConversations();
  const [tab, setTab] = useState('open');
  const [selectedId, setSelectedId] = useState(null);

  const open = conversations.filter((item) => item.status === 'human');
  // Only open hand-offs are real today: the live chat API drops closed sessions and
  // nothing records business-side hand-offs yet.
  const items = tab === 'open' ? open : [];
  // Opened explicitly: loading an SMS thread marks it read on the server.
  const selected = items.find((item) => item.id === selectedId) || null;

  return (
    <Page eyebrow="Team queue · worked by your team" title="When the AI can't finish, a person does">
      <UnderlineTabs
        value={tab}
        onChange={(value) => {
          setTab(value);
          setSelectedId(null);
        }}
        options={[
          { value: 'open', label: `Open · ${open.length}` },
          { value: 'business', label: `Waiting on ${terms.business}` },
          { value: 'done', label: 'Done today' },
        ]}
      />

      <div className="grid gap-5 lg:grid-cols-[360px_minmax(0,1fr)]">
        <Card className="self-start overflow-hidden">
          {items.length ? (
            <ul>
              {items.map((item) => (
                <ConversationRow
                  key={item.id}
                  highlight="amber"
                  title={item.name}
                  time={item.handedOffAt ? formatDistanceToNowStrict(item.handedOffAt) : formatWhen(clock.toZoned(item.at))}
                  subtitle={item.preview}
                  selected={item.id === selected?.id}
                  onSelect={() => setSelectedId(item.id)}
                  tags={
                    <>
                      <Pill tone="blue">{item.channel}</Pill>
                      <Pill>{item.assignee || 'Unassigned'}</Pill>
                    </>
                  }
                />
              ))}
            </ul>
          ) : (
            <EmptyNote>
              {tab === 'business'
                ? `Hand-offs to ${terms.business} staff are not tracked yet.`
                : tab === 'done'
                  ? 'Resolved conversations are not kept in this list yet.'
                  : isLoading
                    ? 'Loading queue…'
                    : 'Nothing waiting for the team.'}
            </EmptyNote>
          )}
        </Card>

        {selected ? (
          <ConversationDetail
            key={selected.id}
            conversation={selected}
            subtitle={[
              selected.handedOffAt ? `Handed off ${format(clock.toZoned(selected.handedOffAt), 'MMM d, H:mm')}` : null,
              selected.assignee ? `assigned to ${selected.assignee}` : 'unassigned',
            ]
              .filter(Boolean)
              .join(' · ')}
            actions={
              selected.kind === 'chat' ? (
                <ButtonLink to={`${WORKSPACE_ROUTES.liveChats}/${selected.sourceId}`}>Open live chat</ButtonLink>
              ) : null
            }
          >
            <div className="mt-4 rounded-lg border border-[#f3d7a7] bg-[#fff6ea] px-4 py-3">
              <p className="text-xs font-semibold uppercase tracking-[0.08em] text-[#8a4b08]">Why it's with the team</p>
              <p className="mt-1 text-sm text-ink">{HANDOFF_REASONS[selected.kind]}</p>
            </div>
          </ConversationDetail>
        ) : items.length ? (
          <Card className="flex items-center justify-center p-10">
            <p className="text-sm text-ink-500">Select a conversation to pick it up.</p>
          </Card>
        ) : null}
      </div>
    </Page>
  );
};

export default TeamQueuePage;
