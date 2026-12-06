import React, { useMemo } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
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
  children: React.ReactNode;
}

const ChartCard: React.FC<ChartCardProps> = ({ title, subtitle, children }) => (
  <div className="bg-white rounded-[16px] border border-[#E2E8F0] p-5 flex flex-col">
    <div className="mb-4">
      <h3 className="font-display text-[14.5px] font-bold text-[#1E293B]">{title}</h3>
      <p className="text-xs text-[#64748B] mt-0.5">{subtitle}</p>
    </div>
    <div className="h-[220px] w-full">{children}</div>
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
  // 1. Partner Lifecycle Distribution
  const partnerLifecycleData = useMemo(
    () => [
      {
        name: PartnerStatus.ACTIVE,
        value: partners.filter((p) => p.status === PartnerStatus.ACTIVE).length,
        color: C.green,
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
        color: C.rose,
      },
      {
        name: PartnerStatus.INACTIVE,
        value: partners.filter((p) => p.status === PartnerStatus.INACTIVE).length,
        color: C.slate,
      },
    ],
    [partners]
  );

  // 2. Partner Onboarding Trend (last 6 months reconciled against actual registeredAt & activatedAt)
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

  // 4. Customer Registration Trend (last 6 months reconciled against registeredAt & validatedAt)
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

  // 5. Agreement Renewal Timeline (bucketed by actual days remaining)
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
      { window: 'Expired', count: expired, color: C.rose },
      { window: '0–30d', count: within30, color: C.orange },
      { window: '31–60d', count: within60, color: C.blue },
      { window: '61–90d', count: within90, color: C.violet },
      { window: '90d+', count: beyond90, color: C.green },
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
        color: C.rose,
      },
    ],
    [opportunityLocks]
  );

  const tooltipStyle = {
    backgroundColor: '#FFFFFF',
    borderColor: '#E2E8F0',
    borderRadius: '10px',
    boxShadow: '0 4px 16px rgba(15, 23, 42, 0.08)',
    fontSize: '12px',
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
      {chartsToShow.includes('partnerLifecycle') && (
        <ChartCard
          title="Partner Lifecycle Distribution"
          subtitle="Current breakdown across onboarding and activation states"
        >
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={partnerLifecycleData}
                dataKey="value"
                nameKey="name"
                cx="42%"
                cy="50%"
                innerRadius={56}
                outerRadius={84}
                paddingAngle={3}
                stroke="none"
              >
                {partnerLifecycleData.map((entry) => (
                  <Cell key={entry.name} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip contentStyle={tooltipStyle} />
              <Legend
                layout="vertical"
                verticalAlign="middle"
                align="right"
                iconType="circle"
                iconSize={8}
                wrapperStyle={{ fontSize: '12px', color: '#475569' }}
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
            <LineChart data={partnerTrendData} margin={{ top: 10, right: 16, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" vertical={false} />
              <XAxis dataKey="month" tick={{ fontSize: 12, fill: '#64748B' }} axisLine={false} tickLine={false} />
              <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: '#64748B' }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={tooltipStyle} />
              <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: '12px' }} />
              <Line
                type="monotone"
                dataKey="Registrations"
                stroke={C.violet}
                strokeWidth={2.5}
                dot={{ r: 3.5, fill: C.violet }}
                activeDot={{ r: 5 }}
              />
              <Line
                type="monotone"
                dataKey="Activations"
                stroke={C.green}
                strokeWidth={2.5}
                dot={{ r: 3.5, fill: C.green }}
                activeDot={{ r: 5 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </ChartCard>
      )}

      {chartsToShow.includes('customerOwnership') && (
        <ChartCard
          title="Customer Ownership Distribution"
          subtitle="Direct accounts, partner-managed accounts, and unassigned queue"
        >
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={customerOwnershipData}
                dataKey="value"
                nameKey="name"
                cx="42%"
                cy="50%"
                innerRadius={56}
                outerRadius={84}
                paddingAngle={3}
                stroke="none"
              >
                {customerOwnershipData.map((entry) => (
                  <Cell key={entry.name} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip contentStyle={tooltipStyle} />
              <Legend
                layout="vertical"
                verticalAlign="middle"
                align="right"
                iconType="circle"
                iconSize={8}
                wrapperStyle={{ fontSize: '12px', color: '#475569' }}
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
            <BarChart data={customerTrendData} margin={{ top: 10, right: 16, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" vertical={false} />
              <XAxis dataKey="month" tick={{ fontSize: 12, fill: '#64748B' }} axisLine={false} tickLine={false} />
              <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: '#64748B' }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={tooltipStyle} />
              <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: '12px' }} />
              <Bar dataKey="Registered" fill={C.blue} radius={[6, 6, 0, 0]} maxBarSize={24} />
              <Bar dataKey="Approved" fill={C.teal} radius={[6, 6, 0, 0]} maxBarSize={24} />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>
      )}

      {chartsToShow.includes('agreementTimeline') && (
        <ChartCard
          title="Agreement Renewal Timeline"
          subtitle="Upcoming partner agreement expirations by renewal window"
        >
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={agreementTimelineData} margin={{ top: 10, right: 16, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" vertical={false} />
              <XAxis dataKey="window" tick={{ fontSize: 12, fill: '#64748B' }} axisLine={false} tickLine={false} />
              <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: '#64748B' }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={tooltipStyle} />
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
              <Tooltip contentStyle={tooltipStyle} />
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
