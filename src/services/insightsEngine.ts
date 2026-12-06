import {
  AgreementStatus,
  ConflictStatus,
  CustomerRegistration,
  CustomerValidationStatus,
  DocumentStatus,
  InsightPriority,
  IntelligentInsight,
  OpportunityLock,
  OpportunityLockStatus,
  OwnershipConflict,
  Partner,
  PartnerAgreement,
  PartnerStatus,
  UserRole,
} from '../types/domain';
import { calculateChecklistProgress, daysFromToday } from '../utils/formatters';

export interface InsightsContextData {
  partners: Partner[];
  agreements: PartnerAgreement[];
  customers: CustomerRegistration[];
  opportunityLocks: OpportunityLock[];
  conflicts: OwnershipConflict[];
  role: UserRole;
  partnerId?: string;
}

/**
 * Deterministic rule-based intelligent insights engine.
 * Evaluates live centralized store records while strictly respecting role & partner data isolation.
 */
export function generateDeterministicInsights(data: InsightsContextData): IntelligentInsight[] {
  const isPartner = data.role === UserRole.PARTNER;
  const scopedPartners = isPartner
    ? data.partners.filter((p) => p.id === data.partnerId)
    : data.partners;
  const scopedAgreements = isPartner
    ? data.agreements.filter((a) => a.partnerId === data.partnerId)
    : data.agreements;
  const scopedCustomers = isPartner
    ? data.customers.filter((c) => c.submittedByPartnerId === data.partnerId)
    : data.customers;
  const scopedLocks = isPartner
    ? data.opportunityLocks.filter((l) => l.partnerId === data.partnerId)
    : data.opportunityLocks;
  const scopedConflicts = isPartner ? [] : data.conflicts;

  const insights: IntelligentInsight[] = [];

  const allowPartnerInsights =
    data.role === UserRole.MANAGEMENT ||
    data.role === UserRole.PARTNER_MANAGER ||
    data.role === UserRole.PARTNER ||
    data.role === UserRole.SYSTEM_ADMIN;

  const allowSalesInsights =
    data.role === UserRole.MANAGEMENT ||
    data.role === UserRole.SALES_MANAGER ||
    data.role === UserRole.PARTNER ||
    data.role === UserRole.SYSTEM_ADMIN;

  // 1. Partners ready for activation (checklist 100% & all mandatory docs verified, still Onboarding)
  if (allowPartnerInsights && !isPartner) {
    const readyForActivation = scopedPartners.filter((p) => {
      if (p.status !== PartnerStatus.ONBOARDING && p.status !== PartnerStatus.PENDING) return false;
      const pct = calculateChecklistProgress(p.checklist);
      const mandatoryDocsOk = p.documents
        .filter((d) => d.mandatory)
        .every((d) => d.status === DocumentStatus.VERIFIED);
      return pct === 100 && mandatoryDocsOk;
    });
    if (readyForActivation.length > 0) {
      insights.push({
        id: 'ins-ready-activation',
        category: 'Partners Ready for Activation',
        title: `${readyForActivation.length} partner${readyForActivation.length > 1 ? 's' : ''} ready for activation`,
        evidence: `${readyForActivation.map((p) => p.companyName).join(', ')} completed 100% of checklist items and mandatory document verification.`,
        priority: InsightPriority.HIGH,
        recommendedAction: 'Review profile and activate partner status',
        targetRoute: 'partners',
        targetFilter: { status: PartnerStatus.ONBOARDING },
        count: readyForActivation.length,
      });
    }
  }

  // 2. Incomplete partner onboarding
  if (allowPartnerInsights) {
    const incompleteOnboarding = scopedPartners.filter(
      (p) =>
        (p.status === PartnerStatus.ONBOARDING || p.status === PartnerStatus.PENDING) &&
        calculateChecklistProgress(p.checklist) < 100
    );
    if (incompleteOnboarding.length > 0) {
      insights.push({
        id: 'ins-incomplete-onboarding',
        category: 'Incomplete Partner Onboarding',
        title: isPartner
          ? 'Your partner onboarding checklist is incomplete'
          : `${incompleteOnboarding.length} partner${incompleteOnboarding.length > 1 ? 's have' : ' has'} incomplete onboarding`,
        evidence: `${incompleteOnboarding
          .map((p) => `${p.companyName} (${calculateChecklistProgress(p.checklist)}%)`)
          .join(', ')} still require checklist completion.`,
        priority: InsightPriority.MEDIUM,
        recommendedAction: isPartner
          ? 'Complete remaining onboarding checklist steps'
          : 'Follow up on pending onboarding milestones',
        targetRoute: 'partners',
        targetFilter: { status: PartnerStatus.ONBOARDING },
        count: incompleteOnboarding.length,
      });
    }
  }

  // 3. Missing mandatory documents
  if (allowPartnerInsights) {
    const missingMandatory = scopedPartners.filter((p) =>
      p.documents.some(
        (d) => d.mandatory && (d.status === DocumentStatus.MISSING || d.status === DocumentStatus.REJECTED)
      )
    );
    if (missingMandatory.length > 0) {
      const totalMissingDocs = missingMandatory.reduce(
        (sum, p) =>
          sum +
          p.documents.filter(
            (d) => d.mandatory && (d.status === DocumentStatus.MISSING || d.status === DocumentStatus.REJECTED)
          ).length,
        0
      );
      insights.push({
        id: 'ins-missing-docs',
        category: 'Missing Mandatory Documents',
        title: isPartner
          ? `${totalMissingDocs} mandatory compliance document${totalMissingDocs > 1 ? 's' : ''} missing`
          : `${missingMandatory.length} partner${missingMandatory.length > 1 ? 's' : ''} missing mandatory documents`,
        evidence: `${missingMandatory.map((p) => p.companyName).join(', ')} — ${totalMissingDocs} required file${totalMissingDocs > 1 ? 's' : ''} not yet submitted.`,
        priority: InsightPriority.HIGH,
        recommendedAction: isPartner ? 'Upload required documents now' : 'Request missing compliance uploads',
        targetRoute: 'partners',
        targetFilter: { status: PartnerStatus.ONBOARDING },
        count: missingMandatory.length,
      });
    }
  }

  // 4. Agreements approaching expiry (within 45 days)
  if (allowPartnerInsights) {
    const expiringAgreements = scopedAgreements.filter((a) => {
      const days = daysFromToday(a.expiryDate);
      return (
        (a.status === AgreementStatus.EXPIRING_SOON || a.status === AgreementStatus.ACTIVE) &&
        days >= 0 &&
        days <= 45
      );
    });
    if (expiringAgreements.length > 0) {
      insights.push({
        id: 'ins-expiring-agreements',
        category: 'Agreements Approaching Expiry',
        title: `${expiringAgreements.length} agreement${expiringAgreements.length > 1 ? 's' : ''} expiring within 45 days`,
        evidence: `${expiringAgreements
          .slice(0, 3)
          .map((a) => `${a.partnerName} (${daysFromToday(a.expiryDate)}d left)`)
          .join(', ')}.`,
        priority: InsightPriority.HIGH,
        recommendedAction: isPartner ? 'Review agreement terms with Partner Manager' : 'Initiate agreement renewal workflow',
        targetRoute: 'agreements',
        targetFilter: { status: AgreementStatus.EXPIRING_SOON },
        count: expiringAgreements.length,
      });
    }
  }

  // 5. Unresolved ownership conflicts
  if (allowSalesInsights && !isPartner) {
    const openConflicts = scopedConflicts.filter(
      (c) => c.status === ConflictStatus.OPEN || c.status === ConflictStatus.UNDER_REVIEW
    );
    if (openConflicts.length > 0) {
      insights.push({
        id: 'ins-open-conflicts',
        category: 'Unresolved Ownership Conflicts',
        title: `${openConflicts.length} unresolved account ownership conflict${openConflicts.length > 1 ? 's' : ''}`,
        evidence: `${openConflicts.map((c) => `${c.customerName} (${c.conflictType})`).join(', ')} require ownership adjudication.`,
        priority: InsightPriority.HIGH,
        recommendedAction: 'Review CRM evidence and assign final owner',
        targetRoute: 'conflicts',
        targetFilter: { status: ConflictStatus.OPEN },
        count: openConflicts.length,
      });
    }
  }

  // 6. Pending customer validations
  if (allowSalesInsights) {
    const pendingValidations = scopedCustomers.filter(
      (c) => c.validationStatus === CustomerValidationStatus.PENDING_CRM
    );
    if (pendingValidations.length > 0) {
      insights.push({
        id: 'ins-pending-customers',
        category: 'Pending Customer Validations',
        title: `${pendingValidations.length} customer registration${pendingValidations.length > 1 ? 's' : ''} awaiting CRM validation`,
        evidence: `${pendingValidations.map((c) => c.companyName).join(', ')} pending Zoho CRM lookup and account ownership check.`,
        priority: InsightPriority.MEDIUM,
        recommendedAction: isPartner
          ? 'Monitor registration validation status'
          : 'Run simulated Zoho CRM check and assign owner',
        targetRoute: 'customers',
        targetFilter: { validationStatus: CustomerValidationStatus.PENDING_CRM },
        count: pendingValidations.length,
      });
    }
  }

  // 7. Potential duplicate customers (same normalized domain across multiple customer registrations)
  if (allowSalesInsights && !isPartner) {
    const domainCounts = new Map<string, CustomerRegistration[]>();
    scopedCustomers.forEach((c) => {
      const list = domainCounts.get(c.normalizedDomain) ?? [];
      list.push(c);
      domainCounts.set(c.normalizedDomain, list);
    });
    const duplicateGroups = Array.from(domainCounts.entries()).filter(([, list]) => list.length > 1);
    if (duplicateGroups.length > 0) {
      insights.push({
        id: 'ins-duplicate-customers',
        category: 'Potential Duplicate Customers',
        title: `${duplicateGroups.length} duplicate customer domain${duplicateGroups.length > 1 ? 's' : ''} detected`,
        evidence: `${duplicateGroups
          .map(([domain, list]) => `${domain} (${list.length} records)`)
          .join(', ')} registered under multiple entries.`,
        priority: InsightPriority.HIGH,
        recommendedAction: 'Consolidate duplicate records and verify ownership',
        targetRoute: 'customers',
        targetFilter: { validationStatus: CustomerValidationStatus.CONFLICT_FLAGGED },
        count: duplicateGroups.length,
      });
    }
  }

  // 8. Expiring opportunity locks (within 14 days)
  if (allowSalesInsights) {
    const expiringLocks = scopedLocks.filter((l) => {
      const days = daysFromToday(l.expiresAt);
      return (
        (l.status === OpportunityLockStatus.ACTIVE || l.status === OpportunityLockStatus.EXPIRING) &&
        days >= 0 &&
        days <= 14
      );
    });
    if (expiringLocks.length > 0) {
      insights.push({
        id: 'ins-expiring-locks',
        category: 'Expiring Opportunity Locks',
        title: `${expiringLocks.length} opportunity lock${expiringLocks.length > 1 ? 's' : ''} expiring within 14 days`,
        evidence: `${expiringLocks
          .map((l) => `${l.customerName} (${daysFromToday(l.expiresAt)}d left)`)
          .join(', ')}.`,
        priority: InsightPriority.MEDIUM,
        recommendedAction: isPartner
          ? 'Submit deal progress update to request extension'
          : 'Review deal progress to extend or release lock',
        targetRoute: 'opportunity-locks',
        targetFilter: { status: OpportunityLockStatus.EXPIRING },
        count: expiringLocks.length,
      });
    }
  }

  // 9. Inactive protected opportunities (active lock with last activity > 21 days ago)
  if (allowSalesInsights) {
    const inactiveLocks = scopedLocks.filter((l) => {
      if (l.status !== OpportunityLockStatus.ACTIVE) return false;
      const daysSinceActivity = -daysFromToday(l.lastActivityAt);
      return daysSinceActivity > 21;
    });
    if (inactiveLocks.length > 0) {
      insights.push({
        id: 'ins-inactive-locks',
        category: 'Inactive Protected Opportunities',
        title: `${inactiveLocks.length} protected opportunit${inactiveLocks.length > 1 ? 'ies' : 'y'} inactive over 21 days`,
        evidence: `${inactiveLocks
          .map((l) => `${l.customerName} — ${l.partnerName} (${-daysFromToday(l.lastActivityAt)}d idle)`)
          .join('; ')}.`,
        priority: InsightPriority.LOW,
        recommendedAction: 'Check engagement status before continuing lock protection',
        targetRoute: 'opportunity-locks',
        targetFilter: { status: OpportunityLockStatus.ACTIVE },
        count: inactiveLocks.length,
      });
    }
  }

  // Sort by priority (High -> Medium -> Low)
  const rank: Record<InsightPriority, number> = {
    [InsightPriority.HIGH]: 0,
    [InsightPriority.MEDIUM]: 1,
    [InsightPriority.LOW]: 2,
  };
  return insights.sort((a, b) => rank[a.priority] - rank[b.priority]);
}
