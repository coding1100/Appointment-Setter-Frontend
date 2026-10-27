import { format, isToday, parseISO } from 'date-fns';

const toDate = (value) => (value ? parseISO(value) : null);

export const STATUS_PILLS = {
  ai: { tone: 'lime', label: 'AI handling' },
  human: { tone: 'amber', label: 'Human' },
  resolved: { tone: 'neutral', label: 'Resolved' },
};

/** Web chat session from the live chat API, in the shape the conversation lists render. */
const fromLiveChat = (session) => ({
  id: `chat:${session.id}`,
  sourceId: session.id,
  kind: 'chat',
  channel: 'Web chat',
  name: session.visitor_label || 'Website visitor',
  detail: session.page_title || session.origin,
  preview: session.last_message_preview || 'No messages yet',
  at: toDate(session.last_activity_at),
  status: session.status === 'closed' ? 'resolved' : session.control_mode === 'human' ? 'human' : 'ai',
  assignee: session.assigned_operator_name || null,
  handedOffAt: toDate(session.taken_over_at),
});

/** SMS thread from the SMS inbox API. Replies flag the thread for a person to take over. */
const fromSmsConversation = (conversation) => ({
  id: `sms:${conversation.id}`,
  sourceId: conversation.id,
  kind: 'sms',
  channel: 'SMS',
  name: conversation.lead_phone_number,
  detail: `To ${conversation.tenant_phone_number}`,
  // The SMS list API does not return message text, only the thread state.
  preview: conversation.control_mode === 'human' ? 'Waiting for a reply from the team' : 'In automated sequence',
  at: toDate(conversation.last_message_at || conversation.updated_at),
  status: conversation.status === 'closed' ? 'resolved' : conversation.control_mode === 'human' ? 'human' : 'ai',
  unread: conversation.unread_count || 0,
  assignee: null,
  // Not recorded for SMS: `updated_at` moves on every message and read.
  handedOffAt: null,
});

export const mergeConversations = (chatSessions = [], smsConversations = []) =>
  [...chatSessions.map(fromLiveChat), ...smsConversations.map(fromSmsConversation)].sort(
    (a, b) => (b.at?.getTime() || 0) - (a.at?.getTime() || 0),
  );

export const formatClock = (date) => (date ? format(date, 'H:mm') : '');

export const formatWhen = (date) => (date ? format(date, isToday(date) ? 'H:mm' : 'MMM d') : '');

/** Transcript lines for either channel: `{ id, speaker, text, at }`. */
export const toTranscript = (conversation, detail) => {
  if (!detail) return [];
  if (conversation.kind === 'chat') {
    return (detail.messages || []).map((message) => ({
      id: message.id,
      speaker: message.sender_type === 'visitor' ? 'customer' : message.sender_type,
      text: message.content,
      at: toDate(message.created_at),
    }));
  }
  return (detail.messages || []).map((message) => ({
    id: message.id,
    speaker: message.direction === 'inbound' ? 'customer' : 'business',
    text: message.body,
    at: toDate(message.created_at),
  }));
};
