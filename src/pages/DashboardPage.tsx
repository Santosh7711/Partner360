import React from 'react';
import {
  AlertCircle,
  ArrowRight,
  Bell,
  Building2,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  Database,
  FileSignature,
  FileUp,
  Handshake,
  Lock,
  Plus,
  Scale,
  Settings,
  ShieldCheck,
  UserCheck,
  Users,
} from 'lucide-react';
import { ActionCentrePanel } from '../components/dashboard/ActionCentrePanel';
import { DashboardCharts } from '../components/dashboard/DashboardCharts';
import { IntelligentInsightsPanel } from '../components/dashboard/IntelligentInsightsPanel';
import { Button, PastelKpiCard } from '../components/ui/SharedPrimitives';
import { StatusBadge } from '../components/ui/StatusBadge';
import { FEATURE_FLAGS } from '../config/features';
import { DEFERRED_MODULES } from '../modules/deferred/futureModules';
import { useApp } from '../context/AppContext';
import {
  AgreementStatus,
  ConflictStatus,
  CustomerValidationStatus,
  DocumentStatus,
  OpportunityLockStatus,
  OwnershipType,
  PartnerStatus,
  UserRole,
} from '../types/domain';
import {
  calculateChecklistProgress,
  daysFromToday,
  formatDate,
  getTimeGreeting,
} from '../utils/formatters';

export const DashboardPage: React.FC = () => {
  const {
    currentUser,
    partners,
    agreements,
    customers,
    opportunityLocks,
    conflicts,
    notifications,
    auditLogs,
    allUsers,
    insights,
    navigate,
  } = useApp();

  const greeting = getTimeGreeting();

  // Shared live computed counts (100% reconciled with underlying store)
  const totalPartners = partners.length;
  const activePartners = partners.filter((p) => p.status === PartnerStatus.ACTIVE).length;
  const onboardingPartners = partners.filter(
    (p) => p.status === PartnerStatus.ONBOARDING || p.status === PartnerStatus.PENDING
  ).length;
  const pendingPartnerVerification = partners.filter((p) => p.status === PartnerStatus.PENDING).length;
  const incompleteOnboarding = partners.filter(
    (p) =>
      (p.status === PartnerStatus.ONBOARDING || p.status === PartnerStatus.PENDING) &&
      calculateChecklistProgress(p.checklist) < 100
  ).length;
  const readyForActivation = partners.filter(
    (p) =>
      (p.status === PartnerStatus.ONBOARDING || p.status === PartnerStatus.PENDING) &&
      calculateChecklistProgress(p.checklist) === 100 &&
      p.documents.filter((d) => d.mandatory).every((d) => d.status === DocumentStatus.VERIFIED)
  ).length;

  const expiringAgreements = agreements.filter(
    (a) =>
      a.status === AgreementStatus.EXPIRING_SOON ||
      (a.status === AgreementStatus.ACTIVE && daysFromToday(a.expiryDate) <= 45)
  ).length;

  const registeredCustomers = customers.length;
  const pendingCrmValidation = customers.filter(
    (c) => c.validationStatus === CustomerValidationStatus.PENDING_CRM
  ).length;
  const unassignedCustomers = customers.filter(
    (c) => c.ownershipType === OwnershipType.UNASSIGNED
  ).length;

  const activeLocks = opportunityLocks.filter(
    (l) => l.status === OpportunityLockStatus.ACTIVE || l.status === OpportunityLockStatus.EXPIRING
  ).length;
  const expiringLocks = opportunityLocks.filter(
    (l) => l.status === OpportunityLockStatus.EXPIRING
  ).length;

  const openConflicts = conflicts.filter(
    (c) => c.status === ConflictStatus.OPEN || c.status === ConflictStatus.UNDER_REVIEW
  ).length;

  // =========================================================================
  // 1. PARTNER WORKSPACE (Isolated strictly to logged-in partner)
  // =========================================================================
  if (currentUser.role === UserRole.PARTNER) {
    const myPartner = partners[0];
    const myAgreement = agreements[0];
    const progressPct = myPartner ? calculateChecklistProgress(myPartner.checklist) : 0;
    const isOnboardingPartner =
      myPartner &&
      (myPartner.status === PartnerStatus.ONBOARDING || myPartner.status === PartnerStatus.PENDING);
    const missingDocs = myPartner
      ? myPartner.documents.filter((d) => d.mandatory && d.status !== DocumentStatus.VERIFIED)
      : [];
    const agreementDaysLeft = myAgreement ? daysFromToday(myAgreement.expiryDate) : null;

    return (
      <div className="space-y-6">
        {/* Personalized Partner Welcome */}
        <div className="bg-white rounded-[16px] border border-[#E2E8F0] p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <p className="text-xs font-semibold text-[#7C3AED]">
              Partner Portal · {myPartner?.companyName || currentUser.department}
            </p>
            <h2 className="font-display text-2xl font-bold text-[#1E293B] mt-1">
              {greeting}, {currentUser.firstName}!
            </h2>
            <p className="text-sm text-[#64748B] mt-1">
              {isOnboardingPartner
                ? 'Complete your onboarding checklist and compliance documents to activate your partner account.'
                : 'Manage your partner profile, agreement renewals, customer registrations, and protected opportunities.'}
            </p>
          </div>
          {myPartner && (
            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <div className="px-3.5 py-2 rounded-[10px] bg-[#F8F9FC] border border-[#E2E8F0]">
                <p className="text-[11px] text-[#64748B]">Partner ID</p>
                <p className="font-mono text-sm font-semibold text-[#1E293B]">{myPartner.id}</p>
              </div>
              <StatusBadge status={myPartner.status} size="md" />
            </div>
          )}
        </div>

        {/* Onboarding Priority Banner when Partner is still Onboarding */}
        {isOnboardingPartner && myPartner && (
          <div className="rounded-[16px] bg-[#FFF1E6] border border-[#FED7AA] p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="space-y-2 flex-1">
              <div className="flex items-center gap-2 text-[#C2410C]">
                <ClipboardCheck className="w-5 h-5" />
                <h3 className="font-display text-base font-bold">
                  Priority: Complete Partner Onboarding ({progressPct}%)
                </h3>
              </div>
              <p className="text-sm text-[#9A3412]">
                Your account is currently in onboarding. Complete your profile verification and upload{' '}
                {missingDocs.length} remaining mandatory compliance document
                {missingDocs.length === 1 ? '' : 's'} before unlocking full partner sales capabilities.
              </p>
              <div className="w-full max-w-md bg-white/80 h-2.5 rounded-full overflow-hidden">
                <div
                  className="bg-[#F97316] h-full rounded-full transition-all duration-300"
                  style={{ width: `${progressPct}%` }}
                />
              </div>
            </div>
            <div className="flex flex-wrap gap-2.5 shrink-0">
              <Button variant="orange" onClick={() => navigate({ route: 'partners', tab: 'checklist' })}>
                <ClipboardCheck className="w-4 h-4" />
                Complete My Profile
              </Button>
              <Button variant="secondary" onClick={() => navigate({ route: 'partners', tab: 'documents' })}>
                <FileUp className="w-4 h-4" />
                Upload Documents
              </Button>
            </div>
          </div>
        )}

        {/* Partner Pastel KPIs */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <PastelKpiCard
            title="Onboarding Completion"
            value={`${progressPct}%`}
            context={`${myPartner?.checklist.filter((c) => c.completed).length ?? 0} of ${
              myPartner?.checklist.length ?? 5
            } milestones completed`}
            pastelBg="bg-[#FFF1E6]"
            iconBg="bg-white/80"
            iconColor="text-[#EA580C]"
            icon={ClipboardCheck}
            onClick={() => navigate('partners')}
          />
          <PastelKpiCard
            title="Agreement Validity"
            value={
              myAgreement
                ? agreementDaysLeft !== null && agreementDaysLeft >= 0
                  ? `${agreementDaysLeft}d`
                  : myAgreement.status
                : 'None'
            }
            context={
              myAgreement
                ? `${myAgreement.agreementType} · Ends ${formatDate(myAgreement.expiryDate)}`
                : 'Draft pending execution'
            }
            pastelBg="bg-[#DBEAFE]"
            iconBg="bg-white/80"
            iconColor="text-[#2563EB]"
            icon={FileSignature}
            onClick={() => navigate('agreements')}
          />
          <PastelKpiCard
            title="My Registered Customers"
            value={registeredCustomers}
            context={`${pendingCrmValidation} awaiting Zoho CRM validation`}
            pastelBg="bg-[#CCFBF1]"
            iconBg="bg-white/80"
            iconColor="text-[#0D9488]"
            icon={Building2}
            onClick={() => navigate('customers')}
          />
          <PastelKpiCard
            title="Active Opportunity Locks"
            value={activeLocks}
            context={`${expiringLocks} expiring within 14 days`}
            pastelBg="bg-[#E0E7FF]"
            iconBg="bg-white/80"
            iconColor="text-[#4F46E5]"
            icon={Lock}
            onClick={() => navigate('opportunity-locks')}
          />
        </div>

        {/* Partner Quick Actions */}
        <div className="bg-white rounded-[16px] border border-[#E2E8F0] p-5">
          <h3 className="font-display text-sm font-bold text-[#1E293B] mb-3.5">
            {isOnboardingPartner ? 'Recommended Onboarding Actions' : 'Partner Quick Actions'}
          </h3>
          <div className="flex flex-wrap gap-2.5">
            <Button
              variant={isOnboardingPartner ? 'orange' : 'secondary'}
              onClick={() => navigate({ route: 'partners', tab: 'checklist' })}
            >
              <UserCheck className="w-4 h-4" />
              Complete My Profile
            </Button>
            <Button
              variant={isOnboardingPartner ? 'orange' : 'secondary'}
              onClick={() => navigate({ route: 'partners', tab: 'documents' })}
            >
              <FileUp className="w-4 h-4" />
              Upload Documents
            </Button>
            <Button variant="secondary" onClick={() => navigate('agreements')}>
              <FileSignature className="w-4 h-4 text-[#3B82F6]" />
              View Agreement
            </Button>
            <Button
              variant={isOnboardingPartner ? 'secondary' : 'primary'}
              onClick={() => navigate({ route: 'customers', tab: 'register' })}
            >
              <Plus className="w-4 h-4" />
              Register Customer
            </Button>
            <Button variant="secondary" onClick={() => navigate('customers')}>
              <Building2 className="w-4 h-4 text-[#14B8A6]" />
              View My Customers
            </Button>
            <Button variant="secondary" onClick={() => navigate('opportunity-locks')}>
              <Lock className="w-4 h-4 text-[#4F46E5]" />
              View My Opportunity Locks
            </Button>
          </div>
        </div>

        {/* Partner Intelligence + Recent Notifications */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <IntelligentInsightsPanel insights={insights} maxItems={4} />
          <section className="bg-white rounded-[16px] border border-[#E2E8F0] p-5">
            <div className="flex items-center justify-between pb-3.5 border-b border-[#E2E8F0]">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-[#FEF3C7] text-[#D97706] flex items-center justify-center">
                  <Bell className="w-4 h-4" />
                </div>
                <h3 className="font-display text-[15px] font-bold text-[#1E293B]">
                  Important Notifications
                </h3>
              </div>
              <button
                type="button"
                onClick={() => navigate('notifications')}
                className="text-xs font-semibold text-[#7C3AED] hover:text-[#5B21B6] cursor-pointer"
              >
                View all
              </button>
            </div>
            {notifications.length === 0 ? (
              <p className="py-8 text-center text-sm text-[#64748B]">
                No notifications for your partner account right now.
              </p>
            ) : (
              <ul className="mt-3 divide-y divide-slate-100">
                {notifications.slice(0, 4).map((n) => (
                  <li key={n.id} className="py-3">
                    <button
                      type="button"
                      onClick={() => navigate({ route: n.targetRoute, filter: n.targetFilter })}
                      className="w-full text-left group cursor-pointer"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[11px] font-semibold text-[#D97706]">{n.category}</span>
                        <span className="text-[11px] text-[#64748B]">{formatDate(n.createdAt)}</span>
                      </div>
                      <p className="text-sm font-semibold text-[#1E293B] group-hover:text-[#7C3AED] mt-0.5">
                        {n.title}
                      </p>
                      <p className="text-xs text-[#64748B] mt-0.5 line-clamp-2">{n.message}</p>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      </div>
    );
  }

  // =========================================================================
  // 2. PARTNER MANAGER WORKSPACE
  // =========================================================================
  if (currentUser.role === UserRole.PARTNER_MANAGER) {
    return (
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <h2 className="font-display text-2xl font-bold text-[#1E293B]">
              {greeting}, {currentUser.firstName}!
            </h2>
            <p className="text-sm text-[#64748B] mt-1">
              Partner Operations Workspace — manage onboarding verification, compliance documents, and agreement renewals.
            </p>
          </div>
          <Button variant="orange" onClick={() => navigate({ route: 'partners', tab: 'register' })}>
            <Plus className="w-4 h-4" />
            Register New Partner
          </Button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          <PastelKpiCard
            title="New Registrations"
            value={pendingPartnerVerification}
            context="Awaiting initial onboarding review"
            pastelBg="bg-[#F3E8FF]"
            iconBg="bg-white/80"
            iconColor="text-[#7C3AED]"
            icon={Handshake}
            onClick={() => navigate({ route: 'partners', filter: { status: PartnerStatus.PENDING } })}
          />
          <PastelKpiCard
            title="Incomplete Onboarding"
            value={incompleteOnboarding}
            context="Checklist or documents pending"
            pastelBg="bg-[#FFF1E6]"
            iconBg="bg-white/80"
            iconColor="text-[#EA580C]"
            icon={Clock}
            onClick={() => navigate({ route: 'partners', filter: { status: PartnerStatus.ONBOARDING } })}
          />
          <PastelKpiCard
            title="Ready for Activation"
            value={readyForActivation}
            context="100% checklist & docs verified"
            pastelBg="bg-[#DCFCE7]"
            iconBg="bg-white/80"
            iconColor="text-[#16A34A]"
            icon={CheckCircle2}
            onClick={() => navigate({ route: 'partners', filter: { status: PartnerStatus.ONBOARDING } })}
          />
          <PastelKpiCard
            title="Upcoming Renewals"
            value={expiringAgreements}
            context="Agreements expiring within 45d"
            pastelBg="bg-[#DBEAFE]"
            iconBg="bg-white/80"
            iconColor="text-[#2563EB]"
            icon={FileSignature}
            onClick={() => navigate({ route: 'agreements', filter: { status: AgreementStatus.EXPIRING_SOON } })}
          />
          <PastelKpiCard
            title="Active Partners"
            value={activePartners}
            context={`Out of ${totalPartners} total partners`}
            pastelBg="bg-[#CCFBF1]"
            iconBg="bg-white/80"
            iconColor="text-[#0D9488]"
            icon={Users}
            onClick={() => navigate({ route: 'partners', filter: { status: PartnerStatus.ACTIVE } })}
          />
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
          <div className="xl:col-span-7">
            <IntelligentInsightsPanel insights={insights} maxItems={5} />
          </div>
          <div className="xl:col-span-5">
            <ActionCentrePanel />
          </div>
        </div>

        <DashboardCharts
          partners={partners}
          agreements={agreements}
          customers={customers}
          opportunityLocks={opportunityLocks}
          chartsToShow={['partnerLifecycle', 'partnerTrend', 'agreementTimeline']}
        />
      </div>
    );
  }

  // =========================================================================
  // 3. SALES / ACCOUNT MANAGER WORKSPACE
  // =========================================================================
  if (currentUser.role === UserRole.SALES_MANAGER) {
    return (
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <h2 className="font-display text-2xl font-bold text-[#1E293B]">
              {greeting}, {currentUser.firstName}!
            </h2>
            <p className="text-sm text-[#64748B] mt-1">
              Sales &amp; Account Ownership Workspace — validate CRM registrations, protect opportunities, and resolve conflicts.
            </p>
          </div>
          <Button variant="primary" onClick={() => navigate({ route: 'customers', tab: 'register' })}>
            <Plus className="w-4 h-4" />
            Register Customer
          </Button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
          <PastelKpiCard
            title="Registered Customers"
            value={registeredCustomers}
            context="Centralized customer registry"
            pastelBg="bg-[#CCFBF1]"
            iconBg="bg-white/80"
            iconColor="text-[#0D9488]"
            icon={Building2}
            onClick={() => navigate('customers')}
          />
          <PastelKpiCard
            title="Pending CRM Check"
            value={pendingCrmValidation}
            context="Awaiting Zoho CRM validation"
            pastelBg="bg-[#DBEAFE]"
            iconBg="bg-white/80"
            iconColor="text-[#2563EB]"
            icon={Database}
            onClick={() =>
              navigate({
                route: 'customers',
                filter: { validationStatus: CustomerValidationStatus.PENDING_CRM },
              })
            }
          />
          <PastelKpiCard
            title="Unassigned Accounts"
            value={unassignedCustomers}
            context="Need internal owner mapping"
            pastelBg="bg-[#FFF1E6]"
            iconBg="bg-white/80"
            iconColor="text-[#EA580C]"
            icon={UserCheck}
            onClick={() =>
              navigate({ route: 'customers', filter: { ownershipType: OwnershipType.UNASSIGNED } })
            }
          />
          <PastelKpiCard
            title="Ownership Conflicts"
            value={openConflicts}
            context="Open or under review"
            pastelBg="bg-[#FCE7F3]"
            iconBg="bg-white/80"
            iconColor="text-[#DB2777]"
            icon={Scale}
            onClick={() => navigate({ route: 'conflicts', filter: { status: ConflictStatus.OPEN } })}
          />
          <PastelKpiCard
            title="Active Locks"
            value={activeLocks}
            context="Protected partner opportunities"
            pastelBg="bg-[#E0E7FF]"
            iconBg="bg-white/80"
            iconColor="text-[#4F46E5]"
            icon={Lock}
            onClick={() =>
              navigate({ route: 'opportunity-locks', filter: { status: OpportunityLockStatus.ACTIVE } })
            }
          />
          <PastelKpiCard
            title="Expiring Locks"
            value={expiringLocks}
            context="Expiring within 14 days"
            pastelBg="bg-[#FEF3C7]"
            iconBg="bg-white/80"
            iconColor="text-[#D97706]"
            icon={AlertCircle}
            onClick={() =>
              navigate({
                route: 'opportunity-locks',
                filter: { status: OpportunityLockStatus.EXPIRING },
              })
            }
          />
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
          <div className="xl:col-span-7">
            <IntelligentInsightsPanel insights={insights} maxItems={5} />
          </div>
          <div className="xl:col-span-5">
            <ActionCentrePanel />
          </div>
        </div>

        <DashboardCharts
          partners={partners}
          agreements={agreements}
          customers={customers}
          opportunityLocks={opportunityLocks}
          chartsToShow={['customerOwnership', 'customerTrend', 'lockStatus']}
        />
      </div>
    );
  }

  // =========================================================================
  // 4. SYSTEM ADMINISTRATOR WORKSPACE
  // =========================================================================
  if (currentUser.role === UserRole.SYSTEM_ADMIN) {
    const enabledCount = Object.values(FEATURE_FLAGS).filter(Boolean).length;
    return (
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <h2 className="font-display text-2xl font-bold text-[#1E293B]">
              {greeting}, {currentUser.firstName}!
            </h2>
            <p className="text-sm text-[#64748B] mt-1">
              System Administration Workspace — configure users, RBAC permissions, simulated integrations, and audit history.
            </p>
          </div>
          <Button variant="primary" onClick={() => navigate('settings')}>
            <Settings className="w-4 h-4" />
            Open System Settings
          </Button>
        </div>

        <div className="rounded-[14px] bg-[#DBEAFE]/60 border border-[#BFDBFE] px-4 py-3 flex items-center gap-2.5 text-xs text-[#1E40AF]">
          <ShieldCheck className="w-4 h-4 shrink-0" />
          <span>
            Governance Policy: System Administrators manage platform configuration and audit records, and do not hold business approval authority for partner activations, opportunity locks, or conflict adjudication.
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <PastelKpiCard
            title="Demo Users Configured"
            value={allUsers.length}
            context={`${allUsers.filter((u) => u.active).length} active demo personas`}
            pastelBg="bg-[#F3E8FF]"
            iconBg="bg-white/80"
            iconColor="text-[#7C3AED]"
            icon={Users}
            onClick={() => navigate({ route: 'settings', tab: 'users' })}
          />
          <PastelKpiCard
            title="Enabled Phase 1 Modules"
            value={enabledCount}
            context={`${DEFERRED_MODULES.length} future modules safely disabled`}
            pastelBg="bg-[#DCFCE7]"
            iconBg="bg-white/80"
            iconColor="text-[#16A34A]"
            icon={ShieldCheck}
            onClick={() => navigate({ route: 'settings', tab: 'scope' })}
          />
          <PastelKpiCard
            title="CRM Integration Mode"
            value="Simulated"
            context="Zoho CRM - Simulated Integration"
            pastelBg="bg-[#CCFBF1]"
            iconBg="bg-white/80"
            iconColor="text-[#0D9488]"
            icon={Database}
            onClick={() => navigate({ route: 'settings', tab: 'integrations' })}
          />
          <PastelKpiCard
            title="Audit Events Logged"
            value={auditLogs.length}
            context="Persisted in browser LocalStorage"
            pastelBg="bg-[#FEF3C7]"
            iconBg="bg-white/80"
            iconColor="text-[#D97706]"
            icon={ClipboardCheck}
            onClick={() => navigate({ route: 'settings', tab: 'audit' })}
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <section className="bg-white rounded-[16px] border border-[#E2E8F0] p-5">
            <div className="flex items-center justify-between pb-3.5 border-b border-[#E2E8F0]">
              <h3 className="font-display text-[15px] font-bold text-[#1E293B]">Recent Audit History</h3>
              <button
                type="button"
                onClick={() => navigate({ route: 'settings', tab: 'audit' })}
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#7C3AED] cursor-pointer"
              >
                View all <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
            <ul className="mt-3 divide-y divide-slate-100">
              {auditLogs.slice(0, 5).map((log) => (
                <li key={log.id} className="py-2.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-[#1E293B]">
                      {log.action} · <span className="font-mono text-[#7C3AED]">{log.entityId}</span>
                    </span>
                    <span className="text-[#64748B]">{formatDate(log.timestamp)}</span>
                  </div>
                  <p className="text-xs text-[#64748B] mt-0.5">{log.summary}</p>
                </li>
              ))}
            </ul>
          </section>

          <IntelligentInsightsPanel insights={insights} maxItems={4} />
        </div>
      </div>
    );
  }

  // =========================================================================
  // 5. MANAGEMENT DASHBOARD ("Partner Ecosystem Overview")
  // =========================================================================
  return (
    <div className="space-y-6">
      {/* Personalized Executive Greeting */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <p className="text-xs font-semibold text-[#7C3AED]">Partner Ecosystem Overview</p>
          <h2 className="font-display text-2xl sm:text-[26px] font-bold text-[#1E293B] mt-0.5">
            {greeting}, {currentUser.firstName}!
          </h2>
          <p className="text-sm text-[#64748B] mt-1">
            Here&apos;s what&apos;s happening across your partner onboarding, customer ownership, and deal protection workflows.
          </p>
        </div>
        <div className="text-xs text-[#64748B] bg-white border border-[#E2E8F0] rounded-[10px] px-3.5 py-2 self-start sm:self-auto">
          Phase 1 Scope · Live reconciled metrics
        </div>
      </div>

      {/* 7 Colorful Pastel KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <PastelKpiCard
          title="Total Partners"
          value={totalPartners}
          context="Registered across APAC, EMEA, NA & ME"
          pastelBg="bg-[#F3E8FF]"
          iconBg="bg-white/85"
          iconColor="text-[#7C3AED]"
          icon={Handshake}
          onClick={() => navigate('partners')}
        />
        <PastelKpiCard
          title="Active Partners"
          value={activePartners}
          trend={`${Math.round((activePartners / Math.max(1, totalPartners)) * 100)}% active`}
          context="Fully verified & enabled partners"
          pastelBg="bg-[#DCFCE7]"
          iconBg="bg-white/85"
          iconColor="text-[#16A34A]"
          icon={CheckCircle2}
          onClick={() => navigate({ route: 'partners', filter: { status: PartnerStatus.ACTIVE } })}
        />
        <PastelKpiCard
          title="Partners Under Onboarding"
          value={onboardingPartners}
          context={`${readyForActivation} ready for final activation`}
          pastelBg="bg-[#FFF1E6]"
          iconBg="bg-white/85"
          iconColor="text-[#EA580C]"
          icon={ClipboardCheck}
          onClick={() => navigate({ route: 'partners', filter: { status: PartnerStatus.ONBOARDING } })}
        />
        <PastelKpiCard
          title="Agreements Expiring Soon"
          value={expiringAgreements}
          context="Expiring within next 45 days"
          pastelBg="bg-[#DBEAFE]"
          iconBg="bg-white/85"
          iconColor="text-[#2563EB]"
          icon={FileSignature}
          onClick={() => navigate({ route: 'agreements', filter: { status: AgreementStatus.EXPIRING_SOON } })}
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <PastelKpiCard
          title="Registered Customers"
          value={registeredCustomers}
          context={`${pendingCrmValidation} pending Zoho CRM check · ${unassignedCustomers} unassigned`}
          pastelBg="bg-[#CCFBF1]"
          iconBg="bg-white/85"
          iconColor="text-[#0D9488]"
          icon={Building2}
          onClick={() => navigate('customers')}
        />
        <PastelKpiCard
          title="Active Opportunity Locks"
          value={activeLocks}
          context={`${expiringLocks} expiring within 14 days`}
          pastelBg="bg-[#E0E7FF]"
          iconBg="bg-white/85"
          iconColor="text-[#4F46E5]"
          icon={Lock}
          onClick={() =>
            navigate({ route: 'opportunity-locks', filter: { status: OpportunityLockStatus.ACTIVE } })
          }
        />
        <PastelKpiCard
          title="Open Ownership Conflicts"
          value={openConflicts}
          context="Direct vs partner & duplicate claims"
          pastelBg="bg-[#FCE7F3]"
          iconBg="bg-white/85"
          iconColor="text-[#DB2777]"
          icon={Scale}
          onClick={() => navigate({ route: 'conflicts', filter: { status: ConflictStatus.OPEN } })}
        />
      </div>

      {/* Partner360 Intelligence + Compact Action Centre */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        <div className="xl:col-span-7">
          <IntelligentInsightsPanel insights={insights} maxItems={5} />
        </div>
        <div className="xl:col-span-5">
          <ActionCentrePanel />
        </div>
      </div>

      {/* 6 Coordinated Recharts Visualizations */}
      <section aria-label="Ecosystem Analytics" className="space-y-4">
        <div>
          <h3 className="font-display text-base font-bold text-[#1E293B]">
            Ecosystem Analytics &amp; Trends
          </h3>
          <p className="text-xs text-[#64748B]">
            Reconciled from centralized partner, agreement, customer, and opportunity lock records
          </p>
        </div>
        <DashboardCharts
          partners={partners}
          agreements={agreements}
          customers={customers}
          opportunityLocks={opportunityLocks}
          chartsToShow={[
            'partnerLifecycle',
            'partnerTrend',
            'customerOwnership',
            'customerTrend',
            'agreementTimeline',
            'lockStatus',
          ]}
        />
      </section>
    </div>
  );
};
