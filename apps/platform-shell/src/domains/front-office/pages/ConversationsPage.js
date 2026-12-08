import React, { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { format } from 'date-fns';
import { Check, Play } from 'lucide-react';

import { WORKSPACE_ROUTES } from '../../../platform/appCatalog';
import { useConversations } from '../api/useConversations';
import { useSmsInboxStream } from '../api/queries';
import ConversationDetail from '../components/ConversationDetail';
import { ConversationRow, StatusPill, Transcript } from '../components/conversation';
import {
  ButtonLink,
  Card,
  EmptyNote,
  FilterChips,
  Page,
  Pill,
  SampleBadge,
  inputClass,
} from '../components/ui';
import { formatWhen } from '../lib/conversations';
import { useTerms } from '../lib/terms';
import { useBusinessClock } from '../lib/time';
import { SAMPLE_VOICE_CALLS } from '../sample/data';

const FILTERS = [
  { value: 'all', label: 'All' },
  { value: 'voice', label: 'Voice' },
  { value: 'sms', label: 'SMS' },
  { value: 'chat', label: 'Web chat' },
  { value: 'team', label: 'Sent to team' },
  { value: 'urgent', label: 'Urgent' },
];

// Voice calls are not logged by the backend yet, so the Voice and Urgent views show sample calls.
const SAMPLE_FILTERS = new Set(['voice', 'urgent']);

const matchesFilter = (item, filter) => {
  if (filter === 'sms' || filter === 'chat') return item.kind === filter;
  if (filter === 'team') return item.status === 'human';
  return true;
};

const SampleCallDetail = ({ call }) => (
  <Card className="p-6">
    <div className="flex flex-wrap items-start justify-between gap-3">
      <div>
        <h2 className="font-display text-2xl font-semibold text-ink">{call.name}</h2>
        <p className="mt-1 text-sm text-ink-500">
          {call.phone} · {call.meta}
        </p>
      </div>
      <SampleBadge />
    </div>
    <div className="mt-5 flex items-center gap-4 rounded-lg border border-line bg-[#f7f6f2] px-4 py-3">
      <span className="flex h-9 w-9 items-center justify-center rounded-full bg-ink text-lime">
        <Play className="h-4 w-4 fill-current" />
      </span>
      <span className="h-1.5 flex-1 rounded-full bg-line">
        <span className="block h-full rounded-full bg-lime-bar" style={{ width: `${call.progress * 100}%` }} />
      </span>
      <span className="font-mono text-sm text-ink-700">{call.position}</span>
    </div>
    <div className="mt-4 rounded-lg border border-[#dfeab8] bg-lime-soft px-4 py-3">
      <p className="text-xs font-semibold uppercase tracking-[0.08em] text-lime-deep">AI summary</p>
      <p className="mt-1 text-sm text-ink">{call.summary}</p>
    </div>
    <div className="mb-2 mt-5 flex items-center justify-between">
      <h3 className="text-sm font-semibold text-ink">Transcript</h3>
      {call.translatedFrom ? <Pill>Translated from {call.translatedFrom}</Pill> : null}
    </div>
    <Transcript lines={call.transcript} />
    <h3 className="mt-5 text-sm font-semibold text-ink">Actions the AI took</h3>
    <ul className="mt-2 grid gap-2 sm:grid-cols-2">
      {call.actions.map((action) => (
        <li key={action} className="flex items-center gap-2 text-sm text-ink">
          <span className="flex h-5 w-5 items-center justify-center rounded-full bg-lime text-ink">
            <Check className="h-3 w-3" strokeWidth={3} />
          </span>
          {action}
        </li>
      ))}
    </ul>
  </Card>
);

const ConversationsPage = () => {
  const terms = useTerms();
  const clock = useBusinessClock();
  const [searchParams, setSearchParams] = useSearchParams();
  const filter = FILTERS.some((option) => option.value === searchParams.get('channel'))
    ? searchParams.get('channel')
    : 'all';
  const [search, setSearch] = useState('');
  const [selectedId, setSelectedId] = useState(null);
  const { conversations, isLoading } = useConversations();
  useSmsInboxStream();

  const isSampleView = SAMPLE_FILTERS.has(filter);
  const query = search.trim().toLowerCase();
  const matchesSearch = (...fields) => !query || fields.some((field) => field?.toLowerCase().includes(query));

  const realItems = conversations.filter((item) => matchesFilter(item, filter) && matchesSearch(item.name, item.preview));
  const sampleCalls = SAMPLE_VOICE_CALLS.filter(
    (call) => (filter === 'voice' || call.status.label === 'Urgent') && matchesSearch(call.name, call.preview),
  );

  const items = isSampleView ? sampleCalls : realItems;
  // Real threads are opened explicitly: loading an SMS thread marks it read on the server.
  const selected = items.find((item) => item.id === selectedId) || (isSampleView ? items[0] : null);

  const setFilter = (value) => {
    setSelectedId(null);
    setSearchParams(value === 'all' ? {} : { channel: value }, { replace: true });
  };

  return (
    <Page
      eyebrow={`Calls & chats · ${conversations.length} conversations`}
      title="Every conversation, recorded and searchable"
    >
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <FilterChips options={FILTERS} value={filter} onChange={setFilter} />
        <label className="flex items-center gap-3 text-sm text-ink-500">
          Search
          <input
            className={`${inputClass} lg:w-72`}
            placeholder="Name, phone or topic"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </label>
      </div>

      <div className="grid gap-5 lg:grid-cols-[360px_minmax(0,1fr)]">
        <Card className="self-start overflow-hidden">
          {isSampleView ? (
            <div className="flex items-center justify-between border-b border-line px-5 py-3 text-[13px] text-ink-500">
              Voice call logging is not connected yet.
              <SampleBadge />
            </div>
          ) : null}
          {items.length ? (
            <ul>
              {isSampleView
                ? sampleCalls.map((call) => (
                    <ConversationRow
                      key={call.id}
                      title={call.name}
                      time={call.time}
                      subtitle={call.preview}
                      selected={call.id === selected?.id}
                      onSelect={() => setSelectedId(call.id)}
                      tags={
                        <>
                          <Pill tone={call.status.tone}>{call.status.label}</Pill>
                          <Pill>{call.channel}</Pill>
                        </>
                      }
                    />
                  ))
                : realItems.map((item) => (
                    <ConversationRow
                      key={item.id}
                      title={item.name}
                      time={formatWhen(clock.toZoned(item.at))}
                      subtitle={item.preview}
                      selected={item.id === selected?.id}
                      onSelect={() => setSelectedId(item.id)}
                      tags={
                        <>
                          <StatusPill status={item.status} />
                          <Pill>{item.channel}</Pill>
                          {item.unread ? <Pill tone="blue">{item.unread} unread</Pill> : null}
                        </>
                      }
                    />
                  ))}
            </ul>
          ) : (
            <EmptyNote>
              {isLoading ? 'Loading conversations…' : `No ${terms.customer} conversations match this view.`}
            </EmptyNote>
          )}
        </Card>

        {selected ? (
          isSampleView ? (
            <SampleCallDetail call={selected} />
          ) : (
            <ConversationDetail
              key={selected.id}
              conversation={selected}
              subtitle={`${selected.channel} · ${selected.detail} · last activity ${
                selected.at ? format(clock.toZoned(selected.at), 'MMM d, H:mm') : 'unknown'
              }`}
              actions={
                selected.kind === 'chat' ? (
                  <ButtonLink to={`${WORKSPACE_ROUTES.liveChats}/${selected.sourceId}`}>Open live chat</ButtonLink>
                ) : null
              }
            />
          )
        ) : items.length ? (
          <Card className="flex items-center justify-center p-10">
            <p className="text-sm text-ink-500">Select a conversation to read the transcript.</p>
          </Card>
        ) : null}
      </div>
    </Page>
  );
};

export default ConversationsPage;
