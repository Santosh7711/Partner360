import React from 'react';
import {
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
  Clock,
  FileEdit,
  MinusCircle,
  PauseCircle,
  ShieldAlert,
  ShieldCheck,
  UserCheck,
  Users,
  XCircle,
} from 'lucide-react';
import {
  AgreementStatus,
  ConflictStatus,
  CustomerValidationStatus,
  DocumentStatus,
  InsightPriority,
  OpportunityLockStatus,
  OwnershipType,
  PartnerStatus,
} from '../../types/domain';

type StatusValue =
  | PartnerStatus
  | DocumentStatus
  | AgreementStatus
  | OwnershipType
  | CustomerValidationStatus
  | OpportunityLockStatus
  | ConflictStatus
  | InsightPriority
  | string;

interface BadgeConfig {
  bg: string;
  text: string;
  border: string;
  icon: React.ComponentType<{ className?: string }>;
}

function getBadgeConfig(status: StatusValue): BadgeConfig {
  switch (status) {
    // Success / Active / Verified / Validated / Resolved
    case PartnerStatus.ACTIVE:
    case DocumentStatus.VERIFIED:
    case AgreementStatus.ACTIVE:
    case CustomerValidationStatus.VALIDATED:
    case OpportunityLockStatus.ACTIVE:
    case ConflictStatus.RESOLVED:
      return {
        bg: 'bg-[#DCFCE7]',
        text: 'text-[#15803D]',
        border: 'border-[#BBF7D0]',
        icon: CheckCircle2,
      };

    // Onboarding / In Progress / Renewal In Progress
    case PartnerStatus.ONBOARDING:
    case AgreementStatus.RENEWAL_IN_PROGRESS:
    case ConflictStatus.UNDER_REVIEW:
      return {
        bg: 'bg-[#FFF1E6]',
        text: 'text-[#C2410C]',
        border: 'border-[#FED7AA]',
        icon: Clock,
      };

    // Pending / Uploaded / Draft
    case PartnerStatus.PENDING:
    case DocumentStatus.UPLOADED:
    case CustomerValidationStatus.PENDING_CRM:
    case OpportunityLockStatus.PENDING:
    case AgreementStatus.DRAFT:
      return {
        bg: 'bg-[#DBEAFE]',
        text: 'text-[#1D4ED8]',
        border: 'border-[#BFDBFE]',
        icon: FileEdit,
      };

    // Warning / Expiring Soon / Medium Priority
    case AgreementStatus.EXPIRING_SOON:
    case OpportunityLockStatus.EXPIRING:
    case InsightPriority.MEDIUM:
      return {
        bg: 'bg-[#FEF3C7]',
        text: 'text-[#B45309]',
        border: 'border-[#FDE68A]',
        icon: AlertTriangle,
      };

    // Error / Conflict / Expired / Rejected / Missing / Suspended / High Priority
    case PartnerStatus.SUSPENDED:
    case DocumentStatus.MISSING:
    case DocumentStatus.REJECTED:
    case AgreementStatus.EXPIRED:
    case CustomerValidationStatus.CONFLICT_FLAGGED:
    case CustomerValidationStatus.REJECTED:
    case OpportunityLockStatus.EXPIRED:
    case ConflictStatus.OPEN:
    case InsightPriority.HIGH:
      return {
        bg: 'bg-[#FEE2E2]',
        text: 'text-[#B91C1C]',
        border: 'border-[#FECACA]',
        icon: AlertCircle,
      };

    // Inactive / Released / Unassigned / Low Priority
    case PartnerStatus.INACTIVE:
    case OpportunityLockStatus.RELEASED:
    case OwnershipType.UNASSIGNED:
    case InsightPriority.LOW:
      return {
        bg: 'bg-slate-100',
        text: 'text-slate-600',
        border: 'border-slate-200',
        icon: MinusCircle,
      };

    // Ownership types
    case OwnershipType.DIRECT:
      return {
        bg: 'bg-[#E0E7FF]',
        text: 'text-[#3730A3]',
        border: 'border-[#C7D2FE]',
        icon: ShieldCheck,
      };
    case OwnershipType.PARTNER:
      return {
        bg: 'bg-[#CCFBF1]',
        text: 'text-[#0F766E]',
        border: 'border-[#99F6E4]',
        icon: Users,
      };

    default:
      return {
        bg: 'bg-slate-100',
        text: 'text-slate-700',
        border: 'border-slate-200',
        icon: status.toLowerCase().includes('pause')
          ? PauseCircle
          : status.toLowerCase().includes('cancel')
          ? XCircle
          : status.toLowerCase().includes('alert')
          ? ShieldAlert
          : UserCheck,
      };
  }
}

interface StatusBadgeProps {
  status: StatusValue;
  size?: 'sm' | 'md';
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({ status, size = 'sm' }) => {
  const cfg = getBadgeConfig(status);
  const Icon = cfg.icon;

  return (
    <span
      className={`inline-flex items-center gap-1.5 font-medium rounded-lg border whitespace-nowrap shrink-0 ${
        cfg.bg
      } ${cfg.text} ${cfg.border} ${
        size === 'sm' ? 'px-2.5 py-0.5 text-xs' : 'px-3 py-1 text-[13px]'
      }`}
    >
      <Icon className={size === 'sm' ? 'w-3.5 h-3.5 shrink-0' : 'w-4 h-4 shrink-0'} aria-hidden="true" />
      <span>{status}</span>
    </span>
  );
};
