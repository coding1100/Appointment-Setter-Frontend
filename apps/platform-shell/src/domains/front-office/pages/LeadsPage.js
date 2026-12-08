import React, { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { format } from 'date-fns';
import clsx from 'clsx';

import { smsAPI } from '../../../shared/api/client';
import { smsKeys, useSmsLeads, useWorkspaceScope } from '../api/queries';
import {
  Button,
  Card,
  Dialog,
  EmptyNote,
  ErrorNote,
  Field,
  KeyValueList,
  Page,
  Pill,
  StatCard,
  StatGrid,
  inputClass,
} from '../components/ui';
import { useTerms } from '../lib/terms';
import { useBusinessClock } from '../lib/time';
import { SAMPLE_LEADS } from '../sample/data';

const LEAD_STATUS = {
  new: { tone: 'blue', label: 'New' },
  active: { tone: 'lime', label: 'In sequence' },
  replied: { tone: 'amber', label: 'Replied' },
  opted_out: { tone: 'red', label: 'Opted out' },
  completed: { tone: 'neutral', label: 'Completed' },
};

const LeadStatus = ({ status }) => {
  const pill = LEAD_STATUS[status] || { tone: 'neutral', label: status };
  return <Pill tone={pill.tone}>{pill.label}</Pill>;
};

const AddLeadDialog = ({ open, onOpenChange }) => {
  const { tenantId } = useWorkspaceScope();
  const queryClient = useQueryClient();
  const [form, setForm] = useState({ phone_number: '', name: '', source: '' });

  const addLead = useMutation({
    mutationFn: () =>
      smsAPI.createLead(tenantId, {
        phone_number: form.phone_number.trim(),
        name: form.name.trim() || undefined,
        source: form.source.trim() || undefined,
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: smsKeys.leads(tenantId) });
      setForm({ phone_number: '', name: '', source: '' });
      onOpenChange(false);
    },
  });

  const update = (key) => (event) => setForm((current) => ({ ...current, [key]: event.target.value }));

  return (
    <Dialog open={open} onOpenChange={onOpenChange} title="Add lead">
      <form
        className="space-y-4"
        onSubmit={(event) => {
          event.preventDefault();
          addLead.mutate();
        }}
      >
        <Field label="Phone (E.164)">
          <input className={inputClass} placeholder="+14155550123" value={form.phone_number} onChange={update('phone_number')} required />
        </Field>
        <Field label="Name">
          <input className={inputClass} value={form.name} onChange={update('name')} />
        </Field>
        <Field label="Source">
          <input className={inputClass} placeholder="Website form, Google Ads…" value={form.source} onChange={update('source')} />
        </Field>
        <p className="text-[13px] text-ink-500">A lead with the same phone number is merged, not duplicated.</p>
        <ErrorNote error={addLead.error} />
        <div className="flex justify-end">
          <Button type="submit" variant="primary" disabled={addLead.isPending}>
            Add lead
          </Button>
        </div>
      </form>
    </Dialog>
  );
};

const LeadsPage = () => {
  const terms = useTerms();
  const clock = useBusinessClock();
  const { canUseSms } = useWorkspaceScope();
  const { data: leads = [], isLoading, error } = useSmsLeads();
  const [selectedId, setSelectedId] = useState(null);
  const [adding, setAdding] = useState(false);

  const selected = leads.find((lead) => lead.id === selectedId) || leads[0] || null;
  const newLeads = leads.filter((lead) => lead.status === 'new').length;

  return (
    <Page
      eyebrow="Leads · web forms, ads, missed calls, chat"
      title="Every new inquiry contacted in under a minute"
      actions={
        canUseSms ? (
          <Button variant="primary" onClick={() => setAdding(true)}>
            Add lead
          </Button>
        ) : null
      }
    >
      <StatGrid>
        <StatCard accent sample label="Avg time to first contact" value={SAMPLE_LEADS.avgFirstContact} />
        <StatCard label="New leads" value={newLeads} sub={`${leads.length} in total`} />
        <StatCard sample label="Qualified" value={SAMPLE_LEADS.qualified} />
        <StatCard sample label="Booked" value={SAMPLE_LEADS.booked} />
      </StatGrid>

      {!canUseSms ? (
        <Card>
          <EmptyNote>Leads come from SMS Outreach, which is not enabled for your account.</EmptyNote>
        </Card>
      ) : (
        <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_380px]">
          <Card className="self-start overflow-hidden">
            <ErrorNote error={error} />
            {leads.length ? (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[560px] text-left text-sm">
                  <thead className="bg-[#f7f6f2] text-xs uppercase tracking-[0.06em] text-ink-500">
                    <tr>
                      <th className="px-5 py-3 font-medium">Lead</th>
                      <th className="px-3 py-3 font-medium">Phone</th>
                      <th className="px-3 py-3 font-medium">Source</th>
                      <th className="px-3 py-3 font-medium">Status</th>
                      <th className="px-5 py-3 font-medium">Added</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-line">
                    {leads.map((lead) => (
                      <tr
                        key={lead.id}
                        onClick={() => setSelectedId(lead.id)}
                        className={clsx(
                          'cursor-pointer border-l-4 transition',
                          lead.id === selected?.id ? 'border-l-lime bg-lime-soft' : 'border-l-transparent hover:bg-[#faf9f6]',
                        )}
                      >
                        <td className="px-5 py-3.5">
                          <button
                            type="button"
                            className="font-semibold text-ink focus-visible:underline"
                            onClick={() => setSelectedId(lead.id)}
                          >
                            {lead.name || 'Unnamed'}
                          </button>
                        </td>
                        <td className="px-3 py-3.5 font-mono text-ink-700">{lead.phone_number}</td>
                        <td className="px-3 py-3.5 text-ink-500">{lead.source || 'Unknown'}</td>
                        <td className="px-3 py-3.5">
                          <LeadStatus status={lead.status} />
                        </td>
                        <td className="px-5 py-3.5 text-ink-500">
                          {lead.created_at ? format(clock.toZoned(lead.created_at), 'MMM d') : ''}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <EmptyNote>{isLoading ? 'Loading leads…' : `No leads yet. Add one to start reaching new ${terms.customers}.`}</EmptyNote>
            )}
          </Card>

          {selected ? (
            <Card className="self-start p-5">
              <div className="flex items-start justify-between gap-3">
                <h2 className="font-display text-xl font-semibold text-ink">{selected.name || selected.phone_number}</h2>
                <LeadStatus status={selected.status} />
              </div>
              <p className="mt-1 text-[13px] text-ink-500">
                {selected.source || 'Unknown source'}
                {selected.created_at ? ` · added ${format(clock.toZoned(selected.created_at), 'MMM d, H:mm')}` : ''}
              </p>
              <h3 className="mt-5 text-sm font-semibold text-ink">Details</h3>
              <KeyValueList
                className="mt-2"
                rows={[
                  { label: 'Phone', value: selected.phone_number },
                  ...Object.entries(selected.merge_fields || {}).map(([key, value]) => ({
                    label: key.replace(/_/g, ' '),
                    value: String(value),
                  })),
                ]}
              />
            </Card>
          ) : null}
        </div>
      )}

      <AddLeadDialog open={adding} onOpenChange={setAdding} />
    </Page>
  );
};

export default LeadsPage;
