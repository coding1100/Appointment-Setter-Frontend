import React from 'react';
import clsx from 'clsx';
import { ArrowRight } from 'lucide-react';

import { useAgents, useWorkspaceScope } from '../api/queries';
import { useTerms } from '../lib/terms';
import { SAMPLE_PATIENT_CHAT } from '../sample/data';
import { Dialog, SampleBadge } from './ui';

/** What a customer sees when they text or chat with the business: a phone-sized sample thread. */
const PatientPreviewDialog = ({ open, onOpenChange }) => {
  const { tenantName } = useWorkspaceScope();
  const { data: agents } = useAgents();
  const terms = useTerms();
  const agentName = agents?.[0]?.name || 'Ava';
  const businessName = tenantName || terms.Business;

  return (
    <Dialog open={open} onOpenChange={onOpenChange} title={`The ${terms.customer} side`} className="max-w-sm">
      <SampleBadge />
      <div className="mt-3 overflow-hidden rounded-2xl border border-line bg-canvas">
        <div className="flex items-center gap-3 border-b border-line bg-white px-4 py-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-full bg-lime font-bold text-ink">
            {businessName.charAt(0).toUpperCase()}
          </span>
          <span>
            <span className="block font-semibold text-ink">{businessName}</span>
            <span className="block text-xs text-ink-500">Usually replies instantly</span>
          </span>
        </div>
        <div className="space-y-2.5 px-3 py-4 text-sm">
          <p className="text-center text-xs text-ink-500">{SAMPLE_PATIENT_CHAT.timestamp}</p>
          {SAMPLE_PATIENT_CHAT.messages.map((message, index) =>
            message.from === 'slots' ? (
              <div key={index} className="flex flex-wrap gap-1.5">
                {message.slots.map((slot) => (
                  <span
                    key={slot}
                    className="rounded-full border border-lime-bar bg-lime-soft px-3 py-1.5 text-xs font-semibold text-ink"
                  >
                    {slot}
                  </span>
                ))}
              </div>
            ) : (
              <p
                key={index}
                className={clsx(
                  'max-w-[85%] rounded-2xl px-3.5 py-2',
                  message.from === 'customer'
                    ? 'ml-auto rounded-br-sm bg-ink text-white'
                    : 'rounded-bl-sm border border-line bg-white text-ink',
                )}
              >
                {message.text.replace('Ava', agentName)}
              </p>
            ),
          )}
        </div>
        <div className="flex items-center gap-2 border-t border-line bg-white px-3 py-2.5">
          <span className="flex-1 rounded-full border border-line px-4 py-2 text-sm text-ink-500">Text message</span>
          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-ink text-lime">
            <ArrowRight className="h-4 w-4" />
          </span>
        </div>
      </div>
    </Dialog>
  );
};

export default PatientPreviewDialog;
