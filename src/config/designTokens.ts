export const DESIGN_TOKENS = {
  colors: {
    appBg: '#F8F9FC',
    cardBg: '#FFFFFF',
    sidebarBg: '#FFFFFF',
    headerBg: '#FFFFFF',
    primaryViolet: '#7C3AED',
    primaryVioletHover: '#6D28D9',
    secondaryOrange: '#F97316',
    secondaryOrangeHover: '#EA580C',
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
    violet: '#7C3AED',
    violetLight: '#8B5CF6',
    orange: '#F97316',
    orangeLight: '#FB923C',
    teal: '#14B8A6',
    blue: '#3B82F6',
    blueLight: '#60A5FA',
    green: '#22C55E',
    greenLight: '#34D399',
    rose: '#EC4899',
    roseLight: '#F472B6',
    slate: '#94A3B8',
    amber: '#F59E0B',
  },
  shadows: {
    card: 'shadow-[0_1px_2px_rgba(15,23,42,0.03),0_1px_3px_rgba(15,23,42,0.02)]',
    cardHover:
      'hover:shadow-[0_10px_26px_-10px_rgba(15,23,42,0.10),0_2px_6px_-2px_rgba(124,58,237,0.06)]',
    intelligence:
      'shadow-[0_6px_24px_-10px_rgba(124,58,237,0.14),0_1px_3px_rgba(124,58,237,0.05)]',
    popover: 'shadow-[0_12px_32px_-8px_rgba(15,23,42,0.12),0_2px_6px_rgba(15,23,42,0.04)]',
  },
} as const;

export type AvatarToneKey =
  | 'auto'
  | 'violet'
  | 'orange'
  | 'teal'
  | 'blue'
  | 'indigo'
  | 'rose'
  | 'emerald'
  | 'amber'
  | 'slate';

export const AVATAR_TONES: Record<Exclude<AvatarToneKey, 'auto'>, string> = {
  violet: 'bg-[#F3E8FF] text-[#6D28D9] ring-1 ring-inset ring-[#7C3AED]/15',
  orange: 'bg-[#FFF1E6] text-[#C2410C] ring-1 ring-inset ring-[#F97316]/20',
  teal: 'bg-[#CCFBF1] text-[#0F766E] ring-1 ring-inset ring-[#14B8A6]/20',
  blue: 'bg-[#DBEAFE] text-[#1D4ED8] ring-1 ring-inset ring-[#3B82F6]/15',
  indigo: 'bg-[#E0E7FF] text-[#4338CA] ring-1 ring-inset ring-[#4F46E5]/15',
  rose: 'bg-[#FCE7F3] text-[#BE185D] ring-1 ring-inset ring-[#EC4899]/15',
  emerald: 'bg-[#DCFCE7] text-[#15803D] ring-1 ring-inset ring-[#22C55E]/20',
  amber: 'bg-[#FEF3C7] text-[#B45309] ring-1 ring-inset ring-[#F59E0B]/20',
  slate: 'bg-slate-100 text-slate-700 ring-1 ring-inset ring-slate-300/60',
};

const AUTO_AVATAR_ROTATION: Exclude<AvatarToneKey, 'auto' | 'slate'>[] = [
  'violet',
  'teal',
  'orange',
  'blue',
  'indigo',
  'emerald',
  'rose',
  'amber',
];

export function resolveDeterministicAvatarTone(name: string): Exclude<AvatarToneKey, 'auto' | 'slate'> {
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = (hash * 31 + name.charCodeAt(i)) >>> 0;
  }
  return AUTO_AVATAR_ROTATION[hash % AUTO_AVATAR_ROTATION.length];
}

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
