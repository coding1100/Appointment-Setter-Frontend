import React from 'react';

import Loader from '../../../components/Loader';
import { useActiveTenant } from '../../../shared/tenant/ActiveTenantContext';
import { Card, ErrorNote } from './ui';

/** Workspace screens are tenant-scoped; render them only once a tenant is resolved. */
const TenantGate = ({ children }) => {
  const { tenantId, loading, selectTenant, error } = useActiveTenant();

  if (loading) return <Loader message="Loading workspace..." />;

  if (!tenantId) {
    return (
      <Card className="mx-auto max-w-lg p-8 text-center">
        <h1 className="font-display text-xl font-semibold text-ink">No business selected</h1>
        {error ? (
          <div className="mt-3 text-left">
            <ErrorNote error={error} />
          </div>
        ) : null}
        <p className="mt-2 text-sm text-ink-500">
          {selectTenant
            ? 'There are no tenants to show yet. Create one from Tenants.'
            : 'Your account is not linked to a business yet. Ask an administrator to add you to one.'}
        </p>
      </Card>
    );
  }

  return children;
};

export default TenantGate;
