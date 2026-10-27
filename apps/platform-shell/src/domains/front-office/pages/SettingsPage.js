import React from 'react';

import { usePlatform } from '../../../contexts/PlatformContext';
import { WORKSPACE_ROUTES } from '../../../platform/appCatalog';
import {
  useAgentSettings,
  useChatbots,
  useOrgMembers,
  usePhoneNumbers,
  useSmsIntegration,
  useWorkspaceScope,
} from '../api/queries';
import { ButtonLink, Card, CardHeader, EmptyNote, KeyValueList, Page, Pill, SampleBadge, TextLink } from '../components/ui';
import { useTerms } from '../lib/terms';
import { SAMPLE_SETTINGS } from '../sample/data';

const NUMBER_ROLES = {
  voice_agent_inbound: 'AI answering',
  cold_caller_outbound: 'Outbound calls',
};

const roleLabel = (role) => role.replace(/^(customer|partner|platform)_/, '').replace(/_/g, ' ');

const countByRole = (members) =>
  Object.entries(
    members
      .filter((member) => member.status === 'active')
      .reduce((counts, member) => ({ ...counts, [member.role]: (counts[member.role] || 0) + 1 }), {}),
  );

const SettingsPage = () => {
  const terms = useTerms();
  const { canUseChat, canUseSms } = useWorkspaceScope();
  const { isPlatformAdmin, hasAppAccess } = usePlatform();
  const { data: numbers = [] } = usePhoneNumbers();
  const { data: smsIntegration, isLoading: smsLoading } = useSmsIntegration();
  const { data: chatbots = [] } = useChatbots();
  const { data: agentSettings } = useAgentSettings();
  const { data: members = [], isLoading: membersLoading } = useOrgMembers();

  const phoneRows = numbers.map((number) => ({
    key: number.id,
    label: number.agent_name || 'Phone line',
    value: <span className="font-mono">{number.phone_number}</span>,
    aside: (
      <Pill tone={number.status === 'active' ? 'lime' : 'neutral'}>
        {number.status === 'active' ? NUMBER_ROLES[number.usage_role] || 'Active' : 'Inactive'}
      </Pill>
    ),
  }));

  return (
    <Page eyebrow="Settings & integrations" title="Connected to the systems you already use">
      <div className="grid gap-5 xl:grid-cols-2">
        {terms.isHealthcare ? (
          <Card className="pb-5">
            <CardHeader title="EHR / practice management" action={<SampleBadge />} />
            <KeyValueList
              className="mx-5 mt-3"
              rows={[
                { label: 'System', value: SAMPLE_SETTINGS.ehr.system },
                { label: 'Sync', value: SAMPLE_SETTINGS.ehr.sync, aside: <span className="text-[13px] text-ink-500">Last {SAMPLE_SETTINGS.ehr.lastSync}</span> },
                { label: 'AI can', value: SAMPLE_SETTINGS.ehr.capabilities },
              ]}
            />
            <p className="mt-4 px-5 text-[13px] text-ink-500">We build the connection for you, including systems not listed.</p>
            <div className="mt-3 grid grid-cols-2 gap-2 px-5 sm:grid-cols-3">
              {SAMPLE_SETTINGS.ehr.supported.map((system) => (
                <span key={system} className="rounded-lg border border-line px-3 py-2.5 text-center text-sm font-semibold text-ink">
                  {system}
                </span>
              ))}
            </div>
          </Card>
        ) : null}

        <Card className="pb-5">
          <CardHeader title="Phone & messaging" action={<ButtonLink to={WORKSPACE_ROUTES.telephony}>Manage numbers</ButtonLink>} />
          <KeyValueList
            className="mx-5 mt-3"
            rows={[
              ...(phoneRows.length
                ? phoneRows
                : [{ label: 'Phone line', value: 'No number connected', aside: <Pill>Not set</Pill> }]),
              ...(canUseSms
                ? [
                    {
                      label: 'Text line',
                      value: smsLoading
                        ? 'Checking…'
                        : smsIntegration
                          ? `Twilio ${smsIntegration.account_info?.friendly_name || smsIntegration.account_sid || ''}`.trim()
                          : 'Not connected',
                      aside: <TextLink to={WORKSPACE_ROUTES.smsSettings}>{smsIntegration ? 'Manage' : 'Connect'}</TextLink>,
                    },
                  ]
                : []),
              ...(canUseChat
                ? [
                    {
                      label: 'Web chat',
                      value: chatbots.length ? `${chatbots.length} chat widget${chatbots.length === 1 ? '' : 's'}` : 'Not set up',
                      aside: <TextLink to={WORKSPACE_ROUTES.chatbots}>{chatbots.length ? 'Manage' : 'Set up'}</TextLink>,
                    },
                  ]
                : []),
              {
                label: 'Live transfer',
                value: agentSettings?.escalation_phone || 'Not set',
                aside: <Pill tone={agentSettings?.escalation_phone ? 'lime' : 'neutral'}>{agentSettings?.escalation_phone ? 'Set' : 'Off'}</Pill>,
              },
            ]}
          />
        </Card>

        <Card className="pb-5">
          <CardHeader
            title="People with access"
            action={hasAppAccess('users') ? <ButtonLink to={WORKSPACE_ROUTES.users}>Invite</ButtonLink> : null}
          />
          {isPlatformAdmin ? (
            <EmptyNote>Manage people for each {terms.business} from Users &amp; partners.</EmptyNote>
          ) : members.length ? (
            <KeyValueList
              className="mx-5 mt-3"
              rows={countByRole(members).map(([role, count]) => ({
                key: role,
                label: <span className="capitalize">{roleLabel(role)}</span>,
                value: `${count} ${count === 1 ? 'person' : 'people'}`,
              }))}
            />
          ) : (
            <EmptyNote>{membersLoading ? 'Loading…' : 'No members yet.'}</EmptyNote>
          )}
        </Card>

        <Card className="pb-5">
          <CardHeader title="Privacy & compliance" action={<SampleBadge />} />
          <KeyValueList
            className="mx-5 mt-3"
            rows={SAMPLE_SETTINGS.privacy.map((row) => ({
              label: row.label,
              value: row.value,
              aside: row.status ? <Pill tone={row.status === 'On file' ? 'lime' : 'neutral'}>{row.status}</Pill> : null,
            }))}
          />
        </Card>
      </div>
    </Page>
  );
};

export default SettingsPage;
