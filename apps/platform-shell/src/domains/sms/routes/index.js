import React, { lazy } from 'react';
import { Navigate } from 'react-router-dom';

import RouteSuspense from '../../../shared/ui/RouteSuspense';
import { WORKSPACE_ROUTES } from '../../../platform/appCatalog';
import TenantGate from '../../front-office/components/TenantGate';

const LeadsPage = lazy(() => import('../../front-office/pages/LeadsPage'));
const CampaignsPage = lazy(() => import('../../front-office/pages/CampaignsPage'));
const SmsSettingsPage = lazy(() => import('../pages/SmsSettingsPage'));
const SmsTestPage = lazy(() => import('../pages/SmsTestPage'));

const withSuspense = (Component, message) => (
  <RouteSuspense message={message}>
    <Component />
  </RouteSuspense>
);

const withTenantSuspense = (Component, message) => <TenantGate>{withSuspense(Component, message)}</TenantGate>;

// The SMS inbox and suppressions now live in Calls & chats and Campaigns; the old
// paths (including the backend's default `/app/sms/dashboard`) redirect so links keep working.
export const getSmsRoutes = () => [
  { index: true, element: <Navigate to={WORKSPACE_ROUTES.campaigns} replace /> },
  { path: 'leads', element: withTenantSuspense(LeadsPage, 'Loading leads...') },
  { path: 'campaigns', element: withTenantSuspense(CampaignsPage, 'Loading campaigns...') },
  { path: 'inbox', element: <Navigate to={`${WORKSPACE_ROUTES.conversations}?channel=sms`} replace /> },
  { path: 'settings', element: withSuspense(SmsSettingsPage, 'Loading settings...') },
  { path: 'test', element: withSuspense(SmsTestPage, 'Loading test...') },
  { path: '*', element: <Navigate to={WORKSPACE_ROUTES.campaigns} replace /> },
];
