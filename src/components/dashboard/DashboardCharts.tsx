import React, { useMemo } from 'react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { DESIGN_TOKENS } from '../../config/designTokens';
import {
  AgreementStatus,
  CustomerRegistration,
  CustomerValidationStatus,
  OpportunityLock,
  OpportunityLockStatus,
  OwnershipType,
  Partner,
  PartnerAgreement,
  PartnerStatus,
} from '../../types/domain';
import { daysFromToday, getLastNMonthKeys } from '../../utils/formatters';

const C = DESIGN_TOKENS.charts;

interface ChartCardProps {
  title: string;
  subtitle: string;
  metricBadge?: string;
  children: React.ReactNode;
}

const ChartCard: React.FC<ChartCardProps> = ({ title, subtitle, metricBadge, children }) => (
  <div className="surface-card p-5 sm:p-6 flex flex-col hover:border-slate-300/90 transition-colors">
    <div className="flex items-start justify-between gap-3 mb-4">
      <div>
        <h3 className="font-display text-[15px] font-bold text-[#1E293B]">{title}</h3>
        <p className="text-xs text-[#64748B] mt-0.5">{subtitle}</p>
      </div>
      {metricBadge && (
        <span className="text-xs font-semibold text-[#64748B] tabular-nums whitespace-nowrap shrink-0">
          {metricBadge}
        </span>
      )}
    </div>
    <div className="h-[232px] w-full">{children}</div>
  </div>
);

interface DashboardChartsProps {
  partners: Partner[];
  agreements: PartnerAgreement[];
  customers: CustomerRegistration[];
  opportunityLocks: OpportunityLock[];
  chartsToShow: (
    | 'partnerLifecycle'
    | 'partnerTrend'
    | 'customerOwnership'
    | 'customerTrend'
    | 'agreementTimeline'
    | 'lockStatus'
  )[];
}

export const DashboardCharts: React.FC<DashboardChartsProps> = ({
  partners,
  agreements,
  customers,
  opportunityLocks,
  chartsToShow,
}) => {
  // 1. Partner Lifecycle Distribution (Coordinated Violet, Orange, Blue, Teal, Slate)
  const partnerLifecycleData = useMemo(
    () => [
      {
        name: PartnerStatus.ACTIVE,
        value: partners.filter((p) => p.status === PartnerStatus.ACTIVE).length,
        color: C.teal,
      },
      {
        name: PartnerStatus.ONBOARDING,
        value: partners.filter((p) => p.status === PartnerStatus.ONBOARDING).length,
        color: C.orange,
      },
      {
        name: PartnerStatus.PENDING,
        value: partners.filter((p) => p.status === PartnerStatus.PENDING).length,
        color: C.blue,
      },
      {
        name: PartnerStatus.SUSPENDED,
        value: partners.filter((p) => p.status === PartnerStatus.SUSPENDED).length,
        color: C.violetLight,
      },
      {
        name: PartnerStatus.INACTIVE,
        value: partners.filter((p) => p.status === PartnerStatus.INACTIVE).length,
        color: C.slate,
      },
    ],
    [partners]
  );

  // 2. Partner Onboarding Trend
  const partnerTrendData = useMemo(() => {
    const months = getLastNMonthKeys(6);
    return months.map((m) => ({
      month: m.label,
      Registrations: partners.filter((p) => p.registeredAt.startsWith(m.key)).length,
      Activations: partners.filter((p) => p.activatedAt && p.activatedAt.startsWith(m.key)).length,
    }));
  }, [partners]);

  // 3. Customer Ownership Distribution
  const customerOwnershipData = useMemo(
    () => [
      {
        name: 'Partner Accounts',
        value: customers.filter((c) => c.ownershipType === OwnershipType.PARTNER).length,
        color: C.teal,
      },
      {
        name: 'Direct Accounts',
        value: customers.filter((c) => c.ownershipType === OwnershipType.DIRECT).length,
        color: C.violet,
      },
      {
        name: 'Unassigned',
        value: customers.filter((c) => c.ownershipType === OwnershipType.UNASSIGNED).length,
        color: C.orange,
      },
    ],
    [customers]
  );

  // 4. Customer Registration Trend
  const customerTrendData = useMemo(() => {
    const months = getLastNMonthKeys(6);
    return months.map((m) => ({
      month: m.label,
      Registered: customers.filter((c) => c.registeredAt.startsWith(m.key)).length,
      Approved: customers.filter(
        (c) =>
          c.validationStatus === CustomerValidationStatus.VALIDATED &&
          (c.validatedAt || c.registeredAt).startsWith(m.key)
      ).length,
    }));
  }, [customers]);

  // 5. Agreement Renewal Timeline
  const agreementTimelineData = useMemo(() => {
    let expired = 0;
    let within30 = 0;
    let within60 = 0;
    let within90 = 0;
    let beyond90 = 0;

    agreements.forEach((a) => {
      if (a.status === AgreementStatus.DRAFT) return;
      const d = daysFromToday(a.expiryDate);
      if (d < 0) expired += 1;
      else if (d <= 30) within30 += 1;
      else if (d <= 60) within60 += 1;
      else if (d <= 90) within90 += 1;
      else beyond90 += 1;
    });

    return [
      { window: 'Expired', count: expired, color: C.roseLight },
      { window: '0–30d', count: within30, color: C.orange },
      { window: '31–60d', count: within60, color: C.blue },
      { window: '61–90d', count: within90, color: C.violet },
      { window: '90d+', count: beyond90, color: C.teal },
    ];
  }, [agreements]);

  // 6. Opportunity Lock Status
  const lockStatusData = useMemo(
    () => [
      {
        status: 'Active',
        count: opportunityLocks.filter((l) => l.status === OpportunityLockStatus.ACTIVE).length,
        color: C.teal,
      },
      {
        status: 'Expiring',
        count: opportunityLocks.filter((l) => l.status === OpportunityLockStatus.EXPIRING).length,
        color: C.orange,
      },
      {
        status: 'Pending',
        count: opportunityLocks.filter((l) => l.status === OpportunityLockStatus.PENDING).length,
        color: C.blue,
      },
      {
        status: 'Expired',
        count: opportunityLocks.filter((l) => l.status === OpportunityLockStatus.EXPIRED).length,
        color: C.violetLight,
      },
    ],
    [opportunityLocks]
  );

  const tooltipStyle = {
    backgroundColor: '#FFFFFF',
    borderColor: '#E2E8F0',
    borderRadius: '12px',
    boxShadow: '0 10px 26px -6px rgba(15, 23, 42, 0.12)',
    fontSize: '12px',
    padding: '8px 12px',
    color: '#1E293B',
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
      {chartsToShow.includes('partnerLifecycle') && (
        <ChartCard
          title="Partner Lifecycle Distribution"
          subtitle="Current breakdown across onboarding and activation states"
          metricBadge={`${partners.length} total`}
        >
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={partnerLifecycleData}
                dataKey="value"
                nameKey="name"
                cx="40%"
                cy="50%"
                innerRadius={58}
                outerRadius={86}
                paddingAngle={3}
                cornerRadius={6}
                stroke="none"
              >
                {partnerLifecycleData.map((entry) => (
                  <Cell key={entry.name} fill={entry.color} />
                ))}
              </Pie>
              <text
                x="40%"
                y="47%"
                textAnchor="middle"
                dominantBaseline="middle"
                className="fill-[#1E293B] font-display text-[22px] font-bold"
              >
                {partners.length}
              </text>
              <text
                x="40%"
                y="58%"
                textAnchor="middle"
                dominantBaseline="middle"
                className="fill-[#64748B] text-[11px] font-medium"
              >
                Partners
              </text>
              <Tooltip contentStyle={tooltipStyle} />
              <Legend
                layout="vertical"
                verticalAlign="middle"
                align="right"
                iconType="circle"
                iconSize={8}
                wrapperStyle={{ fontSize: '12px', color: '#475569', lineHeight: '22px' }}
              />
            </PieChart>
          </ResponsiveContainer>
        </ChartCard>
      )}

      {chartsToShow.includes('partnerTrend') && (
        <ChartCard
          title="Partner Onboarding Trend"
          subtitle="Monthly registrations vs completed activations (last 6 months)"
        >
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={partnerTrendData} margin={{ top: 10, right: 16, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="gradViolet" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor={C.violet} stopOpacity={0.18} />
                  <stop offset="95%" stopColor={C.violet} stopOpacity={0.01} />
                </linearGradient>
                <linearGradient id="gradTeal" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor={C.teal} stopOpacity={0.18} />
                  <stop offset="95%" stopColor={C.teal} stopOpacity={0.01} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" vertical={false} />
              <XAxis dataKey="month" tick={{ fontSize: 12, fill: '#64748B' }} axisLine={false} tickLine={false} />
              <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: '#64748B' }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={tooltipStyle} />
              <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: '12px' }} />
              <Area
                type="monotone"
                dataKey="Registrations"
                stroke={C.violet}
                strokeWidth={2.5}
                fill="url(#gradViolet)"
                dot={{ r: 3.5, fill: '#FFFFFF', stroke: C.violet, strokeWidth: 2 }}
                activeDot={{ r: 5, fill: C.violet }}
              />
              <Area
                type="monotone"
                dataKey="Activations"
                stroke={C.teal}
                strokeWidth={2.5}
                fill="url(#gradTeal)"
                dot={{ r: 3.5, fill: '#FFFFFF', stroke: C.teal, strokeWidth: 2 }}
                activeDot={{ r: 5, fill: C.teal }}
              />
            </AreaChart>
          </ResponsiveContainer>
        </ChartCard>
      )}

      {chartsToShow.includes('customerOwnership') && (
        <ChartCard
          title="Customer Ownership Distribution"
          subtitle="Direct accounts, partner-managed accounts, and unassigned queue"
          metricBadge={`${customers.length} accounts`}
        >
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={customerOwnershipData}
                dataKey="value"
                nameKey="name"
                cx="40%"
                cy="50%"
                innerRadius={58}
                outerRadius={86}
                paddingAngle={3}
                cornerRadius={6}
                stroke="none"
              >
                {customerOwnershipData.map((entry) => (
                  <Cell key={entry.name} fill={entry.color} />
                ))}
              </Pie>
              <text
                x="40%"
                y="47%"
                textAnchor="middle"
                dominantBaseline="middle"
                className="fill-[#1E293B] font-display text-[22px] font-bold"
              >
                {customers.length}
              </text>
              <text
                x="40%"
                y="58%"
                textAnchor="middle"
                dominantBaseline="middle"
                className="fill-[#64748B] text-[11px] font-medium"
              >
                Customers
              </text>
              <Tooltip contentStyle={tooltipStyle} />
              <Legend
                layout="vertical"
                verticalAlign="middle"
                align="right"
                iconType="circle"
                iconSize={8}
                wrapperStyle={{ fontSize: '12px', color: '#475569', lineHeight: '22px' }}
              />
            </PieChart>
          </ResponsiveContainer>
        </ChartCard>
      )}

      {chartsToShow.includes('customerTrend') && (
        <ChartCard
          title="Customer Registration Trend"
          subtitle="Monthly customer submissions and validated approvals"
        >
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={customerTrendData} margin={{ top: 10, right: 16, left: -20, bottom: 0 }} barGap={6}>
              <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" vertical={false} />
              <XAxis dataKey="month" tick={{ fontSize: 12, fill: '#64748B' }} axisLine={false} tickLine={false} />
              <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: '#64748B' }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={tooltipStyle} cursor={{ fill: '#F8FAFC' }} />
              <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: '12px' }} />
              <Bar dataKey="Registered" fill={C.blue} radius={[6, 6, 0, 0]} maxBarSize={22} />
              <Bar dataKey="Approved" fill={C.teal} radius={[6, 6, 0, 0]} maxBarSize={22} />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>
      )}

      {chartsToShow.includes('agreementTimeline') && (
        <ChartCard
          title="Agreement Renewal Timeline"
          subtitle="Upcoming partner agreement expirations by renewal window"
          metricBadge={`${agreements.length} agreements`}
        >
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={agreementTimelineData} margin={{ top: 10, right: 16, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" vertical={false} />
              <XAxis dataKey="window" tick={{ fontSize: 12, fill: '#64748B' }} axisLine={false} tickLine={false} />
              <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: '#64748B' }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={tooltipStyle} cursor={{ fill: '#F8FAFC' }} />
              <Bar dataKey="count" name="Agreements" radius={[8, 8, 0, 0]} maxBarSize={36}>
                {agreementTimelineData.map((entry) => (
                  <Cell key={entry.window} fill={entry.color} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>
      )}

      {chartsToShow.includes('lockStatus') && (
        <ChartCard
          title="Opportunity Lock Status"
          subtitle="Active protection windows, pending approvals, and expirations"
          metricBadge={`${opportunityLocks.length} locks`}
        >
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={lockStatusData}
              layout="vertical"
              margin={{ top: 6, right: 20, left: 10, bottom: 6 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" horizontal={false} />
              <XAxis type="number" allowDecimals={false} tick={{ fontSize: 12, fill: '#64748B' }} axisLine={false} tickLine={false} />
              <YAxis type="category" dataKey="status" tick={{ fontSize: 12, fill: '#475569' }} axisLine={false} tickLine={false} width={68} />
              <Tooltip contentStyle={tooltipStyle} cursor={{ fill: '#F8FAFC' }} />
              <Bar dataKey="count" name="Locks" radius={[0, 8, 8, 0]} barSize={24}>
                {lockStatusData.map((entry) => (
                  <Cell key={entry.status} fill={entry.color} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>
      )}
    </div>
  );
};
