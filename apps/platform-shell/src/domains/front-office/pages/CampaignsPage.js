import React, { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import clsx from 'clsx';

import { smsAPI } from '../../../shared/api/client';
import { WORKSPACE_ROUTES } from '../../../platform/appCatalog';
import { smsKeys, useSmsLeads, useSmsNumbers, useSmsSuppressions, useWorkspaceScope } from '../api/queries';
import {
  Button,
  ButtonLink,
  Card,
  CardHeader,
  CheckBox,
  Dialog,
  EmptyNote,
  ErrorNote,
  Field,
  Page,
  SampleBadge,
  inputClass,
} from '../components/ui';
import { useBusinessClock } from '../lib/time';
import { SAMPLE_AUTOMATIONS } from '../sample/data';

const EMPTY_CAMPAIGN = { name: '', from_phone_number: '', body: '', to_numbers: '', include_leads: true, throttle_per_min: 60 };

const splitNumbers = (value) =>
  value
    .split(/[\n,]/)
    .map((entry) => entry.trim())
    .filter(Boolean);

const NewCampaignDialog = ({ open, onOpenChange }) => {
  const { tenantId } = useWorkspaceScope();
  const queryClient = useQueryClient();
  const { data: leads = [] } = useSmsLeads();
  const { data: numbers = [] } = useSmsNumbers(open);
  const clock = useBusinessClock();
  const [form, setForm] = useState(EMPTY_CAMPAIGN);
  const [result, setResult] = useState(null);
  // Create and start are separate calls; if start fails, retrying starts the draft instead of creating a duplicate.
  const [draftId, setDraftId] = useState(null);

  const createCampaign = useMutation({
    mutationFn: async () => {
      const campaignId =
        draftId ||
        (
          await smsAPI.createCampaign(tenantId, {
          name: form.name,
          from_phone_number: form.from_phone_number || undefined,
          steps: [{ body: form.body, delay_minutes: 0 }],
          throttle_per_min: Number(form.throttle_per_min) || 60,
          timezone: clock.timeZone,
          respect_quiet_hours: true,
          lead_ids: form.include_leads ? leads.map((lead) => lead.id) : [],
          to_numbers: splitNumbers(form.to_numbers),
        })
        ).data.id;
      setDraftId(campaignId);
      return (await smsAPI.startCampaign(tenantId, campaignId)).data;
    },
    onSuccess: (started) => {
      setDraftId(null);
      setResult(started);
      setForm(EMPTY_CAMPAIGN);
      queryClient.invalidateQueries({ queryKey: smsKeys.all });
    },
  });

  const update = (key) => (event) => setForm((current) => ({ ...current, [key]: event.target.value }));
  const hasRecipients = splitNumbers(form.to_numbers).length > 0 || (form.include_leads && leads.length > 0);

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (!next) setResult(null);
        onOpenChange(next);
      }}
      title="New text campaign"
    >
      {result ? (
        <div className="space-y-4">
          <p className="text-sm text-ink">
            Campaign started: {result.enrolled} enrolled, {result.scheduled} scheduled, {result.suppressed} suppressed.
          </p>
          <div className="flex justify-end">
            <Button variant="primary" onClick={() => setResult(null)}>
              Create another
            </Button>
          </div>
        </div>
      ) : (
        <form
          className="space-y-4"
          onSubmit={(event) => {
            event.preventDefault();
            createCampaign.mutate();
          }}
        >
          <Field label="Name">
            <input className={inputClass} value={form.name} onChange={update('name')} required />
          </Field>
          <Field label="From number">
            <select className={inputClass} value={form.from_phone_number} onChange={update('from_phone_number')}>
              <option value="">First SMS-capable number</option>
              {numbers.map((number) => (
                <option key={number.phone_number} value={number.phone_number}>
                  {number.phone_number}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Message">
            <textarea
              className={clsx(inputClass, 'min-h-[110px]')}
              value={form.body}
              onChange={update('body')}
              placeholder="Hi {{name}}, ..."
              required
            />
            <span className="text-xs text-ink-500">
              Tokens: {'{{name}}'}, {'{{phone_number}}'} and any custom lead fields.
            </span>
          </Field>
          <Field label="Send to (one number per line)">
            <textarea
              className={clsx(inputClass, 'min-h-[80px]')}
              value={form.to_numbers}
              onChange={update('to_numbers')}
              placeholder={'+14155550123\n+14155550124'}
            />
          </Field>
          <CheckBox
            checked={form.include_leads}
            onChange={(checked) => setForm((current) => ({ ...current, include_leads: checked }))}
            label={`Also include existing leads (${leads.length})`}
          />
          <Field label="Messages per minute" className="max-w-[200px]">
            <input type="number" min="1" max="600" className={inputClass} value={form.throttle_per_min} onChange={update('throttle_per_min')} />
          </Field>
          <ErrorNote error={createCampaign.error} />
          <div className="flex items-center justify-between gap-3">
            <span className="text-xs text-ink-500">Opted-out numbers are skipped automatically.</span>
            <Button type="submit" variant="primary" disabled={createCampaign.isPending || !hasRecipients}>
              {draftId ? 'Start campaign' : 'Create and start'}
            </Button>
          </div>
        </form>
      )}
    </Dialog>
  );
};

const SuppressionsCard = () => {
  const { tenantId } = useWorkspaceScope();
  const queryClient = useQueryClient();
  const { data: suppressions = [], isLoading } = useSmsSuppressions();
  const [phone, setPhone] = useState('');

  const addSuppression = useMutation({
    mutationFn: () => smsAPI.addSuppression(tenantId, { phone_number: phone.trim(), reason: 'manual' }),
    onSuccess: () => {
      setPhone('');
      queryClient.invalidateQueries({ queryKey: smsKeys.suppressions(tenantId) });
    },
  });

  return (
    <Card className="pb-3">
      <CardHeader title="Do not text" subtitle="STOP replies are added automatically. Add numbers by hand below." />
      <form
        className="mt-4 flex gap-2 px-5"
        onSubmit={(event) => {
          event.preventDefault();
          addSuppression.mutate();
        }}
      >
        <input className={inputClass} placeholder="+14155550123" value={phone} onChange={(event) => setPhone(event.target.value)} required />
        <Button type="submit" disabled={addSuppression.isPending}>
          Add
        </Button>
      </form>
      <div className="px-5 pt-2">
        <ErrorNote error={addSuppression.error} />
      </div>
      {suppressions.length ? (
        <ul className="mt-3 divide-y divide-line border-t border-line">
          {suppressions.map((entry) => (
            <li key={entry.id} className="flex justify-between px-5 py-2.5 text-sm">
              <span className="font-mono text-ink">{entry.phone_number}</span>
              <span className="text-ink-500">{entry.reason.replace('_', ' ')}</span>
            </li>
          ))}
        </ul>
      ) : (
        <EmptyNote className="py-5">{isLoading ? 'Loading…' : 'No numbers blocked.'}</EmptyNote>
      )}
    </Card>
  );
};

const CampaignsPage = () => {
  const { canUseSms } = useWorkspaceScope();
  const [selectedKey, setSelectedKey] = useState(SAMPLE_AUTOMATIONS[0].key);
  const [creating, setCreating] = useState(false);
  const selected = SAMPLE_AUTOMATIONS.find((automation) => automation.key === selectedKey);

  return (
    <Page
      eyebrow="Campaigns · AI reaches out by text and call"
      title="People brought back without anyone dialing"
      actions={
        canUseSms ? (
          <>
            <ButtonLink to={WORKSPACE_ROUTES.smsSettings}>Text line settings</ButtonLink>
            <ButtonLink to={WORKSPACE_ROUTES.smsTest}>Send a test text</ButtonLink>
            <Button variant="primary" onClick={() => setCreating(true)}>
              New campaign
            </Button>
          </>
        ) : null
      }
    >
      <div className="flex items-center justify-between">
        <h2 className="font-display text-lg font-semibold text-ink">Automations</h2>
        <SampleBadge />
      </div>
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {SAMPLE_AUTOMATIONS.map((automation) => (
          <button
            key={automation.key}
            type="button"
            onClick={() => setSelectedKey(automation.key)}
            aria-pressed={automation.key === selectedKey}
            className={clsx(
              'rounded-xl border bg-white p-5 text-left transition',
              automation.key === selectedKey ? 'border-2 border-ink' : 'border-line hover:border-ink-500',
            )}
          >
            <span className="flex items-center justify-between gap-3">
              <span className="font-display text-lg font-semibold text-ink">{automation.name}</span>
              <CheckBox checked={automation.enabled} label={automation.enabled ? 'On' : 'Off'} />
            </span>
            <span className="mt-2 block text-sm text-ink-500">{automation.description}</span>
            <span className="mt-4 flex gap-4 border-t border-line pt-3 text-sm text-ink-500">
              {automation.stats.map(([value, label]) => (
                <span key={label || value}>
                  <span className="font-mono font-medium text-ink">{value}</span> {label}
                </span>
              ))}
            </span>
          </button>
        ))}
      </div>

      <Card className="pb-3">
        <CardHeader
          title={`${selected.name} · steps`}
          subtitle="Stops as soon as the person books or opts out"
          action={<SampleBadge />}
        />
        <ol className="mt-3 divide-y divide-line border-t border-line">
          {selected.steps.map((step) => (
            <li key={step.when} className="grid gap-2 px-5 py-3 text-sm sm:grid-cols-[150px_1fr]">
              <span className="font-mono font-medium text-ink">{step.when}</span>
              <span>
                <span className="text-ink">{step.body}</span>
                {step.result ? <span className="mt-0.5 block text-[13px] text-ink-500">{step.result}</span> : null}
              </span>
            </li>
          ))}
        </ol>
      </Card>

      {canUseSms ? <SuppressionsCard /> : null}
      <NewCampaignDialog open={creating} onOpenChange={setCreating} />
    </Page>
  );
};

export default CampaignsPage;
