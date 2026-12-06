import { FeatureKey } from '../../types/domain';

export interface DeferredModuleSpec {
  featureKey: FeatureKey;
  name: string;
  plannedRelease: string;
  category: string;
  reason: string;
}

/**
 * Architectural preservation of out-of-scope modules.
 * These modules remain disabled via FEATURE_FLAGS in Phase 1 and are not exposed
 * in navigation, search, dashboard shortcuts, or direct URL routes.
 */
export const DEFERRED_MODULES: DeferredModuleSpec[] = [
  {
    featureKey: 'revenueIntelligence',
    name: 'Revenue Intelligence',
    plannedRelease: 'Phase 2',
    category: 'Commercial Analytics',
    reason: 'Deferred until partner onboarding and customer ownership baselines are established.',
  },
  {
    featureKey: 'salesPipeline',
    name: 'Sales Pipeline',
    plannedRelease: 'Phase 2',
    category: 'Commercial Analytics',
    reason: 'Out of Phase 1 scope; opportunity protection locks serve initial deal tracking.',
  },
  {
    featureKey: 'finance',
    name: 'Finance & Billing',
    plannedRelease: 'Phase 3',
    category: 'Financial Operations',
    reason: 'Deferred to financial settlement milestone.',
  },
  {
    featureKey: 'orcCommissions',
    name: 'ORC & Commissions',
    plannedRelease: 'Phase 3',
    category: 'Financial Operations',
    reason: 'Deferred to automated partner payout phase.',
  },
  {
    featureKey: 'partnerSettlements',
    name: 'Partner Settlements',
    plannedRelease: 'Phase 3',
    category: 'Financial Operations',
    reason: 'Deferred to financial settlement milestone.',
  },
  {
    featureKey: 'infrastructure',
    name: 'Infrastructure Management',
    plannedRelease: 'Phase 3',
    category: 'Cloud & Compute',
    reason: 'Outside Phase 1 Partner & Customer Management scope.',
  },
  {
    featureKey: 'gpuCapacity',
    name: 'GPU Capacity Allocation',
    plannedRelease: 'Phase 3',
    category: 'Cloud & Compute',
    reason: 'Outside Phase 1 Partner & Customer Management scope.',
  },
  {
    featureKey: 'bomRequests',
    name: 'BOM Requests',
    plannedRelease: 'Phase 2',
    category: 'Solution Engineering',
    reason: 'Deferred to pre-sales enablement release.',
  },
  {
    featureKey: 'oemMarketplace',
    name: 'OEM Marketplace',
    plannedRelease: 'Phase 3',
    category: 'Ecosystem',
    reason: 'Deferred to catalog & marketplace phase.',
  },
  {
    featureKey: 'proposals',
    name: 'Proposals',
    plannedRelease: 'Phase 2',
    category: 'Deal Desk',
    reason: 'Deferred to deal desk automation phase.',
  },
  {
    featureKey: 'quotations',
    name: 'Quotations',
    plannedRelease: 'Phase 2',
    category: 'Deal Desk',
    reason: 'Deferred to deal desk automation phase.',
  },
  {
    featureKey: 'transferPricing',
    name: 'Transfer Pricing',
    plannedRelease: 'Phase 3',
    category: 'Financial Operations',
    reason: 'Deferred to cross-entity finance phase.',
  },
  {
    featureKey: 'legacyAdmin',
    name: 'Legacy Administration Modules',
    plannedRelease: 'Retired / Consolidated',
    category: 'System',
    reason: 'Consolidated into simplified Phase 1 Settings.',
  },
];
