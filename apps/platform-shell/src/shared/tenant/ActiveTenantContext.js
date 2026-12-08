import React, { createContext, useCallback, useContext, useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';

import { usePlatform } from '../../contexts/PlatformContext';
import { tenantAPI } from '../api/client';

const ADMIN_TENANT_STORAGE_KEY = 'workspace.adminTenantId';

/** Invalidate after creating or renaming a tenant so the admin tenant picker stays current. */
export const TENANTS_LIST_KEY = ['tenants', 'list'];

const readStoredTenantId = () => {
  try {
    return window.localStorage.getItem(ADMIN_TENANT_STORAGE_KEY);
  } catch {
    return null;
  }
};

const ActiveTenantContext = createContext(null);

/**
 * Resolves the tenant (clinic) every workspace screen is scoped to.
 *
 * Customer and partner users work inside their active org, which maps to a
 * legacy tenant via `legacy_tenant_id`. Platform admins are not bound to a
 * tenant, so they pick one from the tenant list; the choice is remembered.
 */
export const ActiveTenantProvider = ({ children }) => {
  const { activeOrg, actor, isPlatformAdmin } = usePlatform();
  const [selectedTenantId, setSelectedTenantId] = useState(readStoredTenantId);

  const tenantsQuery = useQuery({
    queryKey: TENANTS_LIST_KEY,
    queryFn: async () => (await tenantAPI.listTenants()).data,
    enabled: isPlatformAdmin,
  });

  const selectTenant = useCallback((tenantId) => {
    setSelectedTenantId(tenantId);
    try {
      window.localStorage.setItem(ADMIN_TENANT_STORAGE_KEY, tenantId);
    } catch {
      // Storage can be unavailable (private mode); the selection still applies for this session.
    }
  }, []);

  const value = useMemo(() => {
    if (!isPlatformAdmin) {
      return {
        tenantId:
          activeOrg?.legacy_tenant_id || actor?.tenant_id || actor?.active_org_id || activeOrg?.id || null,
        tenantName: activeOrg?.name || '',
        tenants: [],
        selectTenant: null,
        loading: false,
        error: null,
      };
    }

    const tenants = Array.isArray(tenantsQuery.data) ? tenantsQuery.data : [];
    const tenant = tenants.find((item) => item.id === selectedTenantId) || tenants[0] || null;
    return {
      tenantId: tenant?.id || null,
      tenantName: tenant?.name || '',
      tenants,
      selectTenant,
      loading: tenantsQuery.isLoading,
      error: tenantsQuery.error,
    };
  }, [
    isPlatformAdmin,
    activeOrg,
    actor,
    tenantsQuery.data,
    tenantsQuery.isLoading,
    tenantsQuery.error,
    selectedTenantId,
    selectTenant,
  ]);

  return <ActiveTenantContext.Provider value={value}>{children}</ActiveTenantContext.Provider>;
};

export const useActiveTenant = () => {
  const context = useContext(ActiveTenantContext);
  if (!context) {
    throw new Error('useActiveTenant must be used within an ActiveTenantProvider');
  }
  return context;
};
