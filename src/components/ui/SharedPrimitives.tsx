import React, { useEffect } from 'react';
import { AlertTriangle, ArrowUpRight, X } from 'lucide-react';
import {
  AVATAR_TONES,
  AvatarToneKey,
  DESIGN_TOKENS,
  resolveDeterministicAvatarTone,
} from '../../config/designTokens';
import { getCompanyInitials } from '../../utils/formatters';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'orange' | 'danger' | 'ghost';
  size?: 'sm' | 'md';
}

export const Button: React.FC<ButtonProps> = ({
  variant = 'primary',
  size = 'md',
  className = '',
  children,
  ...props
}) => {
  const variantClasses: Record<NonNullable<ButtonProps['variant']>, string> = {
    primary:
      'bg-[#7C3AED] text-white hover:bg-[#6D28D9] active:bg-[#5B21B6] shadow-[0_1px_2px_rgba(124,58,237,0.25)] hover:shadow-[0_4px_12px_rgba(124,58,237,0.26)] disabled:bg-[#C4B5FD] disabled:shadow-none',
    secondary:
      'bg-white text-[#1E293B] border border-[#E2E8F0] hover:bg-[#F8F9FC] hover:border-slate-300 shadow-[0_1px_2px_rgba(15,23,42,0.03)] disabled:text-slate-400',
    orange:
      'bg-[#F97316] text-white hover:bg-[#EA580C] active:bg-[#C2410C] shadow-[0_1px_2px_rgba(249,115,22,0.25)] hover:shadow-[0_4px_12px_rgba(249,115,22,0.26)] disabled:bg-[#FDBA74] disabled:shadow-none',
    danger:
      'bg-[#EF4444] text-white hover:bg-[#DC2626] active:bg-[#B91C1C] shadow-[0_1px_2px_rgba(239,68,68,0.22)] disabled:bg-[#FCA5A5]',
    ghost:
      'bg-transparent text-[#64748B] hover:text-[#1E293B] hover:bg-slate-100/90 disabled:text-slate-300',
  };

  const sizeClasses =
    size === 'sm'
      ? 'px-3 py-1.5 text-xs rounded-[9px] gap-1.5'
      : 'px-4 py-2 text-[13.5px] rounded-[10px] gap-2';

  return (
    <button
      {...props}
      className={`inline-flex items-center justify-center font-medium transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer disabled:cursor-not-allowed focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7C3AED] ${variantClasses[variant]} ${sizeClasses} ${className}`}
    >
      {children}
    </button>
  );
};

interface AvatarInitialsProps {
  name: string;
  tone?: AvatarToneKey;
  size?: 'sm' | 'md' | 'lg';
}

export const AvatarInitials: React.FC<AvatarInitialsProps> = ({
  name,
  tone = 'auto',
  size = 'md',
}) => {
  const resolvedTone = tone === 'auto' ? resolveDeterministicAvatarTone(name) : tone;
  const sizes = {
    sm: 'w-8 h-8 text-[11px] rounded-[9px]',
    md: 'w-9 h-9 text-xs rounded-[11px]',
    lg: 'w-12 h-12 text-sm rounded-[13px]',
  };

  return (
    <div
      className={`inline-flex items-center justify-center font-display font-bold tracking-tight shrink-0 select-none ${AVATAR_TONES[resolvedTone]} ${sizes[size]}`}
      aria-hidden="true"
    >
      {getCompanyInitials(name)}
    </div>
  );
};

interface PastelKpiCardProps {
  title: string;
  value: number | string;
  context: string;
  trend?: string;
  pastelBg: string;
  iconBg: string;
  iconColor: string;
  icon: React.ComponentType<{ className?: string }>;
  onClick?: () => void;
}

export const PastelKpiCard: React.FC<PastelKpiCardProps> = ({
  title,
  value,
  context,
  trend,
  pastelBg,
  iconBg,
  iconColor,
  icon: Icon,
  onClick,
}) => {
  const Tag = onClick ? 'button' : 'div';
  return (
    <Tag
      type={onClick ? 'button' : undefined}
      onClick={onClick}
      className={`group w-full text-left rounded-[16px] p-5 border border-black/[0.045] ring-1 ring-inset ring-white/60 ${pastelBg} ${
        onClick
          ? 'surface-card-interactive cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7C3AED]'
          : DESIGN_TOKENS.shadows.card
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <div
          className={`w-10 h-10 rounded-[12px] flex items-center justify-center shrink-0 shadow-[0_1px_3px_rgba(15,23,42,0.06)] ${iconBg} ${iconColor}`}
        >
          <Icon className="w-[19px] h-[19px]" aria-hidden="true" />
        </div>
        {onClick && (
          <span className="w-7 h-7 rounded-lg bg-white/60 text-[#475569] flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-150 shrink-0">
            <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
          </span>
        )}
      </div>

      <div className="mt-4">
        <p className="text-[12.5px] font-semibold text-[#475569] leading-snug">{title}</p>
        <div className="mt-1.5 flex items-baseline gap-2.5">
          <span className="font-display text-[30px] font-bold tracking-tight text-[#1E293B] tabular-nums leading-none">
            {value}
          </span>
          {trend && (
            <span className="text-xs font-semibold text-[#334155] tabular-nums">{trend}</span>
          )}
        </div>
        <p className="mt-2.5 text-[12px] text-[#64748B] leading-relaxed">{context}</p>
      </div>
    </Tag>
  );
};

interface DrawerProps {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  headerExtra?: React.ReactNode;
  children: React.ReactNode;
  widthClass?: string;
}

export const SlideDrawer: React.FC<DrawerProps> = ({
  open,
  onClose,
  title,
  subtitle,
  headerExtra,
  children,
  widthClass = 'max-w-2xl',
}) => {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end" role="dialog" aria-modal="true" aria-label={title}>
      <div
        className="fixed inset-0 bg-slate-900/25 backdrop-blur-[2px] transition-opacity"
        onClick={onClose}
      />
      <div
        className={`relative z-10 w-full ${widthClass} bg-white h-full shadow-[0_24px_60px_-12px_rgba(15,23,42,0.22)] border-l border-[#E2E8F0] flex flex-col`}
      >
        <div className="px-6 py-4 border-b border-[#E2E8F0] bg-[#FCFDFF] flex items-start justify-between gap-4 shrink-0">
          <div className="min-w-0">
            <h2 className="font-display text-[17px] font-bold text-[#1E293B] truncate">{title}</h2>
            {subtitle && <p className="text-xs text-[#64748B] mt-0.5 truncate">{subtitle}</p>}
          </div>
          <div className="flex items-center gap-2 shrink-0">
            {headerExtra}
            <button
              type="button"
              onClick={onClose}
              className="p-2 rounded-[9px] text-[#64748B] hover:text-[#1E293B] hover:bg-slate-100 transition-colors cursor-pointer"
              aria-label="Close detail panel"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
        <div className="flex-1 overflow-y-auto px-6 py-5">{children}</div>
      </div>
    </div>
  );
};

interface ConfirmModalProps {
  open: boolean;
  title: string;
  description: string;
  confirmLabel: string;
  variant?: 'primary' | 'danger' | 'orange';
  onConfirm: () => void;
  onCancel: () => void;
}

export const ConfirmModal: React.FC<ConfirmModalProps> = ({
  open,
  title,
  description,
  confirmLabel,
  variant = 'primary',
  onConfirm,
  onCancel,
}) => {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4" role="dialog" aria-modal="true">
      <div className="fixed inset-0 bg-slate-900/30 backdrop-blur-[2px]" onClick={onCancel} />
      <div className="relative z-10 w-full max-w-md bg-white rounded-[16px] border border-[#E2E8F0] shadow-[0_24px_48px_-12px_rgba(15,23,42,0.18)] p-6">
        <div className="flex items-start gap-3.5">
          <div
            className={`w-10 h-10 rounded-[12px] flex items-center justify-center shrink-0 ${
              variant === 'danger'
                ? 'bg-[#FEE2E2] text-[#DC2626]'
                : variant === 'orange'
                ? 'bg-[#FFF1E6] text-[#EA580C]'
                : 'bg-[#F3E8FF] text-[#7C3AED]'
            }`}
          >
            <AlertTriangle className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-display text-base font-bold text-[#1E293B]">{title}</h3>
            <p className="text-sm text-[#64748B] mt-1.5 leading-relaxed">{description}</p>
          </div>
        </div>
        <div className="mt-6 flex items-center justify-end gap-2.5">
          <Button variant="secondary" onClick={onCancel}>
            Cancel
          </Button>
          <Button variant={variant} onClick={onConfirm}>
            {confirmLabel}
          </Button>
        </div>
      </div>
    </div>
  );
};

interface EmptyStateProps {
  icon: React.ComponentType<{ className?: string }>;
  title: string;
  description: string;
  action?: React.ReactNode;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  icon: Icon,
  title,
  description,
  action,
}) => (
  <div className="surface-card px-6 py-14 text-center">
    <div className="w-12 h-12 rounded-2xl bg-[#F3E8FF]/60 text-[#7C3AED] flex items-center justify-center mx-auto">
      <Icon className="w-6 h-6" />
    </div>
    <h3 className="mt-4 font-display text-base font-bold text-[#1E293B]">{title}</h3>
    <p className="mt-1.5 text-sm text-[#64748B] max-w-md mx-auto leading-relaxed">{description}</p>
    {action && <div className="mt-5 flex justify-center">{action}</div>}
  </div>
);

interface SegmentedTabsProps {
  tabs: { id: string; label: string; count?: number }[];
  activeTab: string;
  onChange: (id: string) => void;
}

export const SegmentedTabs: React.FC<SegmentedTabsProps> = ({ tabs, activeTab, onChange }) => (
  <div className="inline-flex items-center gap-1 p-1 bg-slate-100/90 border border-[#E2E8F0]/70 rounded-[12px] overflow-x-auto max-w-full">
    {tabs.map((tab) => {
      const active = tab.id === activeTab;
      return (
        <button
          key={tab.id}
          type="button"
          onClick={() => onChange(tab.id)}
          className={`px-3.5 py-1.5 text-[13px] font-medium rounded-[9px] transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer flex items-center gap-1.5 ${
            active
              ? 'bg-white text-[#7C3AED] font-semibold shadow-[0_1px_3px_rgba(15,23,42,0.08)]'
              : 'text-[#64748B] hover:text-[#1E293B]'
          }`}
        >
          <span>{tab.label}</span>
          {typeof tab.count === 'number' && (
            <span
              className={`text-xs tabular-nums ${
                active ? 'text-[#7C3AED]/85 font-bold' : 'text-slate-400'
              }`}
            >
              {tab.count}
            </span>
          )}
        </button>
      );
    })}
  </div>
);
