import { useEffect } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';

import {
  agentAPI,
  appointmentAPI,
  chatbotAgentAPI,
  orgAPI,
  phoneNumberAPI,
  smsAPI,
  tenantAPI,
} from '../../../shared/api/client';
import { getAccessToken } from '../../../shared/auth/session';
import { usePlatform } from '../../../contexts/PlatformContext';
import { useActiveTenant } from '../../../shared/tenant/ActiveTenantContext';

const LIVE_REFRESH_MS = 15000;

const nullOn404 = async (request) => {
  try {
    return (await request()).data;
  } catch (error) {
    if (error.response?.status === 404) return null;
    throw error;
  }
};

/** Shared scope for every workspace query: the active tenant plus app entitlements. */
export const useWorkspaceScope = () => {
  const { tenantId, tenantName } = useActiveTenant();
  const { hasAppAccess, activeOrg } = usePlatform();
  return {
    tenantId,
    tenantName,
    orgId: activeOrg?.id || null,
    canUseChat: hasAppAccess('chatbot_agents'),
    canUseSms: hasAppAccess('sms'),
  };
};

export const appointmentKeys = {
  all: (tenantId) => ['appointments', tenantId],
};

const APPOINTMENT_PAGE_SIZE = 1000;

// The list endpoint's date filters fail server-side (naive vs aware datetimes) and it
// filters in memory anyway, so page through the tenant's appointments and slice by day here.
// Pages are ordered oldest-created first, so stopping at one page would drop the newest bookings.
const fetchAllAppointments = async (tenantId) => {
  const appointments = [];
  for (let offset = 0; ; offset += APPOINTMENT_PAGE_SIZE) {
    const page =
      (await appointmentAPI.listAppointments(tenantId, { limit: APPOINTMENT_PAGE_SIZE, offset })).data
        .appointments || [];
    appointments.push(...page);
    if (page.length < APPOINTMENT_PAGE_SIZE) return appointments;
  }
};

export const useAppointments = () => {
  const { tenantId } = useWorkspaceScope();
  return useQuery({
    queryKey: appointmentKeys.all(tenantId),
    queryFn: () => fetchAllAppointments(tenantId),
    enabled: Boolean(tenantId),
  });
};

export const useBusinessInfo = () => {
  const { tenantId } = useWorkspaceScope();
  return useQuery({
    queryKey: ['business-info', tenantId],
    queryFn: () => nullOn404(() => tenantAPI.getBusinessInfo(tenantId)),
    enabled: Boolean(tenantId),
  });
};

export const useAgentSettings = () => {
  const { tenantId } = useWorkspaceScope();
  return useQuery({
    queryKey: ['agent-settings', tenantId],
    queryFn: () => nullOn404(() => tenantAPI.getAgentSettings(tenantId)),
    enabled: Boolean(tenantId),
  });
};

export const useAgents = () => {
  const { tenantId } = useWorkspaceScope();
  return useQuery({
    queryKey: ['agents', tenantId],
    queryFn: async () => (await agentAPI.listAgents(tenantId)).data || [],
    enabled: Boolean(tenantId),
  });
};

export const useVoices = () =>
  useQuery({
    queryKey: ['agent-voices'],
    queryFn: async () => (await agentAPI.getAvailableVoices()).data?.voices || [],
    staleTime: Infinity,
  });

export const usePhoneNumbers = () => {
  const { tenantId } = useWorkspaceScope();
  return useQuery({
    queryKey: ['phone-numbers', tenantId],
    queryFn: async () => (await phoneNumberAPI.listPhoneNumbers(tenantId)).data || [],
    enabled: Boolean(tenantId),
  });
};

export const useOrgMembers = () => {
  const { orgId } = useWorkspaceScope();
  return useQuery({
    queryKey: ['org-members', orgId],
    queryFn: async () => (await orgAPI.listOrgMembers(orgId)).data || [],
    enabled: Boolean(orgId),
  });
};

// Same keys and payloads as the live chat monitor (components/Agents/ChatbotLivePage),
// so a takeover or close in either place refreshes both.
export const liveChatKeys = {
  list: ['chatbot-live-chats'],
  detail: (sessionId) => ['chatbot-live-chat', sessionId],
};

export const useLiveChats = () => {
  const { canUseChat } = useWorkspaceScope();
  return useQuery({
    queryKey: liveChatKeys.list,
    queryFn: async () => {
      const response = await chatbotAgentAPI.listLiveChats(100);
      return Array.isArray(response.data) ? response.data : [];
    },
    select: (items) => items.map((item) => item.session),
    enabled: canUseChat,
    refetchInterval: LIVE_REFRESH_MS,
  });
};

export const useLiveChat = (sessionId) =>
  useQuery({
    queryKey: liveChatKeys.detail(sessionId),
    queryFn: async () => (await chatbotAgentAPI.getLiveChat(sessionId)).data,
    enabled: Boolean(sessionId),
    refetchInterval: LIVE_REFRESH_MS,
  });

export const useChatbots = () => {
  const { canUseChat } = useWorkspaceScope();
  return useQuery({
    queryKey: ['chatbots'],
    queryFn: async () => (await chatbotAgentAPI.listChatbotAgents()).data || [],
    enabled: canUseChat,
  });
};

// Same `['sms', kind, tenantId]` keys as the SMS settings and test pages.
export const smsKeys = {
  all: ['sms'],
  conversations: (tenantId) => ['sms', 'conversations', tenantId],
  conversation: (tenantId, conversationId) => ['sms', 'conversations', tenantId, conversationId],
  leads: (tenantId) => ['sms', 'leads', tenantId],
  suppressions: (tenantId) => ['sms', 'suppressions', tenantId],
  integration: (tenantId) => ['sms', 'integration', tenantId],
  numbers: (tenantId) => ['sms', 'numbers', tenantId],
};

const useSmsQuery = (key, request, options = {}) => {
  const { tenantId, canUseSms } = useWorkspaceScope();
  return useQuery({
    queryKey: key(tenantId),
    queryFn: () => request(tenantId),
    enabled: Boolean(tenantId) && canUseSms && options.enabled !== false,
    refetchInterval: options.refetchInterval,
  });
};

export const useSmsConversations = () =>
  useSmsQuery(smsKeys.conversations, async (tenantId) => (await smsAPI.listConversations(tenantId, 100, 0)).data || [], {
    refetchInterval: LIVE_REFRESH_MS,
  });

export const useSmsConversation = (conversationId) =>
  useSmsQuery(
    (tenantId) => smsKeys.conversation(tenantId, conversationId),
    async (tenantId) => (await smsAPI.getConversation(tenantId, conversationId)).data,
    { enabled: Boolean(conversationId) },
  );

export const useSmsLeads = () =>
  useSmsQuery(smsKeys.leads, async (tenantId) => (await smsAPI.listLeads(tenantId, 1000, 0)).data || []);

export const useSmsSuppressions = () =>
  useSmsQuery(smsKeys.suppressions, async (tenantId) => (await smsAPI.listSuppressions(tenantId, 500, 0)).data || []);

export const useSmsIntegration = () =>
  useSmsQuery(smsKeys.integration, (tenantId) => nullOn404(() => smsAPI.getIntegration(tenantId)));

export const useSmsNumbers = (enabled = true) =>
  useSmsQuery(smsKeys.numbers, async (tenantId) => (await smsAPI.listSmsNumbers(tenantId)).data || [], { enabled });

/** Live inbox updates: refetch SMS threads when the tenant inbox socket reports a reply. */
export const useSmsInboxStream = () => {
  const { tenantId, canUseSms } = useWorkspaceScope();
  const queryClient = useQueryClient();

  useEffect(() => {
    if (!tenantId || !canUseSms) return undefined;
    let socket;
    try {
      socket = new WebSocket(smsAPI.getInboxStreamUrl(tenantId, getAccessToken()));
      socket.onmessage = (event) => {
        try {
          if (JSON.parse(event.data).type === 'sms.reply') {
            queryClient.invalidateQueries({ queryKey: smsKeys.conversations(tenantId) });
          }
        } catch {
          // Ignore malformed frames; polling keeps the list fresh regardless.
        }
      };
    } catch {
      // WebSocket unavailable: polling fallback still runs.
    }
    return () => socket?.close();
  }, [tenantId, canUseSms, queryClient]);
};
