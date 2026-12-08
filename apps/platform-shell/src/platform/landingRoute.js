import { usePlatform } from '../contexts/PlatformContext';
import { WORKSPACE_ROUTES } from './appCatalog';

/** Where a signed-in user lands: the front desk, or their default app if they cannot open it. */
export const useLandingRoute = () => {
  const { hasAppAccess, defaultApp } = usePlatform();
  if (hasAppAccess('appointment_setter')) return WORKSPACE_ROUTES.frontDesk;
  return defaultApp?.defaultRoute || WORKSPACE_ROUTES.frontDesk;
};
