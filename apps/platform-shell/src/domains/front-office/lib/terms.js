import { useAgents } from '../api/queries';

const HEALTHCARE_TERMS = {
  isHealthcare: true,
  customer: 'patient',
  customers: 'patients',
  Customer: 'Patient',
  Customers: 'Patients',
  provider: 'provider',
  business: 'clinic',
  Business: 'Clinic',
};

const GENERAL_TERMS = {
  isHealthcare: false,
  customer: 'customer',
  customers: 'customers',
  Customer: 'Customer',
  Customers: 'Customers',
  provider: 'team member',
  business: 'business',
  Business: 'Business',
};

/**
 * Industry wording for the active tenant. The tenant's voice agent service type
 * is the industry signal the backend stores today, so healthcare tenants get
 * patient/clinic wording and every other vertical gets neutral wording.
 */
export const useTerms = () => {
  const { data: agents } = useAgents();
  const serviceType = String(agents?.[0]?.service_type || '').toLowerCase();
  return serviceType === 'healthcare' ? HEALTHCARE_TERMS : GENERAL_TERMS;
};
