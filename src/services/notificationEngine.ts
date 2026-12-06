import {
  AgreementStatus,
  AppNotification,
  ConflictStatus,
  CustomerRegistration,
  CustomerValidationStatus,
  DocumentStatus,
  NotificationCategory,
  OpportunityLock,
  OpportunityLockStatus,
  OwnershipConflict,
  Partner,
  PartnerAgreement,
  PartnerStatus,
  UserRole,
} from '../types/domain';
import { daysFromToday } from '../utils/formatters';

interface NotificationGenerationInput {
  partners: Partner[];
  agreements: PartnerAgreement[];
  customers: CustomerRegistration[];
  opportunityLocks: OpportunityLock[];
  conflicts: OwnershipConflict[];
  existingNotifications: AppNotification[];
}

/**
 * Generates deduplicated Phase 1 notifications from live business records.
 * Restricted strictly to the 7 permitted Phase 1 notification categories.
 * Runs client-side on application startup and manual/data refresh (no background workers claimed).
 */
export function syncNotificationsFromRecords(input: NotificationGenerationInput): AppNotification[] {
  const existingByKey = new Map<string, AppNotification>();
  input.existingNotifications.forEach((n) => existingByKey.set(n.dedupeKey, n));

  const nextList: AppNotification[] = [];
  const seenKeys = new Set<string>();

  const pushUnique = (notif: Omit<AppNotification, 'id' | 'read'>) => {
    if (seenKeys.has(notif.dedupeKey)) return;
    seenKeys.add(notif.dedupeKey);
    const existing = existingByKey.get(notif.dedupeKey);
    if (existing) {
      nextList.push({
        ...notif,
        id: existing.id,
        read: existing.read,
        createdAt: existing.createdAt,
      });
    } else {
      nextList.push({
        ...notif,
        id: `NTF-${notif.dedupeKey}`,
        read: false,
      });
    }
  };

  // 1. Partner Onboarding & Pending Verification
  input.partners.forEach((p) => {
    if (p.status === PartnerStatus.PENDING) {
      pushUnique({
        dedupeKey: `partner-pending-${p.id}`,
        category: NotificationCategory.PARTNER_ONBOARDING,
        title: `New partner application: ${p.companyName}`,
        message: `${p.companyName} (${p.id}) submitted digital registration and is awaiting initial onboarding review.`,
        severity: 'info',
        createdAt: new Date(p.registeredAt).toISOString(),
        targetRoute: 'partners',
        targetFilter: { status: PartnerStatus.PENDING },
        visibleToRoles: [UserRole.MANAGEMENT, UserRole.PARTNER_MANAGER, UserRole.SYSTEM_ADMIN],
        partnerId: p.id,
      });
    }

    // 2. Document Verification (uploaded awaiting review OR missing mandatory)
    const uploadedDocs = p.documents.filter((d) => d.status === DocumentStatus.UPLOADED);
    if (uploadedDocs.length > 0) {
      pushUnique({
        dedupeKey: `doc-review-${p.id}-${uploadedDocs.length}`,
        category: NotificationCategory.DOCUMENT_VERIFICATION,
        title: `${uploadedDocs.length} document${uploadedDocs.length > 1 ? 's' : ''} awaiting verification`,
        message: `${p.companyName} uploaded ${uploadedDocs.map((d) => d.name).join(', ')} for compliance verification.`,
        severity: 'warning',
        createdAt: new Date().toISOString(),
        targetRoute: 'partners',
        targetFilter: { status: p.status },
        visibleToRoles: [UserRole.MANAGEMENT, UserRole.PARTNER_MANAGER],
        partnerId: p.id,
      });
    }

    const missingMandatory = p.documents.filter((d) => d.mandatory && d.status === DocumentStatus.MISSING);
    if (missingMandatory.length > 0 && p.status === PartnerStatus.ONBOARDING) {
      pushUnique({
        dedupeKey: `doc-missing-${p.id}-${missingMandatory.length}`,
        category: NotificationCategory.DOCUMENT_VERIFICATION,
        title: `Action required: Upload ${missingMandatory.length} mandatory document${missingMandatory.length > 1 ? 's' : ''}`,
        message: `${p.companyName} still needs to submit ${missingMandatory.map((d) => d.name).join(', ')} to complete onboarding.`,
        severity: 'warning',
        createdAt: new Date().toISOString(),
        targetRoute: 'partners',
        targetFilter: { status: PartnerStatus.ONBOARDING },
        visibleToRoles: [UserRole.PARTNER, UserRole.PARTNER_MANAGER],
        partnerId: p.id,
      });
    }
  });

  // 3. Agreement Renewal Notifications
  input.agreements.forEach((a) => {
    const daysLeft = daysFromToday(a.expiryDate);
    if (
      (a.status === AgreementStatus.EXPIRING_SOON || a.status === AgreementStatus.ACTIVE) &&
      daysLeft >= 0 &&
      daysLeft <= 45
    ) {
      pushUnique({
        dedupeKey: `agr-expiring-${a.id}`,
        category: NotificationCategory.AGREEMENT_RENEWAL,
        title: `Agreement expiring in ${daysLeft} days: ${a.partnerName}`,
        message: `${a.agreementType} (${a.id}) expires on ${a.expiryDate}. Initiate renewal to prevent partner activation disruption.`,
        severity: daysLeft <= 20 ? 'critical' : 'warning',
        createdAt: new Date(a.lastUpdatedAt).toISOString(),
        targetRoute: 'agreements',
        targetFilter: { status: AgreementStatus.EXPIRING_SOON },
        visibleToRoles: [UserRole.MANAGEMENT, UserRole.PARTNER_MANAGER, UserRole.PARTNER],
        partnerId: a.partnerId,
      });
    }
  });

  // 4. Customer Registration & Account Ownership
  input.customers.forEach((c) => {
    if (c.validationStatus === CustomerValidationStatus.PENDING_CRM) {
      pushUnique({
        dedupeKey: `cust-pending-${c.id}`,
        category: NotificationCategory.CUSTOMER_REGISTRATION,
        title: `Customer awaiting CRM validation: ${c.companyName}`,
        message: `Registered by ${c.submittedByPartnerName || 'Internal Sales'} (${c.normalizedDomain}). Run simulated Zoho CRM check to confirm ownership.`,
        severity: 'info',
        createdAt: new Date(c.registeredAt).toISOString(),
        targetRoute: 'customers',
        targetFilter: { validationStatus: CustomerValidationStatus.PENDING_CRM },
        visibleToRoles: [UserRole.MANAGEMENT, UserRole.SALES_MANAGER, UserRole.PARTNER],
        partnerId: c.submittedByPartnerId,
      });
    }
  });

  // 5. Opportunity Lock Expiry & Pending Approval
  input.opportunityLocks.forEach((l) => {
    const daysLeft = daysFromToday(l.expiresAt);
    if (
      (l.status === OpportunityLockStatus.EXPIRING || l.status === OpportunityLockStatus.ACTIVE) &&
      daysLeft >= 0 &&
      daysLeft <= 14
    ) {
      pushUnique({
        dedupeKey: `lock-expiring-${l.id}`,
        category: NotificationCategory.OPPORTUNITY_LOCK_EXPIRY,
        title: `Opportunity lock expiring in ${daysLeft} days`,
        message: `${l.customerName} — "${l.opportunityTitle}" (${l.partnerName}) lock protection expires on ${l.expiresAt}.`,
        severity: 'warning',
        createdAt: new Date(l.lastActivityAt).toISOString(),
        targetRoute: 'opportunity-locks',
        targetFilter: { status: OpportunityLockStatus.EXPIRING },
        visibleToRoles: [UserRole.MANAGEMENT, UserRole.SALES_MANAGER, UserRole.PARTNER],
        partnerId: l.partnerId,
      });
    }

    if (l.status === OpportunityLockStatus.PENDING) {
      pushUnique({
        dedupeKey: `lock-pending-${l.id}`,
        category: NotificationCategory.ACCOUNT_OWNERSHIP,
        title: `Opportunity lock requested: ${l.customerName}`,
        message: `${l.partnerName} requested 90-day lock-in for "${l.opportunityTitle}".`,
        severity: 'info',
        createdAt: new Date(l.requestedAt).toISOString(),
        targetRoute: 'opportunity-locks',
        targetFilter: { status: OpportunityLockStatus.PENDING },
        visibleToRoles: [UserRole.MANAGEMENT, UserRole.SALES_MANAGER],
        partnerId: l.partnerId,
      });
    }
  });

  // 6. Ownership Conflicts
  input.conflicts.forEach((conf) => {
    if (conf.status === ConflictStatus.OPEN || conf.status === ConflictStatus.UNDER_REVIEW) {
      pushUnique({
        dedupeKey: `conflict-open-${conf.id}`,
        category: NotificationCategory.CONFLICT_RESOLUTION,
        title: `Ownership conflict: ${conf.customerName} (${conf.conflictType})`,
        message: `${conf.primaryClaimant} vs ${conf.secondaryClaimant}. Review simulated CRM evidence and adjudicate ownership.`,
        severity: 'critical',
        createdAt: new Date(conf.detectedAt).toISOString(),
        targetRoute: 'conflicts',
        targetFilter: { status: conf.status },
        visibleToRoles: [UserRole.MANAGEMENT, UserRole.SALES_MANAGER],
      });
    }
  });

  // Keep any manually pushed event notifications not covered above
  input.existingNotifications.forEach((n) => {
    if (n.dedupeKey.startsWith('manual-') && !seenKeys.has(n.dedupeKey)) {
      nextList.push(n);
    }
  });

  return nextList.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
}

export function filterNotificationsForUser(
  notifications: AppNotification[],
  role: UserRole,
  partnerId?: string
): AppNotification[] {
  return notifications.filter((n) => {
    if (!n.visibleToRoles.includes(role)) return false;
    if (role === UserRole.PARTNER) {
      return n.partnerId === partnerId;
    }
    return true;
  });
}
