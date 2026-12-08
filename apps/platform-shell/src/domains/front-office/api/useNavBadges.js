import { useConversations } from './useConversations';
import { useSmsLeads } from './queries';

/** Sidebar counters: open hand-offs waiting for a person, and leads not contacted yet. */
export const useNavBadges = () => {
  const { conversations } = useConversations();
  const { data: leads } = useSmsLeads();

  const openHandoffs = conversations.filter((item) => item.status === 'human').length;
  const newLeads = (leads || []).filter((lead) => lead.status === 'new').length;

  return {
    teamQueue: openHandoffs || null,
    leads: newLeads ? `${newLeads} new` : null,
  };
};
