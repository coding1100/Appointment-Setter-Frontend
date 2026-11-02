import React, { useState } from 'react';
import { useController, useForm } from 'react-hook-form';
import { useMutation, useQueryClient } from '@tanstack/react-query';

import { agentAPI } from '../../../shared/api/client';
import { WORKSPACE_ROUTES } from '../../../platform/appCatalog';
import { AGENT_LANGUAGES } from '../../../components/Agents/useAgentForm';
import OpeningHoursFields, { openingHoursError } from '../../../components/Agents/OpeningHoursFields';
import { useAgents, useVoices, useWorkspaceScope } from '../api/queries';
import {
  Button,
  ButtonLink,
  Card,
  CardHeader,
  CheckBox,
  EmptyNote,
  ErrorNote,
  Field,
  KeyValueList,
  Page,
  Pill,
  SampleBadge,
  inputClass,
} from '../components/ui';
import { useTerms } from '../lib/terms';
import { summarizeWorkingHours } from '../lib/time';
import { SAMPLE_AGENT } from '../sample/data';

const toFormValues = (agent) => ({
  name: agent?.name || '',
  voice_id: agent?.voice_id || '',
  language: agent?.language || 'en-US',
  greeting_message: agent?.greeting_message || '',
  timezone: agent?.timezone || '',
  working_hours: agent?.working_hours || {},
});

// Keep the saved value selectable even if the catalogue no longer lists it, so saving never swaps it silently.
const withSavedOption = (options, savedValue, valueOf, savedOption) =>
  !savedValue || options.some((option) => valueOf(option) === savedValue) ? options : [savedOption, ...options];

const AgentForm = ({ agent, voices }) => {
  const { tenantId } = useWorkspaceScope();
  const queryClient = useQueryClient();
  const { register, handleSubmit, reset, formState, control } = useForm({ defaultValues: toFormValues(agent) });
  const { field: timezone } = useController({ name: 'timezone', control });
  const { field: workingHours, fieldState: hoursState } = useController({
    name: 'working_hours',
    control,
    rules: { validate: (hours, values) => openingHoursError(values.timezone, hours) || true },
  });
  const voiceOptions = withSavedOption(voices, agent.voice_id, (voice) => voice.voice_id, {
    voice_id: agent.voice_id,
    name: agent.voice_id,
    category: 'current',
  });
  const languageOptions = withSavedOption(AGENT_LANGUAGES, agent.language, (language) => language.code, {
    code: agent.language,
    name: agent.language,
  });

  const save = useMutation({
    mutationFn: (values) => agentAPI.updateAgent(agent.id, values),
    onSuccess: (response) => {
      queryClient.invalidateQueries({ queryKey: ['agents', tenantId] });
      reset(toFormValues(response.data));
    },
  });

  return (
    <form id="agent-form" className="mt-4 space-y-4 px-5" onSubmit={handleSubmit((values) => save.mutate(values))}>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Agent name">
          <input className={inputClass} {...register('name', { required: true })} />
        </Field>
        <Field label="Voice">
          <select className={inputClass} {...register('voice_id')}>
            {voiceOptions.map((voice) => (
              <option key={voice.voice_id} value={voice.voice_id}>
                {voice.name} · {voice.category}
              </option>
            ))}
          </select>
        </Field>
      </div>
      <Field label="Greeting">
        <textarea className={`${inputClass} min-h-[84px]`} {...register('greeting_message', { required: true, minLength: 10 })} />
      </Field>
      <Field label="Language" className="max-w-xs">
        <select className={inputClass} {...register('language')}>
          {languageOptions.map((language) => (
            <option key={language.code} value={language.code}>
              {language.name}
            </option>
          ))}
        </select>
      </Field>
      <OpeningHoursFields
        timezone={timezone.value}
        workingHours={workingHours.value}
        onTimezoneChange={timezone.onChange}
        onHoursChange={workingHours.onChange}
        error={hoursState.error?.message}
        inputClassName={inputClass}
      />
      {formState.errors.greeting_message ? (
        <p className="text-sm text-[#b42318]">The greeting needs at least 10 characters.</p>
      ) : null}
      <ErrorNote error={save.error} />
      {save.isSuccess && !formState.isDirty ? <p className="text-sm font-semibold text-lime-deep">Saved.</p> : null}
      {save.isPending ? <p className="text-sm text-ink-500">Saving…</p> : null}
    </form>
  );
};

const AiAgentPage = () => {
  const { tenantId } = useWorkspaceScope();
  const terms = useTerms();
  const { data: agents = [], isLoading } = useAgents();
  const { data: voices = [], error: voicesError } = useVoices();
  const [agentId, setAgentId] = useState(null);
  const agent = agents.find((item) => item.id === agentId) || agents[0] || null;

  const hours = summarizeWorkingHours(agent?.working_hours);

  return (
    <Page
      eyebrow="AI agent · editable any time"
      title="How the AI answers your phones"
      actions={
        <>
          <ButtonLink to={WORKSPACE_ROUTES.voiceAgents}>All agents</ButtonLink>
          {agent ? (
            <ButtonLink
              to={`${WORKSPACE_ROUTES.voiceTesting}?mode=edit&tenantId=${encodeURIComponent(tenantId)}&agentId=${encodeURIComponent(agent.id)}`}
            >
              Test the agent
            </ButtonLink>
          ) : null}
          {agent ? (
            <Button variant="primary" type="submit" form="agent-form">
              Save changes
            </Button>
          ) : null}
        </>
      }
    >
      <div className="grid gap-5 xl:grid-cols-2">
        <Card className="pb-5">
          <CardHeader
            title="Voice & greeting"
            action={
              agents.length > 1 ? (
                <select
                  aria-label="Agent"
                  className="rounded-lg border border-line px-2 py-1.5 text-sm"
                  value={agent?.id}
                  onChange={(event) => setAgentId(event.target.value)}
                >
                  {agents.map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.name}
                    </option>
                  ))}
                </select>
              ) : null
            }
          />
          {voicesError ? (
            <div className="mx-5 mt-4">
              <ErrorNote error={voicesError} />
            </div>
          ) : null}
          {agent ? (
            <AgentForm key={agent.id} agent={agent} voices={voices} />
          ) : (
            <EmptyNote>{isLoading ? 'Loading agent…' : 'No voice agent yet. Create one from All agents.'}</EmptyNote>
          )}
        </Card>

        <Card className="self-start pb-3">
          <CardHeader title="Hours & what the AI does" />
          {hours.length ? (
            <KeyValueList
              className="mx-5 mt-3"
              rows={[
                ...hours.map((row) => ({ label: row.days, value: `${row.hours} · AI answers` })),
                { label: 'After hours', value: SAMPLE_AGENT.afterHours, aside: <SampleBadge /> },
                { label: 'Overflow', value: SAMPLE_AGENT.overflow, aside: <SampleBadge /> },
              ]}
            />
          ) : (
            <EmptyNote>No opening hours are set for this agent. Add them in the form.</EmptyNote>
          )}
        </Card>

        <Card className="pb-3">
          <CardHeader
            title="Knowledge"
            subtitle={`Learned from your website and setup call. ${SAMPLE_AGENT.knowledgeCount} answers.`}
            action={
              <>
                <SampleBadge />
                <Button disabled title="Knowledge base is not connected yet">
                  Add answer
                </Button>
              </>
            }
          />
          <ul className="mt-4 divide-y divide-line border-t border-line">
            {SAMPLE_AGENT.knowledge.map((entry) => (
              <li key={entry.question} className="flex items-center justify-between gap-3 px-5 py-3 text-sm">
                <span className="text-ink">{entry.question}</span>
                <Pill tone={entry.missing ? 'amber' : 'neutral'}>{entry.source}</Pill>
              </li>
            ))}
          </ul>
        </Card>

        <Card className="pb-3">
          <CardHeader title="When to hand off" subtitle={`The AI never gives ${terms.isHealthcare ? 'medical' : 'professional'} advice.`} action={<SampleBadge />} />
          <ul className="mt-4 divide-y divide-line border-t border-line">
            {SAMPLE_AGENT.handoffRules.map((rule) => (
              <li key={rule.trigger} className="grid grid-cols-[1fr_1fr_auto] items-center gap-3 px-5 py-3 text-sm">
                <span className="text-ink">{rule.trigger}</span>
                <span className="text-ink">{rule.action}</span>
                <CheckBox checked />
              </li>
            ))}
          </ul>
        </Card>
      </div>
    </Page>
  );
};

export default AiAgentPage;
