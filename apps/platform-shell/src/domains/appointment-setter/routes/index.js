import React, { lazy } from 'react';
import { Navigate } from 'react-router-dom';

import { usePlatform } from '../../../contexts/PlatformContext';
import RouteSuspense from '../../../shared/ui/RouteSuspense';
import { WORKSPACE_ROUTES } from '../../../platform/appCatalog';
import TenantGate from '../../front-office/components/TenantGate';

const FrontDeskPage = lazy(() => import('../../front-office/pages/FrontDeskPage'));
const ConversationsPage = lazy(() => import('../../front-office/pages/ConversationsPage'));
const SchedulePage = lazy(() => import('../../front-office/pages/SchedulePage'));
const RemindersPage = lazy(() => import('../../front-office/pages/RemindersPage'));
const TeamQueuePage = lazy(() => import('../../front-office/pages/TeamQueuePage'));
const ReportsPage = lazy(() => import('../../front-office/pages/ReportsPage'));
const AiAgentPage = lazy(() => import('../../front-office/pages/AiAgentPage'));
const SettingsPage = lazy(() => import('../../front-office/pages/SettingsPage'));
const TenantListPage = lazy(() => import('../pages/TenantListPage'));
const TenantCreatePage = lazy(() => import('../pages/TenantCreatePage'));
const TenantDetailPage = lazy(() => import('../pages/TenantDetailPage'));
const TenantEditPage = lazy(() => import('../pages/TenantEditPage'));
const VoiceAgentsPage = lazy(() => import('../pages/VoiceAgentsPage'));
const VoiceTestingPage = lazy(() => import('../pages/VoiceTestingPage'));
const TwilioPage = lazy(() => import('../pages/TwilioPage'));

const withSuspense = (Component, message) => (
  <RouteSuspense message={message}>
    <Component />
  </RouteSuspense>
);

const withTenantSuspense = (Component, message) => <TenantGate>{withSuspense(Component, message)}</TenantGate>;

const AdminOnlyRoute = ({ children }) => {
  const { isPlatformAdmin } = usePlatform();

  if (!isPlatformAdmin) {
    return <Navigate to={WORKSPACE_ROUTES.frontDesk} replace />;
  }

  return children;
};

const withAdminSuspense = (Component, message) => (
  <AdminOnlyRoute>{withSuspense(Component, message)}</AdminOnlyRoute>
);

export const getAppointmentSetterRoutes = () => [
  { index: true, element: <Navigate to="dashboard" replace /> },
  { path: 'dashboard', element: withTenantSuspense(FrontDeskPage, 'Loading front desk...') },
  { path: 'conversations', element: withTenantSuspense(ConversationsPage, 'Loading conversations...') },
  { path: 'schedule', element: withTenantSuspense(SchedulePage, 'Loading schedule...') },
  { path: 'appointments', element: <Navigate to={WORKSPACE_ROUTES.schedule} replace /> },
  { path: 'reminders', element: withTenantSuspense(RemindersPage, 'Loading reminders...') },
  { path: 'team-queue', element: withTenantSuspense(TeamQueuePage, 'Loading team queue...') },
  { path: 'reports', element: withTenantSuspense(ReportsPage, 'Loading reports...') },
  { path: 'ai-agent', element: withTenantSuspense(AiAgentPage, 'Loading AI agent...') },
  { path: 'settings', element: withTenantSuspense(SettingsPage, 'Loading settings...') },
  { path: 'tenants', element: withAdminSuspense(TenantListPage, 'Loading tenants...') },
  { path: 'tenants/create', element: withAdminSuspense(TenantCreatePage, 'Loading tenant form...') },
  { path: 'tenants/:id', element: withAdminSuspense(TenantDetailPage, 'Loading tenant details...') },
  { path: 'tenants/:id/edit', element: withAdminSuspense(TenantEditPage, 'Loading tenant form...') },
  { path: 'voice-agents', element: withSuspense(VoiceAgentsPage, 'Loading voice agents...') },
  { path: 'voice-testing', element: withSuspense(VoiceTestingPage, 'Loading voice testing...') },
  { path: 'twilio', element: withSuspense(TwilioPage, 'Loading Twilio workspace...') },
  { path: '*', element: <Navigate to={WORKSPACE_ROUTES.frontDesk} replace /> },
];
