import React, { useEffect } from 'react';
import { AlertTriangle, ArrowUpRight, X } from 'lucide-react';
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
      'bg-[#7C3AED] text-white hover:bg-[#6D28D9] active:bg-[#5B21B6] shadow-xs disabled:bg-[#C4B5FD]',
    secondary:
      'bg-white text-[#1E293B] border border-[#E2E8F0] hover:bg-slate-50 hover:border-slate-300 disabled:text-slate-400',
    orange:
      'bg-[#F97316] text-white hover:bg-[#EA580C] active:bg-[#C2410C] shadow-xs disabled:bg-[#FDBA74]',
    danger:
      'bg-[#EF4444] text-white hover:bg-[#DC2626] active:bg-[#B91C1C] shadow-xs disabled:bg-[#FCA5A5]',
    ghost:
      'bg-transparent text-[#64748B] hover:text-[#1E293B] hover:bg-slate-100 disabled:text-slate-300',
  };

  const sizeClasses =
    size === 'sm' ? 'px-3 py-1.5 text-xs rounded-[8px] gap-1.5' : 'px-4 py-2 text-sm rounded-[9px] gap-2';

  return (
    <button
      {...props}
      className={`inline-flex items-center justify-center font-medium transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer disabled:cursor-not-allowed focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7C3AED] ${variantClasses[variant]} ${sizeClasses} ${className}`}
    >
      {children}
    </button>
  );
};

interface AvatarInitialsProps {
  name: string;
  tone?: 'violet' | 'orange' | 'teal' | 'blue' | 'indigo' | 'rose' | 'slate';
  size?: 'sm' | 'md' | 'lg';
}

export const AvatarInitials: React.FC<AvatarInitialsProps> = ({
  name,
  tone = 'violet',
  size = 'md',
}) => {
  const tones = {
    violet: 'bg-[#F3E8FF] text-[#6D28D9]',
    orange: 'bg-[#FFF1E6] text-[#C2410C]',
    teal: 'bg-[#CCFBF1] text-[#0F766E]',
    blue: 'bg-[#DBEAFE] text-[#1D4ED8]',
    indigo: 'bg-[#E0E7FF] text-[#4338CA]',
    rose: 'bg-[#FCE7F3] text-[#BE185D]',
    slate: 'bg-slate-100 text-slate-700',
  };
  const sizes = {
    sm: 'w-7 h-7 text-[11px] rounded-lg',
    md: 'w-9 h-9 text-xs rounded-[10px]',
    lg: 'w-11 h-11 text-sm rounded-xl',
  };

  return (
    <div
      className={`inline-flex items-center justify-center font-display font-semibold shrink-0 select-none ${tones[tone]} ${sizes[size]}`}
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
      className={`group w-full text-left rounded-[16px] p-4 sm:p-5 border border-black/[0.04] transition-all duration-150 ${pastelBg} ${
        onClick
          ? 'cursor-pointer hover:-translate-y-0.5 hover:shadow-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7C3AED]'
          : ''
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <div
          className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${iconBg} ${iconColor}`}
        >
          <Icon className="w-5 h-5" aria-hidden="true" />
        </div>
        {onClick && (
          <ArrowUpRight
            className="w-4 h-4 text-[#64748B] opacity-0 group-hover:opacity-100 transition-opacity shrink-0"
            aria-hidden="true"
          />
        )}
      </div>

      <div className="mt-3.5">
        <p className="text-[13px] font-medium text-[#475569] leading-snug">{title}</p>
        <div className="mt-1 flex items-baseline gap-2">
          <span className="font-display text-[28px] font-bold tracking-tight text-[#1E293B] tabular-nums leading-none">
            {value}
          </span>
          {trend && (
            <span className="text-xs font-medium text-[#475569] tabular-nums">{trend}</span>
          )}
        </div>
        <p className="mt-2 text-xs text-[#64748B] leading-relaxed">{context}</p>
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
        className="fixed inset-0 bg-slate-900/25 backdrop-blur-[1px] transition-opacity"
        onClick={onClose}
      />
      <div
        className={`relative z-10 w-full ${widthClass} bg-white h-full shadow-2xl border-l border-[#E2E8F0] flex flex-col`}
      >
        <div className="px-6 py-4 border-b border-[#E2E8F0] flex items-start justify-between gap-4 shrink-0">
          <div className="min-w-0">
            <h2 className="font-display text-lg font-bold text-[#1E293B] truncate">{title}</h2>
            {subtitle && <p className="text-xs text-[#64748B] mt-0.5 truncate">{subtitle}</p>}
          </div>
          <div className="flex items-center gap-2 shrink-0">
            {headerExtra}
            <button
              type="button"
              onClick={onClose}
              className="p-2 rounded-lg text-[#64748B] hover:text-[#1E293B] hover:bg-slate-100 transition-colors cursor-pointer"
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
      <div className="fixed inset-0 bg-slate-900/30 backdrop-blur-[1px]" onClick={onCancel} />
      <div className="relative z-10 w-full max-w-md bg-white rounded-[16px] border border-[#E2E8F0] shadow-xl p-6">
        <div className="flex items-start gap-3.5">
          <div
            className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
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
  <div className="bg-white rounded-[14px] border border-[#E2E8F0] px-6 py-12 text-center">
    <div className="w-12 h-12 rounded-2xl bg-[#F8F9FC] border border-[#E2E8F0] text-[#64748B] flex items-center justify-center mx-auto">
      <Icon className="w-6 h-6" />
    </div>
    <h3 className="mt-4 font-display text-base font-semibold text-[#1E293B]">{title}</h3>
    <p className="mt-1 text-sm text-[#64748B] max-w-md mx-auto">{description}</p>
    {action && <div className="mt-5 flex justify-center">{action}</div>}
  </div>
);

interface SegmentedTabsProps {
  tabs: { id: string; label: string; count?: number }[];
  activeTab: string;
  onChange: (id: string) => void;
}

export const SegmentedTabs: React.FC<SegmentedTabsProps> = ({ tabs, activeTab, onChange }) => (
  <div className="inline-flex items-center gap-1 p-1 bg-slate-100/90 rounded-[11px] overflow-x-auto max-w-full">
    {tabs.map((tab) => {
      const active = tab.id === activeTab;
      return (
        <button
          key={tab.id}
          type="button"
          onClick={() => onChange(tab.id)}
          className={`px-3.5 py-1.5 text-[13px] font-medium rounded-[8px] transition-all whitespace-nowrap shrink-0 cursor-pointer flex items-center gap-1.5 ${
            active
              ? 'bg-white text-[#7C3AED] shadow-xs'
              : 'text-[#64748B] hover:text-[#1E293B]'
          }`}
        >
          <span>{tab.label}</span>
          {typeof tab.count === 'number' && (
            <span
              className={`text-xs tabular-nums ${
                active ? 'text-[#7C3AED]/80 font-semibold' : 'text-slate-400'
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
