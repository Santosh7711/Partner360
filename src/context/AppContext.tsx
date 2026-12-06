import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { isRouteEnabled } from '../config/features';
import { DEFAULT_ROLE_PERMISSIONS, DEMO_USERS } from '../config/roles';
import { createInitialMockDatabase } from '../data/mockDatabase';
import { generateDeterministicInsights } from '../services/insightsEngine';
import { filterNotificationsForUser, syncNotificationsFromRecords } from '../services/notificationEngine';
import { zohoCrmService } from '../services/zohoCrmService';
import {
  AgreementStatus,
  AppNotification,
  AuditLogEntry,
  ConflictStatus,
  CustomerRegistration,
  CustomerValidationStatus,
  DemoUser,
  DocumentStatus,
  EnabledRouteKey,
  IntelligentInsight,
  OpportunityLock,
  OpportunityLockStatus,
  OwnershipConflict,
  OwnershipType,
  Partner,
  PartnerAgreement,
  PartnerStatus,
  RolePermissionSet,
  RouteNavigationIntent,
  UserRole,
  ZohoCrmRecord,
} from '../types/domain';
import { daysFromToday, normalizeDomain, offsetDateIso } from '../utils/formatters';

const STORAGE_KEY = 'netlabs_partner360_phase1_store_v1';

interface PersistedState {
  partners: Partner[];
  agreements: PartnerAgreement[];
  customers: CustomerRegistration[];
  opportunityLocks: OpportunityLock[];
  conflicts: OwnershipConflict[];
  zohoCrmRecords: ZohoCrmRecord[];
  notifications: AppNotification[];
  auditLogs: AuditLogEntry[];
  users: DemoUser[];
  rolePermissions: Record<UserRole, RolePermissionSet>;
  currentUserId: string;
  isAuthenticated: boolean;
  lastExpiryCheckAt: string;
}

function loadInitialState(): PersistedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as PersistedState;
      if (parsed && Array.isArray(parsed.partners) && Array.isArray(parsed.customers)) {
        const syncedNotifs = syncNotificationsFromRecords({
          partners: parsed.partners,
          agreements: parsed.agreements,
          customers: parsed.customers,
          opportunityLocks: parsed.opportunityLocks,
          conflicts: parsed.conflicts,
          existingNotifications: parsed.notifications ?? [],
        });
        return {
          ...parsed,
          notifications: syncedNotifs,
          lastExpiryCheckAt: new Date().toISOString(),
        };
      }
    }
  } catch {
    // Fall back to fresh seeded state if storage is unavailable or corrupted
  }

  const db = createInitialMockDatabase();
  const notifications = syncNotificationsFromRecords({
    partners: db.partners,
    agreements: db.agreements,
    customers: db.customers,
    opportunityLocks: db.opportunityLocks,
    conflicts: db.conflicts,
    existingNotifications: [],
  });

  return {
    partners: db.partners,
    agreements: db.agreements,
    customers: db.customers,
    opportunityLocks: db.opportunityLocks,
    conflicts: db.conflicts,
    zohoCrmRecords: db.zohoCrmRecords,
    notifications,
    auditLogs: db.auditLogs,
    users: DEMO_USERS,
    rolePermissions: DEFAULT_ROLE_PERMISSIONS,
    currentUserId: DEMO_USERS[0].id,
    isAuthenticated: true,
    lastExpiryCheckAt: new Date().toISOString(),
  };
}

export interface RegisterPartnerPayload {
  companyName: string;
  legalName: string;
  domain: string;
  partnerType: Partner['partnerType'];
  tier: Partner['tier'];
  region: Partner['region'];
  country: string;
  taxId: string;
  primaryContactName: string;
  primaryContactEmail: string;
  primaryContactPhone: string;
  uploadedDocTypes: Partner['documents'][number]['type'][];
  saveAsDraft?: boolean;
}

export interface RegisterCustomerPayload {
  companyName: string;
  domain: string;
  businessId: string;
  industry: string;
  region: string;
  contactName: string;
  contactEmail: string;
  submittedByPartnerId?: string;
  notes?: string;
}

export interface RequestLockPayload {
  customerId: string;
  partnerId: string;
  opportunityTitle: string;
  solutionTrack: OpportunityLock['solutionTrack'];
  estimatedValueUsd: number;
  notes?: string;
}

interface AppContextValue {
  // Auth & Navigation
  currentUser: DemoUser;
  isAuthenticated: boolean;
  permissions: RolePermissionSet;
  allUsers: DemoUser[];
  rolePermissions: Record<UserRole, RolePermissionSet>;
  activeRoute: EnabledRouteKey;
  routeFilter: Record<string, string>;
  routeTab: string | undefined;
  blockedRouteNotice: string | null;
  dismissBlockedNotice: () => void;
  navigate: (intent: RouteNavigationIntent | EnabledRouteKey) => void;
  switchUser: (userId: string) => void;
  signOut: () => void;
  signInAs: (userId: string) => void;

  // Scoped Data (strictly isolated for Partner role)
  partners: Partner[];
  allPartners: Partner[];
  agreements: PartnerAgreement[];
  customers: CustomerRegistration[];
  opportunityLocks: OpportunityLock[];
  conflicts: OwnershipConflict[];
  zohoCrmRecords: ZohoCrmRecord[];
  notifications: AppNotification[];
  unreadNotificationCount: number;
  auditLogs: AuditLogEntry[];
  insights: IntelligentInsight[];
  lastExpiryCheckAt: string;

  // Partner Actions
  registerPartner: (payload: RegisterPartnerPayload) => Partner;
  toggleChecklistItem: (partnerId: string, checklistItemId: string) => void;
  uploadPartnerDocument: (partnerId: string, docId: string, fileName: string) => void;
  verifyPartnerDocument: (partnerId: string, docId: string, approved: boolean, reason?: string) => void;
  updatePartnerStatus: (partnerId: string, nextStatus: PartnerStatus, note?: string) => void;

  // Agreement Actions
  initiateAgreementRenewal: (agreementId: string) => void;
  completeAgreementRenewal: (agreementId: string) => void;

  // Customer & CRM Actions
  registerCustomer: (payload: RegisterCustomerPayload) => CustomerRegistration;
  runCustomerCrmValidation: (customerId: string) => CustomerRegistration | undefined;
  updateCustomerOwnership: (
    customerId: string,
    ownershipType: OwnershipType,
    internalOwner: string,
    validationStatus: CustomerValidationStatus
  ) => void;

  // Opportunity Lock Actions
  requestOpportunityLock: (payload: RequestLockPayload) => OpportunityLock;
  approveOpportunityLock: (lockId: string) => void;
  extendOpportunityLock: (lockId: string, extraDays: number) => void;
  releaseOpportunityLock: (lockId: string) => void;

  // Conflict Actions
  markConflictUnderReview: (conflictId: string) => void;
  resolveConflict: (
    conflictId: string,
    winnerType: 'Direct' | 'PrimaryPartner' | 'SecondaryPartner',
    resolutionNotes: string
  ) => void;

  // Notification & System Actions
  markNotificationRead: (notificationId: string) => void;
  markAllNotificationsRead: () => void;
  runBrowserExpiryCheck: () => void;
  updateRolePermission: (role: UserRole, key: keyof RolePermissionSet, value: boolean) => void;
  toggleUserActive: (userId: string) => void;
  resetDemoData: () => void;
  toastMessage: string | null;
  showToast: (msg: string) => void;
}

const AppContext = createContext<AppContextValue | undefined>(undefined);

function canRoleAccessRoute(route: EnabledRouteKey, perms: RolePermissionSet): boolean {
  switch (route) {
    case 'dashboard':
      return perms.viewDashboard;
    case 'partners':
      return perms.viewPartners;
    case 'agreements':
      return perms.viewAgreements;
    case 'customers':
      return perms.viewCustomers;
    case 'opportunity-locks':
      return perms.viewOpportunityLocks;
    case 'conflicts':
      return perms.viewConflicts;
    case 'notifications':
      return perms.viewNotifications;
    case 'settings':
      return perms.viewSettings;
    default:
      return false;
  }
}

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<PersistedState>(() => loadInitialState());
  const [activeRoute, setActiveRoute] = useState<EnabledRouteKey>('dashboard');
  const [routeFilter, setRouteFilter] = useState<Record<string, string>>({});
  const [routeTab, setRouteTab] = useState<string | undefined>(undefined);
  const [blockedRouteNotice, setBlockedRouteNotice] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
  }, []);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = window.setTimeout(() => setToastMessage(null), 3600);
    return () => window.clearTimeout(timer);
  }, [toastMessage]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore quota errors in restricted sandboxes
    }
  }, [state]);

  const currentUser = useMemo(
    () => state.users.find((u) => u.id === state.currentUserId) ?? state.users[0],
    [state.users, state.currentUserId]
  );

  const permissions = useMemo(
    () => state.rolePermissions[currentUser.role] ?? DEFAULT_ROLE_PERMISSIONS[currentUser.role],
    [state.rolePermissions, currentUser.role]
  );

  // Guard hash-based direct URL navigation against disabled modules and RBAC permissions
  useEffect(() => {
    const syncFromHash = () => {
      const rawHash = window.location.hash.replace(/^#\/?/, '').trim();
      if (!rawHash) return;
      const slug = rawHash.split('?')[0].toLowerCase();
      if (!isRouteEnabled(slug)) {
        setBlockedRouteNotice(
          `The requested module ("/${slug}") is disabled in the current Management-approved Phase 1 scope.`
        );
        setActiveRoute('dashboard');
        window.location.hash = '#/dashboard';
        return;
      }
      if (!canRoleAccessRoute(slug, permissions)) {
        setBlockedRouteNotice(
          `Your current role does not have access to "/${slug}". Redirected to your workspace dashboard.`
        );
        setActiveRoute('dashboard');
        window.location.hash = '#/dashboard';
        return;
      }
      setActiveRoute(slug);
    };

    syncFromHash();
    window.addEventListener('hashchange', syncFromHash);
    return () => window.removeEventListener('hashchange', syncFromHash);
  }, [permissions]);

  const navigate = useCallback(
    (intent: RouteNavigationIntent | EnabledRouteKey) => {
      const target: RouteNavigationIntent =
        typeof intent === 'string' ? { route: intent } : intent;

      if (!isRouteEnabled(target.route)) {
        setBlockedRouteNotice('That module is disabled in Phase 1.');
        return;
      }
      if (!canRoleAccessRoute(target.route, permissions)) {
        setBlockedRouteNotice('Your current role does not have permission to open that section.');
        return;
      }

      setBlockedRouteNotice(null);
      setActiveRoute(target.route);
      setRouteFilter(target.filter ?? {});
      setRouteTab(target.tab);
      window.location.hash = `#/${target.route}`;
    },
    [permissions]
  );

  const appendAudit = useCallback(
    (prev: PersistedState, module: string, action: string, entityId: string, summary: string): AuditLogEntry[] => {
      const entry: AuditLogEntry = {
        id: `AUD-${Date.now().toString().slice(-6)}`,
        timestamp: new Date().toISOString(),
        actorName: currentUser.name,
        actorRole: currentUser.role,
        module,
        action,
        entityId,
        summary,
      };
      return [entry, ...prev.auditLogs];
    },
    [currentUser]
  );

  const resyncNotifs = (next: PersistedState): PersistedState => ({
    ...next,
    notifications: syncNotificationsFromRecords({
      partners: next.partners,
      agreements: next.agreements,
      customers: next.customers,
      opportunityLocks: next.opportunityLocks,
      conflicts: next.conflicts,
      existingNotifications: next.notifications,
    }),
  });

  const switchUser = useCallback(
    (userId: string) => {
      const targetUser = state.users.find((u) => u.id === userId);
      if (!targetUser) return;
      setState((prev) => ({
        ...prev,
        currentUserId: userId,
        isAuthenticated: true,
        auditLogs: [
          {
            id: `AUD-${Date.now().toString().slice(-6)}`,
            timestamp: new Date().toISOString(),
            actorName: targetUser.name,
            actorRole: targetUser.role,
            module: 'Demo Session',
            action: 'Role Switched',
            entityId: targetUser.id,
            summary: `Switched demo workspace persona to ${targetUser.personaLabel || targetUser.name}.`,
          },
          ...prev.auditLogs,
        ],
      }));
      setRouteFilter({});
      setRouteTab(undefined);
      setBlockedRouteNotice(null);
      setActiveRoute('dashboard');
      window.location.hash = '#/dashboard';
      showToast(`Switched workspace to ${targetUser.name} (${targetUser.title})`);
    },
    [state.users, showToast]
  );

  const signOut = useCallback(() => {
    setState((prev) => ({ ...prev, isAuthenticated: false }));
  }, []);

  const signInAs = useCallback(
    (userId: string) => {
      setState((prev) => ({ ...prev, currentUserId: userId, isAuthenticated: true }));
      setActiveRoute('dashboard');
      window.location.hash = '#/dashboard';
    },
    []
  );

  // Scoped data respecting strict Partner isolation
  const isPartnerRole = currentUser.role === UserRole.PARTNER;
  const partnerScopeId = currentUser.partnerId;

  const scopedPartners = useMemo(
    () => (isPartnerRole ? state.partners.filter((p) => p.id === partnerScopeId) : state.partners),
    [state.partners, isPartnerRole, partnerScopeId]
  );

  const scopedAgreements = useMemo(
    () => (isPartnerRole ? state.agreements.filter((a) => a.partnerId === partnerScopeId) : state.agreements),
    [state.agreements, isPartnerRole, partnerScopeId]
  );

  const scopedCustomers = useMemo(
    () =>
      isPartnerRole
        ? state.customers.filter((c) => c.submittedByPartnerId === partnerScopeId)
        : state.customers,
    [state.customers, isPartnerRole, partnerScopeId]
  );

  const scopedLocks = useMemo(
    () =>
      isPartnerRole
        ? state.opportunityLocks.filter((l) => l.partnerId === partnerScopeId)
        : state.opportunityLocks,
    [state.opportunityLocks, isPartnerRole, partnerScopeId]
  );

  const scopedConflicts = useMemo(
    () => (isPartnerRole ? [] : state.conflicts),
    [state.conflicts, isPartnerRole]
  );

  const scopedNotifications = useMemo(
    () => filterNotificationsForUser(state.notifications, currentUser.role, partnerScopeId),
    [state.notifications, currentUser.role, partnerScopeId]
  );

  const unreadNotificationCount = useMemo(
    () => scopedNotifications.filter((n) => !n.read).length,
    [scopedNotifications]
  );

  const insights = useMemo(
    () =>
      generateDeterministicInsights({
        partners: state.partners,
        agreements: state.agreements,
        customers: state.customers,
        opportunityLocks: state.opportunityLocks,
        conflicts: state.conflicts,
        role: currentUser.role,
        partnerId: partnerScopeId,
      }),
    [state.partners, state.agreements, state.customers, state.opportunityLocks, state.conflicts, currentUser.role, partnerScopeId]
  );

  // Mutations
  const registerPartner = useCallback(
    (payload: RegisterPartnerPayload): Partner => {
      const nextNum = state.partners.length + 1;
      const newId = `PTR-2026-${String(nextNum).padStart(3, '0')}`;
      const today = new Date().toISOString().slice(0, 10);
      const docTemplates: { id: string; name: string; type: Partner['documents'][number]['type']; mandatory: boolean }[] = [
        { id: 'doc-inc', name: 'Certificate of Incorporation', type: 'Certificate of Incorporation', mandatory: true },
        { id: 'doc-tax', name: 'Tax Registration (GSTIN / EIN)', type: 'Tax Registration (GSTIN/EIN)', mandatory: true },
        { id: 'doc-nda', name: 'Signed Mutual NDA', type: 'Signed NDA', mandatory: true },
        { id: 'doc-bank', name: 'Banking & Compliance Declaration', type: 'Banking & Compliance', mandatory: false },
      ];

      const newPartner: Partner = {
        id: newId,
        companyName: payload.companyName.trim(),
        legalName: payload.legalName.trim() || payload.companyName.trim(),
        domain: normalizeDomain(payload.domain),
        partnerType: payload.partnerType,
        tier: payload.tier,
        region: payload.region,
        country: payload.country.trim(),
        taxId: payload.taxId.trim(),
        primaryContactName: payload.primaryContactName.trim(),
        primaryContactEmail: payload.primaryContactEmail.trim(),
        primaryContactPhone: payload.primaryContactPhone.trim(),
        status: payload.saveAsDraft ? PartnerStatus.PENDING : PartnerStatus.ONBOARDING,
        assignedPartnerManager: 'Ananya Sharma',
        registeredAt: today,
        checklist: [
          {
            id: 'chk-profile',
            label: 'Corporate Profile & Tax Verification',
            description: 'Legal entity name, domain, tax registration ID, and primary contacts verified.',
            completed: !payload.saveAsDraft,
            completedAt: !payload.saveAsDraft ? today : undefined,
            completedBy: !payload.saveAsDraft ? currentUser.name : undefined,
          },
          {
            id: 'chk-kyc',
            label: 'Compliance & KYB Document Review',
            description: 'Incorporation certificate, tax certificate, and banking details validated.',
            completed: false,
          },
          {
            id: 'chk-nda',
            label: 'Mutual NDA Executed',
            description: 'Signed non-disclosure agreement archived in repository.',
            completed: false,
          },
          {
            id: 'chk-agreement',
            label: 'Partner Agreement Countersigned',
            description: 'Commercial terms and partner tier addendum countersigned by both parties.',
            completed: false,
          },
          {
            id: 'chk-enablement',
            label: 'Portal Access & Kickoff Readiness',
            description: 'Partner portal credentials issued and onboarding orientation completed.',
            completed: false,
          },
        ],
        documents: docTemplates.map((tpl) => {
          const uploaded = payload.uploadedDocTypes.includes(tpl.type);
          return {
            ...tpl,
            status: uploaded ? DocumentStatus.UPLOADED : DocumentStatus.MISSING,
            fileName: uploaded
              ? `${normalizeDomain(payload.domain).split('.')[0]}_${tpl.id}.pdf`
              : undefined,
            uploadedAt: uploaded ? today : undefined,
          };
        }),
        history: [
          {
            id: `h-${Date.now()}`,
            timestamp: new Date().toISOString(),
            actor: currentUser.name,
            action: payload.saveAsDraft ? 'Draft Saved' : 'Submitted for Review',
            details: payload.saveAsDraft
              ? `Saved partner registration draft (${newId}).`
              : `Digital partner registration submitted with Partner ID ${newId}.`,
          },
        ],
      };

      const draftAgreement: PartnerAgreement = {
        id: `AGR-2026-${String(state.agreements.length + 1).padStart(3, '0')}`,
        partnerId: newId,
        partnerName: newPartner.companyName,
        agreementType:
          payload.partnerType === 'Cloud Reseller'
            ? 'Authorized Reseller Agreement'
            : 'Master Partner Agreement',
        version: 'v2.4',
        effectiveDate: today,
        expiryDate: offsetDateIso(365),
        status: AgreementStatus.DRAFT,
        autoRenew: false,
        renewalNoticeSent: false,
        lastUpdatedAt: today,
      };

      setState((prev) =>
        resyncNotifs({
          ...prev,
          partners: [newPartner, ...prev.partners],
          agreements: [draftAgreement, ...prev.agreements],
          auditLogs: appendAudit(
            prev,
            'Partner Onboarding',
            payload.saveAsDraft ? 'Partner Draft Saved' : 'Partner Registered',
            newId,
            `${payload.saveAsDraft ? 'Saved draft' : 'Registered partner'} ${newPartner.companyName} (${newId}).`
          ),
        })
      );

      showToast(
        payload.saveAsDraft
          ? `Draft saved for ${newPartner.companyName} (${newId})`
          : `Partner ${newPartner.companyName} registered with ID ${newId}`
      );
      return newPartner;
    },
    [state.partners.length, state.agreements.length, currentUser.name, appendAudit, showToast]
  );

  const toggleChecklistItem = useCallback(
    (partnerId: string, checklistItemId: string) => {
      const today = new Date().toISOString().slice(0, 10);
      setState((prev) => {
        const partners = prev.partners.map((p) => {
          if (p.id !== partnerId) return p;
          const checklist = p.checklist.map((item) =>
            item.id === checklistItemId
              ? {
                  ...item,
                  completed: !item.completed,
                  completedAt: !item.completed ? today : undefined,
                  completedBy: !item.completed ? currentUser.name : undefined,
                }
              : item
          );
          const targetItem = p.checklist.find((i) => i.id === checklistItemId);
          return {
            ...p,
            status: p.status === PartnerStatus.PENDING ? PartnerStatus.ONBOARDING : p.status,
            checklist,
            history: [
              {
                id: `h-${Date.now()}`,
                timestamp: new Date().toISOString(),
                actor: currentUser.name,
                action: 'Checklist Updated',
                details: `${targetItem?.completed ? 'Unchecked' : 'Completed'} "${targetItem?.label}".`,
              },
              ...p.history,
            ],
          };
        });
        return resyncNotifs({
          ...prev,
          partners,
          auditLogs: appendAudit(
            prev,
            'Partner Onboarding',
            'Checklist Updated',
            partnerId,
            `Updated onboarding checklist item ${checklistItemId} for ${partnerId}.`
          ),
        });
      });
      showToast('Onboarding checklist updated');
    },
    [currentUser.name, appendAudit, showToast]
  );

  const uploadPartnerDocument = useCallback(
    (partnerId: string, docId: string, fileName: string) => {
      const today = new Date().toISOString().slice(0, 10);
      setState((prev) => {
        const partners = prev.partners.map((p) => {
          if (p.id !== partnerId) return p;
          const doc = p.documents.find((d) => d.id === docId);
          return {
            ...p,
            documents: p.documents.map((d) =>
              d.id === docId
                ? {
                    ...d,
                    status: DocumentStatus.UPLOADED,
                    fileName,
                    uploadedAt: today,
                    rejectionReason: undefined,
                  }
                : d
            ),
            history: [
              {
                id: `h-${Date.now()}`,
                timestamp: new Date().toISOString(),
                actor: currentUser.name,
                action: 'Document Uploaded',
                details: `Uploaded ${fileName} for ${doc?.name ?? docId}.`,
              },
              ...p.history,
            ],
          };
        });
        return resyncNotifs({
          ...prev,
          partners,
          auditLogs: appendAudit(
            prev,
            'Document Management',
            'Document Uploaded',
            partnerId,
            `Uploaded ${fileName} for partner ${partnerId}.`
          ),
        });
      });
      showToast(`Uploaded ${fileName}`);
    },
    [currentUser.name, appendAudit, showToast]
  );

  const verifyPartnerDocument = useCallback(
    (partnerId: string, docId: string, approved: boolean, reason?: string) => {
      const today = new Date().toISOString().slice(0, 10);
      setState((prev) => {
        const partners = prev.partners.map((p) => {
          if (p.id !== partnerId) return p;
          const doc = p.documents.find((d) => d.id === docId);
          return {
            ...p,
            status: p.status === PartnerStatus.PENDING ? PartnerStatus.ONBOARDING : p.status,
            documents: p.documents.map((d) =>
              d.id === docId
                ? {
                    ...d,
                    status: approved ? DocumentStatus.VERIFIED : DocumentStatus.REJECTED,
                    verifiedBy: currentUser.name,
                    verifiedAt: today,
                    rejectionReason: approved ? undefined : reason || 'Document requires resubmission.',
                  }
                : d
            ),
            history: [
              {
                id: `h-${Date.now()}`,
                timestamp: new Date().toISOString(),
                actor: currentUser.name,
                action: approved ? 'Document Verified' : 'Document Rejected',
                details: `${approved ? 'Verified' : 'Rejected'} ${doc?.name ?? docId}${reason ? `: ${reason}` : ''}.`,
              },
              ...p.history,
            ],
          };
        });
        return resyncNotifs({
          ...prev,
          partners,
          auditLogs: appendAudit(
            prev,
            'Document Management',
            approved ? 'Document Verified' : 'Document Rejected',
            partnerId,
            `${approved ? 'Verified' : 'Rejected'} document ${docId} for ${partnerId}.`
          ),
        });
      });
      showToast(approved ? 'Document verified successfully' : 'Document marked for resubmission');
    },
    [currentUser.name, appendAudit, showToast]
  );

  const updatePartnerStatus = useCallback(
    (partnerId: string, nextStatus: PartnerStatus, note?: string) => {
      const today = new Date().toISOString().slice(0, 10);
      setState((prev) => {
        const partners = prev.partners.map((p) => {
          if (p.id !== partnerId) return p;
          return {
            ...p,
            status: nextStatus,
            activatedAt: nextStatus === PartnerStatus.ACTIVE ? today : p.activatedAt,
            history: [
              {
                id: `h-${Date.now()}`,
                timestamp: new Date().toISOString(),
                actor: currentUser.name,
                action: `Status Changed to ${nextStatus}`,
                details: note || `Partner activation status updated to ${nextStatus}.`,
              },
              ...p.history,
            ],
          };
        });

        // If activating partner, ensure draft agreement transitions to Active
        const agreements =
          nextStatus === PartnerStatus.ACTIVE
            ? prev.agreements.map((a) =>
                a.partnerId === partnerId && a.status === AgreementStatus.DRAFT
                  ? {
                      ...a,
                      status: AgreementStatus.ACTIVE,
                      effectiveDate: today,
                      expiryDate: offsetDateIso(365),
                      signedByNetlabs: currentUser.name,
                      lastUpdatedAt: today,
                    }
                  : a
              )
            : prev.agreements;

        return resyncNotifs({
          ...prev,
          partners,
          agreements,
          auditLogs: appendAudit(
            prev,
            'Partner Lifecycle',
            `Partner ${nextStatus}`,
            partnerId,
            `Changed status of ${partnerId} to ${nextStatus}.`
          ),
        });
      });
      showToast(`Partner ${partnerId} status updated to ${nextStatus}`);
    },
    [currentUser.name, appendAudit, showToast]
  );

  const initiateAgreementRenewal = useCallback(
    (agreementId: string) => {
      const today = new Date().toISOString().slice(0, 10);
      setState((prev) => {
        const agreements = prev.agreements.map((a) =>
          a.id === agreementId
            ? {
                ...a,
                status: AgreementStatus.RENEWAL_IN_PROGRESS,
                renewalNoticeSent: true,
                lastUpdatedAt: today,
              }
            : a
        );
        return resyncNotifs({
          ...prev,
          agreements,
          auditLogs: appendAudit(
            prev,
            'Agreement Management',
            'Renewal Initiated',
            agreementId,
            `Initiated agreement renewal workflow for ${agreementId}.`
          ),
        });
      });
      showToast(`Renewal initiated for ${agreementId}`);
    },
    [appendAudit, showToast]
  );

  const completeAgreementRenewal = useCallback(
    (agreementId: string) => {
      const today = new Date().toISOString().slice(0, 10);
      setState((prev) => {
        const agreements = prev.agreements.map((a) =>
          a.id === agreementId
            ? {
                ...a,
                status: AgreementStatus.ACTIVE,
                effectiveDate: today,
                expiryDate: offsetDateIso(365),
                version: 'v2.5',
                signedByNetlabs: currentUser.name,
                renewalNoticeSent: false,
                lastUpdatedAt: today,
              }
            : a
        );
        return resyncNotifs({
          ...prev,
          agreements,
          auditLogs: appendAudit(
            prev,
            'Agreement Management',
            'Agreement Renewed',
            agreementId,
            `Completed 12-month renewal for agreement ${agreementId}.`
          ),
        });
      });
      showToast(`Agreement ${agreementId} renewed for 12 months`);
    },
    [currentUser.name, appendAudit, showToast]
  );

  const registerCustomer = useCallback(
    (payload: RegisterCustomerPayload): CustomerRegistration => {
      const today = new Date().toISOString().slice(0, 10);
      const normDomain = normalizeDomain(payload.domain);
      const partner = payload.submittedByPartnerId
        ? state.partners.find((p) => p.id === payload.submittedByPartnerId)
        : undefined;

      const crmResult = zohoCrmService.validateCustomer(state.zohoCrmRecords, {
        companyName: payload.companyName,
        domain: normDomain,
        businessId: payload.businessId,
      });

      const existingLocalSameDomain = state.customers.find((c) => c.normalizedDomain === normDomain);

      let validationStatus = CustomerValidationStatus.PENDING_CRM;
      let ownershipType = OwnershipType.UNASSIGNED;
      let internalAccountOwner: string | undefined = crmResult.crmAccountOwner;
      let newConflict: OwnershipConflict | null = null;

      const newId = `CUST-2026-${String(state.customers.length + 1).padStart(3, '0')}`;

      if (crmResult.matched && crmResult.crmAccountType === 'Direct Customer' && partner) {
        validationStatus = CustomerValidationStatus.CONFLICT_FLAGGED;
        ownershipType = OwnershipType.DIRECT;
        newConflict = {
          id: `CONF-2026-${String(state.conflicts.length + 1).padStart(3, '0')}`,
          customerId: newId,
          customerName: payload.companyName.trim(),
          normalizedDomain: normDomain,
          conflictType: 'Direct vs Partner',
          status: ConflictStatus.OPEN,
          primaryClaimant: `Netlabs Direct Sales (${crmResult.crmAccountOwner || 'Enterprise Desk'})`,
          primaryClaimantType: 'Direct',
          secondaryClaimant: partner.companyName,
          secondaryClaimantPartnerId: partner.id,
          crmEvidence: `${crmResult.matchReason} Existing Direct Customer in Zoho CRM.`,
          detectedAt: today,
          assignedReviewer: 'Vikram Mehta',
        };
      } else if (
        crmResult.matched &&
        crmResult.crmAccountType === 'Partner Customer' &&
        partner &&
        crmResult.crmMappedPartnerId &&
        crmResult.crmMappedPartnerId !== partner.id
      ) {
        validationStatus = CustomerValidationStatus.CONFLICT_FLAGGED;
        ownershipType = OwnershipType.UNASSIGNED;
        newConflict = {
          id: `CONF-2026-${String(state.conflicts.length + 1).padStart(3, '0')}`,
          customerId: newId,
          customerName: payload.companyName.trim(),
          normalizedDomain: normDomain,
          conflictType: 'Partner vs Partner',
          status: ConflictStatus.OPEN,
          primaryClaimant: crmResult.crmMappedPartnerName || 'Existing Partner',
          primaryClaimantType: 'Partner',
          primaryClaimantPartnerId: crmResult.crmMappedPartnerId,
          secondaryClaimant: partner.companyName,
          secondaryClaimantPartnerId: partner.id,
          crmEvidence: `${crmResult.matchReason} Already mapped to ${crmResult.crmMappedPartnerName}.`,
          detectedAt: today,
          assignedReviewer: 'Vikram Mehta',
        };
      } else if (existingLocalSameDomain && existingLocalSameDomain.submittedByPartnerId !== partner?.id) {
        validationStatus = CustomerValidationStatus.CONFLICT_FLAGGED;
        ownershipType = OwnershipType.UNASSIGNED;
        newConflict = {
          id: `CONF-2026-${String(state.conflicts.length + 1).padStart(3, '0')}`,
          customerId: newId,
          customerName: payload.companyName.trim(),
          normalizedDomain: normDomain,
          conflictType: 'Duplicate Registration',
          status: ConflictStatus.OPEN,
          primaryClaimant: existingLocalSameDomain.submittedByPartnerName || 'Netlabs Direct',
          primaryClaimantType: existingLocalSameDomain.submittedByPartnerId ? 'Partner' : 'Direct',
          primaryClaimantPartnerId: existingLocalSameDomain.submittedByPartnerId,
          secondaryClaimant: partner?.companyName || 'Direct Entry',
          secondaryClaimantPartnerId: partner?.id,
          crmEvidence: `Normalized domain ${normDomain} already exists in Partner360 under ${existingLocalSameDomain.id}.`,
          detectedAt: today,
          assignedReviewer: 'Vikram Mehta',
        };
      } else if (!partner) {
        ownershipType = OwnershipType.DIRECT;
        internalAccountOwner = internalAccountOwner || currentUser.name;
      }

      const newCustomer: CustomerRegistration = {
        id: newId,
        companyName: payload.companyName.trim(),
        normalizedDomain: normDomain,
        businessId: payload.businessId.trim(),
        industry: payload.industry,
        region: payload.region,
        contactName: payload.contactName.trim(),
        contactEmail: payload.contactEmail.trim(),
        submittedByPartnerId: partner?.id,
        submittedByPartnerName: partner?.companyName,
        ownershipType,
        internalAccountOwner,
        validationStatus,
        crmValidation: crmResult,
        registeredAt: today,
        notes: payload.notes,
      };

      setState((prev) =>
        resyncNotifs({
          ...prev,
          customers: [newCustomer, ...prev.customers],
          conflicts: newConflict ? [newConflict, ...prev.conflicts] : prev.conflicts,
          auditLogs: appendAudit(
            prev,
            'Customer Registration',
            newConflict ? 'Registered with Conflict' : 'Customer Registered',
            newId,
            `Registered customer ${newCustomer.companyName} (${normDomain})${
              newConflict ? ` — flagged conflict ${newConflict.id}` : ''
            }.`
          ),
        })
      );

      showToast(
        newConflict
          ? `Customer registered & ownership conflict ${newConflict.id} flagged via simulated Zoho CRM`
          : `Customer ${newCustomer.companyName} registered (${newId})`
      );
      return newCustomer;
    },
    [state.partners, state.zohoCrmRecords, state.customers, state.conflicts.length, currentUser.name, appendAudit, showToast]
  );

  const runCustomerCrmValidation = useCallback(
    (customerId: string): CustomerRegistration | undefined => {
      const target = state.customers.find((c) => c.id === customerId);
      if (!target) return undefined;

      const crmResult = zohoCrmService.validateCustomer(state.zohoCrmRecords, {
        companyName: target.companyName,
        domain: target.normalizedDomain,
        businessId: target.businessId,
      });

      const updated: CustomerRegistration = {
        ...target,
        crmValidation: crmResult,
        internalAccountOwner: target.internalAccountOwner || crmResult.crmAccountOwner,
      };

      setState((prev) =>
        resyncNotifs({
          ...prev,
          customers: prev.customers.map((c) => (c.id === customerId ? updated : c)),
          auditLogs: appendAudit(
            prev,
            'CRM Validation',
            'Simulated Zoho CRM Check',
            customerId,
            `Executed simulated Zoho CRM lookup for ${target.companyName}: ${crmResult.matchConfidence} match.`
          ),
        })
      );
      showToast(`Simulated Zoho CRM lookup complete (${crmResult.matchConfidence} match)`);
      return updated;
    },
    [state.customers, state.zohoCrmRecords, appendAudit, showToast]
  );

  const updateCustomerOwnership = useCallback(
    (
      customerId: string,
      ownershipType: OwnershipType,
      internalOwner: string,
      validationStatus: CustomerValidationStatus
    ) => {
      const today = new Date().toISOString().slice(0, 10);
      setState((prev) =>
        resyncNotifs({
          ...prev,
          customers: prev.customers.map((c) =>
            c.id === customerId
              ? {
                  ...c,
                  ownershipType,
                  internalAccountOwner: internalOwner.trim() || undefined,
                  validationStatus,
                  validatedAt: validationStatus === CustomerValidationStatus.VALIDATED ? today : c.validatedAt,
                }
              : c
          ),
          auditLogs: appendAudit(
            prev,
            'Account Ownership',
            'Ownership Mapped',
            customerId,
            `Mapped ${customerId} as ${ownershipType} (Owner: ${internalOwner || 'Unassigned'}, Status: ${validationStatus}).`
          ),
        })
      );
      showToast(`Account ownership saved for ${customerId}`);
    },
    [appendAudit, showToast]
  );

  const requestOpportunityLock = useCallback(
    (payload: RequestLockPayload): OpportunityLock => {
      const today = new Date().toISOString().slice(0, 10);
      const customer = state.customers.find((c) => c.id === payload.customerId);
      const partner = state.partners.find((p) => p.id === payload.partnerId);
      const newId = `LOCK-2026-${String(state.opportunityLocks.length + 1).padStart(3, '0')}`;

      const newLock: OpportunityLock = {
        id: newId,
        customerId: payload.customerId,
        customerName: customer?.companyName || payload.customerId,
        partnerId: payload.partnerId,
        partnerName: partner?.companyName || payload.partnerId,
        opportunityTitle: payload.opportunityTitle.trim(),
        solutionTrack: payload.solutionTrack,
        estimatedValueUsd: payload.estimatedValueUsd,
        status: OpportunityLockStatus.PENDING,
        requestedAt: today,
        expiresAt: offsetDateIso(90),
        lastActivityAt: today,
        notes: payload.notes,
      };

      setState((prev) =>
        resyncNotifs({
          ...prev,
          opportunityLocks: [newLock, ...prev.opportunityLocks],
          auditLogs: appendAudit(
            prev,
            'Opportunity Locks',
            'Lock Requested',
            newId,
            `Requested 90-day opportunity lock for ${newLock.customerName} — "${newLock.opportunityTitle}".`
          ),
        })
      );

      showToast(`Opportunity lock ${newId} submitted for approval`);
      return newLock;
    },
    [state.customers, state.partners, state.opportunityLocks.length, appendAudit, showToast]
  );

  const approveOpportunityLock = useCallback(
    (lockId: string) => {
      const today = new Date().toISOString().slice(0, 10);
      setState((prev) =>
        resyncNotifs({
          ...prev,
          opportunityLocks: prev.opportunityLocks.map((l) =>
            l.id === lockId
              ? {
                  ...l,
                  status: OpportunityLockStatus.ACTIVE,
                  approvedAt: today,
                  approvedBy: currentUser.name,
                  expiresAt: offsetDateIso(90),
                  lastActivityAt: today,
                }
              : l
          ),
          auditLogs: appendAudit(
            prev,
            'Opportunity Locks',
            'Lock Approved',
            lockId,
            `Approved 90-day opportunity lock-in ${lockId}.`
          ),
        })
      );
      showToast(`Opportunity lock ${lockId} approved`);
    },
    [currentUser.name, appendAudit, showToast]
  );

  const extendOpportunityLock = useCallback(
    (lockId: string, extraDays: number) => {
      const today = new Date().toISOString().slice(0, 10);
      setState((prev) =>
        resyncNotifs({
          ...prev,
          opportunityLocks: prev.opportunityLocks.map((l) => {
            if (l.id !== lockId) return l;
            const currentDaysLeft = Math.max(0, daysFromToday(l.expiresAt));
            return {
              ...l,
              status: OpportunityLockStatus.ACTIVE,
              expiresAt: offsetDateIso(currentDaysLeft + extraDays),
              lastActivityAt: today,
            };
          }),
          auditLogs: appendAudit(
            prev,
            'Opportunity Locks',
            'Lock Extended',
            lockId,
            `Extended opportunity lock ${lockId} by ${extraDays} days.`
          ),
        })
      );
      showToast(`Opportunity lock ${lockId} extended by ${extraDays} days`);
    },
    [appendAudit, showToast]
  );

  const releaseOpportunityLock = useCallback(
    (lockId: string) => {
      setState((prev) =>
        resyncNotifs({
          ...prev,
          opportunityLocks: prev.opportunityLocks.map((l) =>
            l.id === lockId ? { ...l, status: OpportunityLockStatus.RELEASED } : l
          ),
          auditLogs: appendAudit(
            prev,
            'Opportunity Locks',
            'Lock Released',
            lockId,
            `Released opportunity lock protection for ${lockId}.`
          ),
        })
      );
      showToast(`Opportunity lock ${lockId} released`);
    },
    [appendAudit, showToast]
  );

  const markConflictUnderReview = useCallback(
    (conflictId: string) => {
      setState((prev) =>
        resyncNotifs({
          ...prev,
          conflicts: prev.conflicts.map((c) =>
            c.id === conflictId ? { ...c, status: ConflictStatus.UNDER_REVIEW } : c
          ),
          auditLogs: appendAudit(
            prev,
            'Conflict Resolution',
            'Marked Under Review',
            conflictId,
            `Moved conflict ${conflictId} to Under Review.`
          ),
        })
      );
      showToast(`Conflict ${conflictId} marked Under Review`);
    },
    [appendAudit, showToast]
  );

  const resolveConflict = useCallback(
    (
      conflictId: string,
      winnerType: 'Direct' | 'PrimaryPartner' | 'SecondaryPartner',
      resolutionNotes: string
    ) => {
      const today = new Date().toISOString().slice(0, 10);
      setState((prev) => {
        const target = prev.conflicts.find((c) => c.id === conflictId);
        if (!target) return prev;

        let outcome = '';
        let nextOwnership = OwnershipType.DIRECT;
        let winningPartnerId: string | undefined;
        let winningPartnerName: string | undefined;

        if (winnerType === 'Direct') {
          outcome = `Retained as Direct Netlabs Account (${target.primaryClaimant})`;
          nextOwnership = OwnershipType.DIRECT;
        } else if (winnerType === 'PrimaryPartner') {
          outcome = `Awarded to ${target.primaryClaimant}`;
          nextOwnership = OwnershipType.PARTNER;
          winningPartnerId = target.primaryClaimantPartnerId;
          winningPartnerName = target.primaryClaimant;
        } else {
          outcome = `Awarded to ${target.secondaryClaimant}`;
          nextOwnership = OwnershipType.PARTNER;
          winningPartnerId = target.secondaryClaimantPartnerId;
          winningPartnerName = target.secondaryClaimant;
        }

        const conflicts = prev.conflicts.map((c) =>
          c.id === conflictId
            ? {
                ...c,
                status: ConflictStatus.RESOLVED,
                resolvedAt: today,
                resolutionOutcome: outcome,
                resolutionNotes: resolutionNotes.trim(),
              }
            : c
        );

        const customers = prev.customers.map((cust) =>
          cust.id === target.customerId
            ? {
                ...cust,
                ownershipType: nextOwnership,
                submittedByPartnerId:
                  nextOwnership === OwnershipType.PARTNER ? winningPartnerId ?? cust.submittedByPartnerId : undefined,
                submittedByPartnerName:
                  nextOwnership === OwnershipType.PARTNER ? winningPartnerName ?? cust.submittedByPartnerName : undefined,
                validationStatus: CustomerValidationStatus.VALIDATED,
                validatedAt: today,
              }
            : cust
        );

        return resyncNotifs({
          ...prev,
          conflicts,
          customers,
          auditLogs: appendAudit(
            prev,
            'Conflict Resolution',
            'Conflict Resolved',
            conflictId,
            `Resolved ${conflictId} (${target.customerName}): ${outcome}.`
          ),
        });
      });
      showToast(`Conflict ${conflictId} resolved and account ownership updated`);
    },
    [appendAudit, showToast]
  );

  const markNotificationRead = useCallback((notificationId: string) => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) =>
        n.id === notificationId ? { ...n, read: true } : n
      ),
    }));
  }, []);

  const markAllNotificationsRead = useCallback(() => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => ({ ...n, read: true })),
    }));
    showToast('All visible notifications marked as read');
  }, [showToast]);

  const runBrowserExpiryCheck = useCallback(() => {
    setState((prev) => {
      const agreements = prev.agreements.map((a) => {
        if (a.status === AgreementStatus.DRAFT || a.status === AgreementStatus.RENEWAL_IN_PROGRESS) return a;
        const d = daysFromToday(a.expiryDate);
        if (d < 0) return { ...a, status: AgreementStatus.EXPIRED };
        if (d <= 45) return { ...a, status: AgreementStatus.EXPIRING_SOON };
        return { ...a, status: AgreementStatus.ACTIVE };
      });
      const opportunityLocks = prev.opportunityLocks.map((l) => {
        if (l.status === OpportunityLockStatus.PENDING || l.status === OpportunityLockStatus.RELEASED) return l;
        const d = daysFromToday(l.expiresAt);
        if (d < 0) return { ...l, status: OpportunityLockStatus.EXPIRED };
        if (d <= 14) return { ...l, status: OpportunityLockStatus.EXPIRING };
        return { ...l, status: OpportunityLockStatus.ACTIVE };
      });
      return resyncNotifs({
        ...prev,
        agreements,
        opportunityLocks,
        lastExpiryCheckAt: new Date().toISOString(),
      });
    });
    showToast('Browser-based expiry & notification check completed');
  }, [showToast]);

  const updateRolePermission = useCallback(
    (role: UserRole, key: keyof RolePermissionSet, value: boolean) => {
      // Guardrail: prevent automatically granting business approval authority to System Admin
      const businessApprovalKeys: (keyof RolePermissionSet)[] = [
        'activatePartner',
        'approveOpportunityLock',
        'resolveConflicts',
      ];
      if (role === UserRole.SYSTEM_ADMIN && businessApprovalKeys.includes(key) && value) {
        showToast('Policy guardrail: System Administrators cannot hold business approval authority.');
        return;
      }

      setState((prev) => ({
        ...prev,
        rolePermissions: {
          ...prev.rolePermissions,
          [role]: {
            ...prev.rolePermissions[role],
            [key]: value,
          },
        },
        auditLogs: appendAudit(
          prev,
          'System Settings',
          'Permission Updated',
          role,
          `Set ${key} = ${value ? 'Allowed' : 'Restricted'} for role ${role}.`
        ),
      }));
      showToast('Permission matrix updated');
    },
    [appendAudit, showToast]
  );

  const toggleUserActive = useCallback(
    (userId: string) => {
      setState((prev) => ({
        ...prev,
        users: prev.users.map((u) => (u.id === userId ? { ...u, active: !u.active } : u)),
        auditLogs: appendAudit(
          prev,
          'User Management',
          'User Status Toggled',
          userId,
          `Toggled demo account active status for ${userId}.`
        ),
      }));
      showToast('Demo user status updated');
    },
    [appendAudit, showToast]
  );

  const resetDemoData = useCallback(() => {
    localStorage.removeItem(STORAGE_KEY);
    const fresh = loadInitialState();
    setState(fresh);
    setActiveRoute('dashboard');
    setRouteFilter({});
    window.location.hash = '#/dashboard';
    showToast('Demo database reset to initial Phase 1 records');
  }, [showToast]);

  const value: AppContextValue = {
    currentUser,
    isAuthenticated: state.isAuthenticated,
    permissions,
    allUsers: state.users,
    rolePermissions: state.rolePermissions,
    activeRoute,
    routeFilter,
    routeTab,
    blockedRouteNotice,
    dismissBlockedNotice: () => setBlockedRouteNotice(null),
    navigate,
    switchUser,
    signOut,
    signInAs,
    partners: scopedPartners,
    allPartners: state.partners,
    agreements: scopedAgreements,
    customers: scopedCustomers,
    opportunityLocks: scopedLocks,
    conflicts: scopedConflicts,
    zohoCrmRecords: state.zohoCrmRecords,
    notifications: scopedNotifications,
    unreadNotificationCount,
    auditLogs: state.auditLogs,
    insights,
    lastExpiryCheckAt: state.lastExpiryCheckAt,
    registerPartner,
    toggleChecklistItem,
    uploadPartnerDocument,
    verifyPartnerDocument,
    updatePartnerStatus,
    initiateAgreementRenewal,
    completeAgreementRenewal,
    registerCustomer,
    runCustomerCrmValidation,
    updateCustomerOwnership,
    requestOpportunityLock,
    approveOpportunityLock,
    extendOpportunityLock,
    releaseOpportunityLock,
    markConflictUnderReview,
    resolveConflict,
    markNotificationRead,
    markAllNotificationsRead,
    runBrowserExpiryCheck,
    updateRolePermission,
    toggleUserActive,
    resetDemoData,
    toastMessage,
    showToast,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
