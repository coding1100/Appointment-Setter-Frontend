import React from 'react';
import clsx from 'clsx';

import { STATUS_PILLS } from '../lib/conversations';
import { useTerms } from '../lib/terms';
import { Pill } from './ui';

export const StatusPill = ({ status }) => {
  const pill = STATUS_PILLS[status];
  return pill ? <Pill tone={pill.tone}>{pill.label}</Pill> : null;
};

/** Selectable row in a conversation list; the selected row gets the lime rail from the design. */
export const ConversationRow = ({ title, time, subtitle, tags, selected, highlight = 'lime', onSelect }) => (
  <li>
    <button
      type="button"
      onClick={onSelect}
      aria-pressed={selected}
      className={clsx(
        'w-full border-b border-l-4 border-b-line px-5 py-4 text-left transition last:border-b-0',
        selected
          ? highlight === 'amber'
            ? 'border-l-[#f0a43a] bg-[#fff6ea]'
            : 'border-l-lime bg-lime-soft'
          : 'border-l-transparent hover:bg-[#faf9f6]',
      )}
    >
      <span className="flex items-baseline justify-between gap-3">
        <span className="truncate font-semibold text-ink">{title}</span>
        <span className="shrink-0 font-mono text-sm text-ink-700">{time}</span>
      </span>
      {subtitle ? <span className="mt-1 block truncate text-sm text-ink-500">{subtitle}</span> : null}
      {tags ? <span className="mt-2 flex flex-wrap gap-1.5">{tags}</span> : null}
    </button>
  </li>
);

const SPEAKER_STYLES = {
  bot: 'text-lime-deep',
  human: 'text-[#8a4b08]',
};

/** Two-column speaker/text transcript, as in the call detail design. */
export const Transcript = ({ lines }) => {
  const terms = useTerms();
  const speakerLabel = {
    customer: terms.Customer,
    bot: 'AI',
    human: 'Team',
    system: 'System',
    business: terms.Business,
  };

  return (
    <ol className="divide-y divide-line border-y border-line">
      {lines.map((line, index) => (
        <li key={line.id || index} className="grid grid-cols-[90px_1fr] gap-3 py-2.5 text-sm">
          <span className={clsx('font-semibold', SPEAKER_STYLES[line.speaker] || 'text-ink')}>
            {speakerLabel[line.speaker] || line.speaker}
          </span>
          <span className="whitespace-pre-line text-ink">{line.text}</span>
        </li>
      ))}
    </ol>
  );
};
