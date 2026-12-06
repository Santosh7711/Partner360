export enum UserRole {
  MANAGEMENT = 'MANAGEMENT',
  PARTNER_MANAGER = 'PARTNER_MANAGER',
  SALES_MANAGER = 'SALES_MANAGER',
  PARTNER = 'PARTNER',
  SYSTEM_ADMIN = 'SYSTEM_ADMIN',
}

export enum PartnerStatus {
  PENDING = 'Pending',
  ONBOARDING = 'Onboarding',
  ACTIVE = 'Active',
  SUSPENDED = 'Suspended',
  INACTIVE = 'Inactive',
}

export enum DocumentStatus {
  MISSING = 'Missing',
  UPLOADED = 'Uploaded',
  VERIFIED = 'Verified',
  REJECTED = 'Rejected',
}

export enum AgreementStatus {
  ACTIVE = 'Active',
  EXPIRING_SOON = 'Expiring Soon',
  RENEWAL_IN_PROGRESS = 'Renewal In Progress',
  EXPIRED = 'Expired',
  DRAFT = 'Draft',
}

export enum OwnershipType {
  DIRECT = 'Direct Account',
  PARTNER = 'Partner Account',
  UNASSIGNED = 'Unassigned',
}

export enum CustomerValidationStatus {
  PENDING_CRM = 'Pending Validation',
  VALIDATED = 'Validated',
  CONFLICT_FLAGGED = 'Conflict Flagged',
  REJECTED = 'Rejected',
}

export enum OpportunityLockStatus {
  PENDING = 'Pending Approval',
  ACTIVE = 'Active',
  EXPIRING = 'Expiring Soon',
  EXPIRED = 'Expired',
  RELEASED = 'Released',
}

export enum ConflictStatus {
  OPEN = 'Open',
  UNDER_REVIEW = 'Under Review',
  RESOLVED = 'Resolved',
}

export enum NotificationCategory {
  PARTNER_ONBOARDING = 'Partner Onboarding',
  DOCUMENT_VERIFICATION = 'Document Verification',
  AGREEMENT_RENEWAL = 'Agreement Renewal',
  CUSTOMER_REGISTRATION = 'Customer Registration',
  ACCOUNT_OWNERSHIP = 'Account Ownership',
  OPPORTUNITY_LOCK_EXPIRY = 'Opportunity Lock Expiry',
  CONFLICT_RESOLUTION = 'Conflict Resolution',
}

export enum InsightPriority {
  HIGH = 'High',
  MEDIUM = 'Medium',
  LOW = 'Low',
}

export type EnabledRouteKey =
  | 'dashboard'
  | 'partners'
  | 'agreements'
  | 'customers'
  | 'opportunity-locks'
  | 'conflicts'
  | 'notifications'
  | 'settings';

export type FeatureKey =
  | 'partnerManagement'
  | 'agreementManagement'
  | 'customerManagement'
  | 'accountOwnership'
  | 'opportunityProtection'
  | 'conflictResolution'
  | 'intelligentInsights'
  | 'notifications'
  | 'settings'
  // Disabled out-of-scope future modules
  | 'revenueIntelligence'
  | 'salesPipeline'
  | 'finance'
  | 'orcCommissions'
  | 'partnerSettlements'
  | 'infrastructure'
  | 'gpuCapacity'
  | 'bomRequests'
  | 'oemMarketplace'
  | 'proposals'
  | 'quotations'
  | 'transferPricing'
  | 'legacyAdmin';

export interface DemoUser {
  id: string;
  name: string;
  firstName: string;
  email: string;
  role: UserRole;
  title: string;
  department: string;
  avatarInitials: string;
  partnerId?: string; // Only for UserRole.PARTNER
  personaLabel?: string;
  active: boolean;
}

export interface PartnerDocument {
  id: string;
  name: string;
  type: 'Certificate of Incorporation' | 'Tax Registration (GSTIN/EIN)' | 'Signed NDA' | 'Banking & Compliance' | 'Partner Agreement';
  mandatory: boolean;
  status: DocumentStatus;
  fileName?: string;
  uploadedAt?: string;
  verifiedBy?: string;
  verifiedAt?: string;
  rejectionReason?: string;
}

export interface OnboardingChecklistItem {
  id: string;
  label: string;
  description: string;
  completed: boolean;
  completedAt?: string;
  completedBy?: string;
}

export interface OnboardingHistoryEntry {
  id: string;
  timestamp: string;
  actor: string;
  action: string;
  details: string;
}

export interface Partner {
  id: string; // e.g., PTR-2026-001
  companyName: string;
  legalName: string;
  domain: string;
  partnerType: 'System Integrator' | 'Cloud Reseller' | 'Managed Service Provider' | 'Consulting Partner';
  tier: 'Premier' | 'Select' | 'Registered';
  region: 'APAC' | 'EMEA' | 'North America' | 'Middle East';
  country: string;
  taxId: string;
  primaryContactName: string;
  primaryContactEmail: string;
  primaryContactPhone: string;
  status: PartnerStatus;
  assignedPartnerManager: string;
  registeredAt: string; // YYYY-MM-DD
  activatedAt?: string; // YYYY-MM-DD
  checklist: OnboardingChecklistItem[];
  documents: PartnerDocument[];
  history: OnboardingHistoryEntry[];
}

export interface PartnerAgreement {
  id: string; // e.g., AGR-2026-001
  partnerId: string;
  partnerName: string;
  agreementType: 'Master Partner Agreement' | 'Authorized Reseller Agreement' | 'Solution Provider Addendum';
  version: string;
  effectiveDate: string;
  expiryDate: string;
  status: AgreementStatus;
  autoRenew: boolean;
  signedByPartner?: string;
  signedByNetlabs?: string;
  renewalNoticeSent: boolean;
  lastUpdatedAt: string;
}

export interface ZohoCrmMatchResult {
  checkedAt: string;
  matched: boolean;
  matchConfidence: 'Exact' | 'Partial' | 'None';
  matchReason?: string;
  crmRecordId?: string;
  crmCompanyName?: string;
  crmAccountType?: 'Direct Customer' | 'Partner Customer' | 'Prospect';
  crmAccountOwner?: string;
  crmMappedPartnerId?: string;
  crmMappedPartnerName?: string;
  potentialMatches: ZohoCrmRecord[];
}

export interface ZohoCrmRecord {
  crmId: string;
  companyName: string;
  normalizedDomain: string;
  businessId: string; // GSTIN / CIN / EIN
  industry: string;
  region: string;
  accountType: 'Direct Customer' | 'Partner Customer' | 'Prospect';
  internalOwner: string;
  mappedPartnerId?: string;
  mappedPartnerName?: string;
  lastSyncedAt: string;
}

export interface CustomerRegistration {
  id: string; // e.g., CUST-2026-001
  companyName: string;
  normalizedDomain: string;
  businessId: string;
  industry: string;
  region: string;
  contactName: string;
  contactEmail: string;
  submittedByPartnerId?: string; // undefined if direct internal entry
  submittedByPartnerName?: string;
  ownershipType: OwnershipType;
  internalAccountOwner?: string;
  validationStatus: CustomerValidationStatus;
  crmValidation?: ZohoCrmMatchResult;
  registeredAt: string; // YYYY-MM-DD
  validatedAt?: string;
  notes?: string;
}

export interface OpportunityLock {
  id: string; // e.g., LOCK-2026-001
  customerId: string;
  customerName: string;
  partnerId: string;
  partnerName: string;
  opportunityTitle: string;
  solutionTrack: 'Cloud Modernization' | 'Data Platform' | 'Cybersecurity' | 'Managed Infrastructure';
  estimatedValueUsd: number;
  status: OpportunityLockStatus;
  requestedAt: string;
  approvedAt?: string;
  approvedBy?: string;
  expiresAt: string;
  lastActivityAt: string;
  notes?: string;
}

export interface OwnershipConflict {
  id: string; // e.g., CONF-2026-001
  customerId: string;
  customerName: string;
  normalizedDomain: string;
  conflictType: 'Direct vs Partner' | 'Partner vs Partner' | 'Duplicate Registration';
  status: ConflictStatus;
  primaryClaimant: string; // e.g. "Netlabs Direct (Vikram Mehta)" or Partner Name
  primaryClaimantType: 'Direct' | 'Partner';
  primaryClaimantPartnerId?: string;
  secondaryClaimant: string;
  secondaryClaimantPartnerId?: string;
  crmEvidence: string;
  detectedAt: string;
  assignedReviewer: string;
  resolvedAt?: string;
  resolutionOutcome?: string;
  resolutionNotes?: string;
}

export interface AppNotification {
  id: string;
  dedupeKey: string;
  category: NotificationCategory;
  title: string;
  message: string;
  severity: 'info' | 'warning' | 'critical' | 'success';
  createdAt: string;
  read: boolean;
  targetRoute: EnabledRouteKey;
  targetFilter?: Record<string, string>;
  visibleToRoles: UserRole[];
  partnerId?: string; // Scoped to a specific partner when applicable
}

export interface AuditLogEntry {
  id: string;
  timestamp: string;
  actorName: string;
  actorRole: UserRole;
  module: string;
  action: string;
  entityId: string;
  summary: string;
}

export interface IntelligentInsight {
  id: string;
  category:
    | 'Incomplete Partner Onboarding'
    | 'Missing Mandatory Documents'
    | 'Partners Ready for Activation'
    | 'Agreements Approaching Expiry'
    | 'Pending Customer Validations'
    | 'Potential Duplicate Customers'
    | 'Unresolved Ownership Conflicts'
    | 'Expiring Opportunity Locks'
    | 'Inactive Protected Opportunities';
  title: string;
  evidence: string;
  priority: InsightPriority;
  recommendedAction: string;
  targetRoute: EnabledRouteKey;
  targetFilter?: Record<string, string>;
  count: number;
}

export interface RouteNavigationIntent {
  route: EnabledRouteKey;
  filter?: Record<string, string>;
  highlightId?: string;
  tab?: string;
}

export interface RolePermissionSet {
  viewDashboard: boolean;
  viewPartners: boolean;
  registerPartner: boolean;
  reviewOnboarding: boolean;
  activatePartner: boolean;
  viewAgreements: boolean;
  manageAgreements: boolean;
  viewCustomers: boolean;
  registerCustomer: boolean;
  validateCustomers: boolean;
  manageAccountOwnership: boolean;
  viewOpportunityLocks: boolean;
  requestOpportunityLock: boolean;
  approveOpportunityLock: boolean;
  viewConflicts: boolean;
  resolveConflicts: boolean;
  viewNotifications: boolean;
  viewSettings: boolean;
  manageSystemConfig: boolean;
}
