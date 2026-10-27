import { useMemo } from 'react';

import { mergeConversations } from '../lib/conversations';
import { useLiveChats, useSmsConversations } from './queries';

/** Web chats and SMS threads merged into one newest-first list. */
export const useConversations = () => {
  const chats = useLiveChats();
  const sms = useSmsConversations();
  const conversations = useMemo(() => mergeConversations(chats.data, sms.data), [chats.data, sms.data]);
  return {
    conversations,
    isLoading: chats.isLoading || sms.isLoading,
    error: chats.error || sms.error,
  };
};
