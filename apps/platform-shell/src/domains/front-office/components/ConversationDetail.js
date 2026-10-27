import React, { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';

import { chatbotAgentAPI, smsAPI } from '../../../shared/api/client';
import { liveChatKeys, smsKeys, useLiveChat, useSmsConversation, useWorkspaceScope } from '../api/queries';
import { toTranscript } from '../lib/conversations';
import { StatusPill, Transcript } from './conversation';
import { Button, Card, EmptyNote, ErrorNote, inputClass } from './ui';

const useConversationDetail = (conversation) => {
  const chat = useLiveChat(conversation.kind === 'chat' ? conversation.sourceId : null);
  const sms = useSmsConversation(conversation.kind === 'sms' ? conversation.sourceId : null);
  const query = conversation.kind === 'chat' ? chat : sms;
  return { ...query, session: chat.data?.session };
};

/**
 * Transcript plus the actions the backend supports for the channel:
 * web chats can be taken over, answered and closed; SMS threads can be answered
 * (replying hands the thread to a person).
 */
const ConversationDetail = ({ conversation, subtitle, actions, children }) => {
  const { tenantId } = useWorkspaceScope();
  const queryClient = useQueryClient();
  const [draft, setDraft] = useState('');
  const detail = useConversationDetail(conversation);
  const isChat = conversation.kind === 'chat';
  const chatIsOpen = detail.session?.status === 'open';
  const canReply = isChat ? chatIsOpen && detail.session?.control_mode === 'human' : true;

  const refresh = () => {
    if (isChat) {
      queryClient.invalidateQueries({ queryKey: liveChatKeys.list });
      queryClient.invalidateQueries({ queryKey: liveChatKeys.detail(conversation.sourceId) });
    } else {
      queryClient.invalidateQueries({ queryKey: smsKeys.conversations(tenantId) });
    }
  };

  const runChatAction = useMutation({
    mutationFn: (action) => chatbotAgentAPI[action](conversation.sourceId),
    onSuccess: refresh,
  });

  const sendReply = useMutation({
    mutationFn: () =>
      isChat
        ? chatbotAgentAPI.sendLiveChatMessage(conversation.sourceId, { content: draft.trim() })
        : smsAPI.replyToConversation(tenantId, conversation.sourceId, draft.trim()),
    onSuccess: () => {
      setDraft('');
      refresh();
    },
  });

  const lines = toTranscript(conversation, detail.data);

  return (
    <Card className="p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex items-center gap-3">
            <h2 className="truncate font-display text-2xl font-semibold text-ink">{conversation.name}</h2>
            <StatusPill status={conversation.status} />
          </div>
          {subtitle ? <p className="mt-1 text-sm text-ink-500">{subtitle}</p> : null}
        </div>
        <div className="flex flex-wrap gap-2">
          {isChat && chatIsOpen && detail.session?.control_mode !== 'human' ? (
            <Button disabled={runChatAction.isPending} onClick={() => runChatAction.mutate('takeOverLiveChat')}>
              Take over
            </Button>
          ) : null}
          {isChat && chatIsOpen ? (
            <Button
              variant="accent"
              disabled={runChatAction.isPending}
              onClick={() => runChatAction.mutate('closeLiveChat')}
            >
              Mark resolved
            </Button>
          ) : null}
          {actions}
        </div>
      </div>

      {children}

      <h3 className="mb-2 mt-5 text-sm font-semibold text-ink">Transcript</h3>
      {detail.isLoading ? <EmptyNote>Loading transcript…</EmptyNote> : null}
      {!detail.isLoading && lines.length ? <Transcript lines={lines} /> : null}
      {!detail.isLoading && !lines.length ? <EmptyNote>No messages yet.</EmptyNote> : null}

      <div className="mt-4 space-y-3">
        <ErrorNote error={detail.error || runChatAction.error || sendReply.error} />
        {canReply ? (
          <form
            className="flex gap-2"
            onSubmit={(event) => {
              event.preventDefault();
              if (draft.trim()) sendReply.mutate();
            }}
          >
            <input
              className={inputClass}
              placeholder={isChat ? 'Reply in the chat' : 'Reply by text (pauses any automated sequence)'}
              value={draft}
              onChange={(event) => setDraft(event.target.value)}
            />
            <Button type="submit" variant="primary" disabled={sendReply.isPending || !draft.trim()}>
              Send
            </Button>
          </form>
        ) : null}
      </div>
    </Card>
  );
};

export default ConversationDetail;
