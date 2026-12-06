import React from 'react';
import {
  ArrowRight,
  Building2,
  ClipboardCheck,
  FileCheck2,
  FileSignature,
  Lock,
  Plus,
  Scale,
  UserPlus,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import {
  AgreementStatus,
  ConflictStatus,
  CustomerValidationStatus,
  DocumentStatus,
  EnabledRouteKey,
  OpportunityLockStatus,
  PartnerStatus,
} from '../../types/domain';
import { Button } from '../ui/SharedPrimitives';

interface ActionRow {
  id: string;
  label: string;
  count: number;
  icon: React.ComponentType<{ className?: string }>;
  iconBg: string;
  iconColor: string;
  route: EnabledRouteKey;
  filter?: Record<string, string>;
  visible: boolean;
}

export const ActionCentrePanel: React.FC = () => {
  const {
    permissions,
    partners,
    agreements,
    customers,
    opportunityLocks,
    conflicts,
    navigate,
  } = useApp();

  const partnersAwaitingVerification = partners.filter(
    (p) => p.status === PartnerStatus.PENDING || p.status === PartnerStatus.ONBOARDING
  ).length;

  const docsRequiringReview = partners.reduce(
    (sum, p) => sum + p.documents.filter((d) => d.status === DocumentStatus.UPLOADED).length,
    0
  );

  const agreementsRequiringRenewal = agreements.filter(
    (a) =>
      a.status === AgreementStatus.EXPIRING_SOON ||
      a.status === AgreementStatus.EXPIRED ||
      a.status === AgreementStatus.RENEWAL_IN_PROGRESS
  ).length;

  const customersAwaitingValidation = customers.filter(
    (c) => c.validationStatus === CustomerValidationStatus.PENDING_CRM
  ).length;

  const openConflicts = conflicts.filter(
    (c) => c.status === ConflictStatus.OPEN || c.status === ConflictStatus.UNDER_REVIEW
  ).length;

  const locksRequiringReview = opportunityLocks.filter(
    (l) => l.status === OpportunityLockStatus.PENDING || l.status === OpportunityLockStatus.EXPIRING
  ).length;

  const allRows: ActionRow[] = [
    {
      id: 'act-partners',
      label: 'Partners awaiting verification',
      count: partnersAwaitingVerification,
      icon: ClipboardCheck,
      iconBg: 'bg-[#FFF1E6]',
      iconColor: 'text-[#EA580C]',
      route: 'partners',
      filter: { status: PartnerStatus.ONBOARDING },
      visible: permissions.viewPartners,
    },
    {
      id: 'act-docs',
      label: 'Documents requiring review',
      count: docsRequiringReview,
      icon: FileCheck2,
      iconBg: 'bg-[#F3E8FF]',
      iconColor: 'text-[#7C3AED]',
      route: 'partners',
      filter: { status: PartnerStatus.PENDING },
      visible: permissions.viewPartners,
    },
    {
      id: 'act-agreements',
      label: 'Agreements requiring renewal',
      count: agreementsRequiringRenewal,
      icon: FileSignature,
      iconBg: 'bg-[#DBEAFE]',
      iconColor: 'text-[#2563EB]',
      route: 'agreements',
      filter: { status: AgreementStatus.EXPIRING_SOON },
      visible: permissions.viewAgreements,
    },
    {
      id: 'act-customers',
      label: 'Customers awaiting validation',
      count: customersAwaitingValidation,
      icon: Building2,
      iconBg: 'bg-[#CCFBF1]',
      iconColor: 'text-[#0D9488]',
      route: 'customers',
      filter: { validationStatus: CustomerValidationStatus.PENDING_CRM },
      visible: permissions.viewCustomers,
    },
    {
      id: 'act-conflicts',
      label: 'Ownership conflicts awaiting resolution',
      count: openConflicts,
      icon: Scale,
      iconBg: 'bg-[#FCE7F3]',
      iconColor: 'text-[#DB2777]',
      route: 'conflicts',
      filter: { status: ConflictStatus.OPEN },
      visible: permissions.viewConflicts,
    },
    {
      id: 'act-locks',
      label: 'Opportunity locks requiring review',
      count: locksRequiringReview,
      icon: Lock,
      iconBg: 'bg-[#E0E7FF]',
      iconColor: 'text-[#4F46E5]',
      route: 'opportunity-locks',
      filter: { status: OpportunityLockStatus.PENDING },
      visible: permissions.viewOpportunityLocks,
    },
  ];
  const rows = allRows.filter((r) => r.visible);

  return (
    <section
      aria-label="Action Centre"
      className="surface-card p-5 sm:p-6 flex flex-col justify-between"
    >
      <div>
        <div className="pb-4 border-b border-[#E2E8F0] flex items-center justify-between gap-2">
          <div>
            <h2 className="font-display text-[16px] font-bold text-[#1E293B]">Action Centre</h2>
            <p className="text-xs text-[#64748B] mt-0.5">
              Items requiring operational attention across Phase 1 workflows
            </p>
          </div>
        </div>

        <ul className="mt-3 divide-y divide-slate-100">
          {rows.map((row) => {
            const Icon = row.icon;
            return (
              <li key={row.id}>
                <button
                  type="button"
                  onClick={() => navigate({ route: row.route, filter: row.filter })}
                  className="group w-full py-2.5 px-2.5 -mx-2.5 rounded-[11px] hover:bg-[#F8F9FC] transition-colors flex items-center justify-between gap-3 cursor-pointer text-left"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className={`w-8.5 h-8.5 rounded-[10px] flex items-center justify-center shrink-0 ${row.iconBg} ${row.iconColor}`}
                    >
                      <Icon className="w-4 h-4" aria-hidden="true" />
                    </div>
                    <span className="text-[13.5px] font-medium text-[#1E293B] group-hover:text-[#7C3AED] transition-colors truncate">
                      {row.label}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span
                      className={`tabular-nums text-xs font-bold px-2.5 py-0.5 rounded-[8px] ${
                        row.count > 0
                          ? 'bg-slate-100 text-[#1E293B]'
                          : 'bg-slate-50 text-slate-400'
                      }`}
                    >
                      {row.count}
                    </span>
                    <ArrowRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-[#7C3AED] group-hover:translate-x-0.5 transition-all" aria-hidden="true" />
                  </div>
                </button>
              </li>
            );
          })}
        </ul>
      </div>

      {/* Permission-scoped Quick Actions */}
      <div className="mt-5 pt-4 border-t border-[#E2E8F0]">
        <p className="text-[11.5px] font-semibold text-[#64748B] mb-2.5">Quick Actions</p>
        <div className="flex flex-wrap gap-2">
          {permissions.registerPartner && (
            <Button
              variant="orange"
              size="sm"
              onClick={() => navigate({ route: 'partners', tab: 'register' })}
            >
              <UserPlus className="w-3.5 h-3.5" />
              Register Partner
            </Button>
          )}
          {permissions.registerCustomer && (
            <Button
              variant="primary"
              size="sm"
              onClick={() => navigate({ route: 'customers', tab: 'register' })}
            >
              <Plus className="w-3.5 h-3.5" />
              Register Customer
            </Button>
          )}
          {permissions.viewPartners && (
            <Button
              variant="secondary"
              size="sm"
              onClick={() => navigate({ route: 'partners', tab: 'onboarding' })}
            >
              <ClipboardCheck className="w-3.5 h-3.5 text-[#F97316]" />
              Review Onboarding
            </Button>
          )}
          {permissions.viewConflicts && (
            <Button
              variant="secondary"
              size="sm"
              onClick={() => navigate({ route: 'conflicts', filter: { status: ConflictStatus.OPEN } })}
            >
              <Scale className="w-3.5 h-3.5 text-[#EC4899]" />
              Review Conflicts
            </Button>
          )}
        </div>
      </div>
    </section>
  );
};
