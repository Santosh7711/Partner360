import { EnabledRouteKey, FeatureKey } from '../types/domain';

export const FEATURE_FLAGS: Record<FeatureKey, boolean> = {
  // Management-Approved Phase 1 Enabled Scope
  partnerManagement: true,
  agreementManagement: true,
  customerManagement: true,
  accountOwnership: true,
  opportunityProtection: true,
  conflictResolution: true,
  intelligentInsights: true,
  notifications: true,
  settings: true,

  // Deferred / Disabled Future Modules (Preserved in codebase, inaccessible in Phase 1)
  revenueIntelligence: false,
  salesPipeline: false,
  finance: false,
  orcCommissions: false,
  partnerSettlements: false,
  infrastructure: false,
  gpuCapacity: false,
  bomRequests: false,
  oemMarketplace: false,
  proposals: false,
  quotations: false,
  transferPricing: false,
  legacyAdmin: false,
};

export const ENABLED_ROUTES: Record<EnabledRouteKey, FeatureKey> = {
  dashboard: 'partnerManagement',
  partners: 'partnerManagement',
  agreements: 'agreementManagement',
  customers: 'customerManagement',
  'opportunity-locks': 'opportunityProtection',
  conflicts: 'conflictResolution',
  notifications: 'notifications',
  settings: 'settings',
};

export const DISABLED_ROUTE_SLUGS: string[] = [
  'revenue-intelligence',
  'revenue',
  'sales-pipeline',
  'pipeline',
  'finance',
  'orc',
  'commissions',
  'settlements',
  'partner-settlements',
  'infrastructure',
  'gpu-capacity',
  'gpu',
  'bom-requests',
  'bom',
  'oem-marketplace',
  'marketplace',
  'proposals',
  'quotations',
  'transfer-pricing',
  'legacy-admin',
];

export function isFeatureEnabled(feature: FeatureKey): boolean {
  return Boolean(FEATURE_FLAGS[feature]);
}

export function isRouteEnabled(route: string): route is EnabledRouteKey {
  const normalized = route.replace(/^#?\/?/, '').split('?')[0].toLowerCase();
  if (DISABLED_ROUTE_SLUGS.includes(normalized)) {
    return false;
  }
  const featureKey = ENABLED_ROUTES[normalized as EnabledRouteKey];
  if (!featureKey) {
    return false;
  }
  return isFeatureEnabled(featureKey);
}
