export const DESIGN_TOKENS = {
  colors: {
    appBg: '#F8F9FC',
    cardBg: '#FFFFFF',
    sidebarBg: '#FFFFFF',
    headerBg: '#FFFFFF',
    primaryViolet: '#7C3AED',
    secondaryOrange: '#F97316',
    teal: '#14B8A6',
    blue: '#3B82F6',
    indigo: '#4F46E5',
    rose: '#EC4899',
    textPrimary: '#1E293B',
    textSecondary: '#64748B',
    border: '#E2E8F0',
    success: '#22C55E',
    warning: '#F59E0B',
    error: '#EF4444',
  },
  pastels: {
    lavender: '#F3E8FF',
    peach: '#FFF1E6',
    mint: '#DCFCE7',
    skyBlue: '#DBEAFE',
    softTeal: '#CCFBF1',
    softRose: '#FCE7F3',
    softIndigo: '#E0E7FF',
    softAmber: '#FEF3C7',
  },
  charts: {
    violet: '#8B5CF6',
    orange: '#FB923C',
    teal: '#14B8A6',
    blue: '#60A5FA',
    green: '#34D399',
    rose: '#F472B6',
    slate: '#94A3B8',
    amber: '#F59E0B',
  },
} as const;

export type ModuleThemeKey =
  | 'partner'
  | 'onboarding'
  | 'agreement'
  | 'customer'
  | 'opportunity'
  | 'conflict'
  | 'intelligence'
  | 'notification'
  | 'settings';

export const MODULE_THEMES: Record<
  ModuleThemeKey,
  { accent: string; pastelBg: string; iconBg: string; iconText: string; ring: string }
> = {
  partner: {
    accent: '#7C3AED',
    pastelBg: 'bg-[#F3E8FF]',
    iconBg: 'bg-[#F3E8FF]',
    iconText: 'text-[#7C3AED]',
    ring: 'ring-[#7C3AED]/20',
  },
  onboarding: {
    accent: '#F97316',
    pastelBg: 'bg-[#FFF1E6]',
    iconBg: 'bg-[#FFF1E6]',
    iconText: 'text-[#EA580C]',
    ring: 'ring-[#F97316]/20',
  },
  agreement: {
    accent: '#3B82F6',
    pastelBg: 'bg-[#DBEAFE]',
    iconBg: 'bg-[#DBEAFE]',
    iconText: 'text-[#2563EB]',
    ring: 'ring-[#3B82F6]/20',
  },
  customer: {
    accent: '#14B8A6',
    pastelBg: 'bg-[#CCFBF1]',
    iconBg: 'bg-[#CCFBF1]',
    iconText: 'text-[#0D9488]',
    ring: 'ring-[#14B8A6]/20',
  },
  opportunity: {
    accent: '#4F46E5',
    pastelBg: 'bg-[#E0E7FF]',
    iconBg: 'bg-[#E0E7FF]',
    iconText: 'text-[#4F46E5]',
    ring: 'ring-[#4F46E5]/20',
  },
  conflict: {
    accent: '#EC4899',
    pastelBg: 'bg-[#FCE7F3]',
    iconBg: 'bg-[#FCE7F3]',
    iconText: 'text-[#DB2777]',
    ring: 'ring-[#EC4899]/20',
  },
  intelligence: {
    accent: '#7C3AED',
    pastelBg: 'bg-[#F3E8FF]',
    iconBg: 'bg-[#EDE9FE]',
    iconText: 'text-[#6D28D9]',
    ring: 'ring-[#7C3AED]/20',
  },
  notification: {
    accent: '#F59E0B',
    pastelBg: 'bg-[#FEF3C7]',
    iconBg: 'bg-[#FEF3C7]',
    iconText: 'text-[#D97706]',
    ring: 'ring-[#F59E0B]/20',
  },
  settings: {
    accent: '#64748B',
    pastelBg: 'bg-slate-100',
    iconBg: 'bg-slate-100',
    iconText: 'text-slate-600',
    ring: 'ring-slate-400/20',
  },
};
