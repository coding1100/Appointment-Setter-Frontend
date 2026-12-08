export const PLATFORM_APPS = [
  {
    id: 'appointment_setter',
    label: 'Front office',
    defaultRoute: '/app/appointment-setter/dashboard',
  },
  {
    id: 'chatbot_agents',
    label: 'Chatbot Agents',
    defaultRoute: '/app/chatbot-agents',
  },
  {
    id: 'sms',
    label: 'SMS Outreach',
    defaultRoute: '/app/sms/settings',
  },
  {
    id: 'users',
    label: 'Users',
    defaultRoute: '/app/users',
  },
];

const BASE = '/app/appointment-setter';

export const WORKSPACE_ROUTES = {
  frontDesk: `${BASE}/dashboard`,
  conversations: `${BASE}/conversations`,
  schedule: `${BASE}/schedule`,
  reminders: `${BASE}/reminders`,
  teamQueue: `${BASE}/team-queue`,
  reports: `${BASE}/reports`,
  // Leads and campaigns are SMS features, so they sit behind the SMS app's access gate.
  leads: '/app/sms/leads',
  campaigns: '/app/sms/campaigns',
  aiAgent: `${BASE}/ai-agent`,
  settings: `${BASE}/settings`,
  voiceAgents: `${BASE}/voice-agents`,
  voiceTesting: `${BASE}/voice-testing`,
  telephony: `${BASE}/twilio`,
  tenants: `${BASE}/tenants`,
  chatbots: '/app/chatbot-agents',
  liveChats: '/app/chatbot-agents/live',
  smsSettings: '/app/sms/settings',
  smsTest: '/app/sms/test',
  users: '/app/users',
};

/**
 * Sidebar structure. Folded-in pages that predate the redesign (voice agents,
 * telephony, chatbots, SMS setup) light up the screen that links to them via
 * `activeFor`. Items need `appId` access (Front office by default); `onlyWithout`
 * items stand in for Settings for accounts that cannot open Front office.
 */
export const WORKSPACE_NAV = [
  {
    key: 'main',
    items: [
      { key: 'frontDesk', label: 'Front desk', to: WORKSPACE_ROUTES.frontDesk },
      { key: 'conversations', label: 'Calls & chats', to: WORKSPACE_ROUTES.conversations },
      { key: 'schedule', label: 'Schedule', to: WORKSPACE_ROUTES.schedule },
      { key: 'reminders', label: 'Reminders & waitlist', to: WORKSPACE_ROUTES.reminders },
      {
        key: 'teamQueue',
        label: 'Team queue',
        to: WORKSPACE_ROUTES.teamQueue,
        activeFor: [WORKSPACE_ROUTES.liveChats],
      },
      { key: 'reports', label: 'Reports', to: WORKSPACE_ROUTES.reports },
    ],
  },
  {
    key: 'grow',
    label: 'Grow',
    items: [
      { key: 'leads', label: 'Leads', to: WORKSPACE_ROUTES.leads, appId: 'sms' },
      { key: 'campaigns', label: 'Campaigns', to: WORKSPACE_ROUTES.campaigns, appId: 'sms' },
    ],
  },
  {
    key: 'setup',
    label: 'Setup',
    items: [
      {
        key: 'aiAgent',
        label: 'AI agent',
        to: WORKSPACE_ROUTES.aiAgent,
        activeFor: [WORKSPACE_ROUTES.voiceAgents, WORKSPACE_ROUTES.voiceTesting],
      },
      {
        key: 'settings',
        label: 'Settings & integrations',
        to: WORKSPACE_ROUTES.settings,
        activeFor: [
          WORKSPACE_ROUTES.telephony,
          WORKSPACE_ROUTES.chatbots,
          WORKSPACE_ROUTES.smsSettings,
          WORKSPACE_ROUTES.smsTest,
        ],
      },
      {
        key: 'webChat',
        label: 'Web chat',
        to: WORKSPACE_ROUTES.chatbots,
        appId: 'chatbot_agents',
        onlyWithout: 'appointment_setter',
      },
      {
        key: 'textLine',
        label: 'Text line',
        to: WORKSPACE_ROUTES.smsSettings,
        activeFor: [WORKSPACE_ROUTES.smsTest],
        appId: 'sms',
        onlyWithout: 'appointment_setter',
      },
    ],
  },
  {
    key: 'admin',
    label: 'Admin',
    items: [
      { key: 'tenants', label: 'Tenants', to: WORKSPACE_ROUTES.tenants, adminOnly: true },
      { key: 'users', label: 'Users & partners', to: WORKSPACE_ROUTES.users, appId: 'users' },
    ],
  },
  {
    key: 'next',
    label: 'Coming next',
    items: [
      { key: 'scribe', label: 'AI scribe', soon: true },
      { key: 'intake', label: 'Intake & eligibility', soon: true },
      { key: 'claims', label: 'Claims follow-up', soon: true },
    ],
  },
];

const pathMatches = (pathname, path) => pathname === path || pathname.startsWith(`${path}/`);

/** Key of the visible nav item whose route (or `activeFor` route) is the most specific match. */
export const findActiveNavKey = (pathname, isVisible = () => true) => {
  let best = { key: null, length: -1 };
  WORKSPACE_NAV.forEach((section) =>
    section.items.filter(isVisible).forEach((item) => {
      [item.to, ...(item.activeFor || [])].filter(Boolean).forEach((path) => {
        if (pathMatches(pathname, path) && path.length > best.length) {
          best = { key: item.key, length: path.length };
        }
      });
    }),
  );
  return best.key;
};

export const getAppDefinition = (appId) => PLATFORM_APPS.find((app) => app.id === appId) || null;
