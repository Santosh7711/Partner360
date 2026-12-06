import React, { useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  Database,
  History,
  Lock,
  Search,
  ShieldAlert,
  ShieldCheck,
  Users,
} from 'lucide-react';
import {
  AvatarInitials,
  Button,
  SegmentedTabs,
} from '../components/ui/SharedPrimitives';
import { StatusBadge } from '../components/ui/StatusBadge';
import { FEATURE_FLAGS } from '../config/features';
import { ROLE_DESCRIPTIONS, ROLE_LABELS } from '../config/roles';
import { useApp } from '../context/AppContext';
import { DEFERRED_MODULES } from '../modules/deferred/futureModules';
import { zohoCrmService } from '../services/zohoCrmService';
import { RolePermissionSet, UserRole, ZohoCrmMatchResult } from '../types/domain';
import { formatDateTime } from '../utils/formatters';

const PERMISSION_ROWS: { key: keyof RolePermissionSet; label: string; approval?: boolean }[] = [
  { key: 'viewPartners', label: 'View Partner Directory' },
  { key: 'registerPartner', label: 'Register New Partners' },
  { key: 'reviewOnboarding', label: 'Review Onboarding & Documents' },
  { key: 'activatePartner', label: 'Activate / Suspend Partners', approval: true },
  { key: 'viewAgreements', label: 'View Agreements' },
  { key: 'manageAgreements', label: 'Initiate & Complete Renewals' },
  { key: 'viewCustomers', label: 'View Customer Registry' },
  { key: 'registerCustomer', label: 'Register New Customers' },
  { key: 'validateCustomers', label: 'Run Simulated Zoho CRM Validation' },
  { key: 'manageAccountOwnership', label: 'Map Internal Account Ownership' },
  { key: 'viewOpportunityLocks', label: 'View Opportunity Locks' },
  { key: 'approveOpportunityLock', label: 'Approve / Release Opportunity Locks', approval: true },
  { key: 'viewConflicts', label: 'View Ownership Conflicts' },
  { key: 'resolveConflicts', label: 'Adjudicate & Resolve Conflicts', approval: true },
  { key: 'viewSettings', label: 'Access System Settings' },
];

const PHASE_1_MODULES = [
  { key: 'partnerManagement', name: 'Partner Onboarding & Lifecycle Management' },
  { key: 'agreementManagement', name: 'Partner Agreement Management & Renewals' },
  { key: 'customerManagement', name: 'Centralized Customer Registration & CRM Check' },
  { key: 'accountOwnership', name: 'Internal Account Ownership Mapping' },
  { key: 'opportunityProtection', name: 'Opportunity Lock-In Protection' },
  { key: 'conflictResolution', name: 'Ownership Conflict Identification & Resolution' },
  { key: 'intelligentInsights', name: 'Partner360 Rule-Based Intelligence' },
  { key: 'notifications', name: 'Phase 1 Operational Notifications' },
  { key: 'settings', name: 'System Configuration & Audit History' },
];

export const SettingsPage: React.FC = () => {
  const {
    allUsers,
    rolePermissions,
    zohoCrmRecords,
    auditLogs,
    routeTab,
    updateRolePermission,
    toggleUserActive,
  } = useApp();

  const [activeTab, setActiveTab] = useState<string>(routeTab || 'users');
  const [auditSearch, setAuditSearch] = useState('');

  // Simulated Zoho CRM tester state
  const [testCompany, setTestCompany] = useState('Helios Financial Holdings');
  const [testDomain, setTestDomain] = useState('heliosfin.com');
  const [testBizId, setTestBizId] = useState('');
  const [testResult, setTestResult] = useState<ZohoCrmMatchResult | null>(null);

  useEffect(() => {
    if (routeTab) setActiveTab(routeTab);
  }, [routeTab]);

  const filteredAudit = useMemo(() => {
    const q = auditSearch.trim().toLowerCase();
    if (!q) return auditLogs;
    return auditLogs.filter(
      (a) =>
        a.actorName.toLowerCase().includes(q) ||
        a.module.toLowerCase().includes(q) ||
        a.action.toLowerCase().includes(q) ||
        a.entityId.toLowerCase().includes(q) ||
        a.summary.toLowerCase().includes(q)
    );
  }, [auditLogs, auditSearch]);

  const runCrmTest = (e: React.FormEvent) => {
    e.preventDefault();
    setTestResult(
      zohoCrmService.validateCustomer(zohoCrmRecords, {
        companyName: testCompany,
        domain: testDomain,
        businessId: testBizId,
      })
    );
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <SegmentedTabs
          activeTab={activeTab}
          onChange={setActiveTab}
          tabs={[
            { id: 'users', label: 'Users & Roles', count: allUsers.length },
            { id: 'permissions', label: 'Permissions Matrix' },
            { id: 'integrations', label: 'Integrations' },
            { id: 'scope', label: 'Module Scope' },
            { id: 'audit', label: 'Audit History', count: auditLogs.length },
          ]}
        />
      </div>

      {/* 1. Users & Roles */}
      {activeTab === 'users' && (
        <div className="bg-white rounded-[16px] border border-[#E2E8F0] overflow-hidden">
          <div className="px-5 py-4 border-b border-[#E2E8F0]">
            <h2 className="font-display text-base font-bold text-[#1E293B]">
              Demo Users &amp; Simplified Role Groups
            </h2>
            <p className="text-xs text-[#64748B] mt-0.5">
              Browser-based demonstration accounts persisted in LocalStorage (not production authentication).
            </p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#E2E8F0] bg-[#F8F9FC]/70 text-[12px] font-semibold text-[#64748B]">
                  <th className="py-3 px-4">User</th>
                  <th className="py-3 px-4">Role Group</th>
                  <th className="py-3 px-4">Scope / Department</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {allUsers.map((u) => (
                  <tr key={u.id} className="hover:bg-[#F8F9FC]">
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-3">
                        <AvatarInitials name={u.name} tone="violet" size="sm" />
                        <div>
                          <p className="font-semibold text-[#1E293B]">{u.name}</p>
                          <p className="text-xs text-[#64748B]">{u.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="py-3.5 px-4">
                      <p className="text-[13px] font-semibold text-[#7C3AED]">
                        {ROLE_LABELS[u.role]}
                      </p>
                      <p className="text-xs text-[#64748B]">{u.title}</p>
                    </td>
                    <td className="py-3.5 px-4 text-xs text-[#475569]">
                      <p>{u.department}</p>
                      {u.partnerId && (
                        <p className="font-mono text-[11px] text-[#64748B]">
                          Isolated to {u.partnerId}
                        </p>
                      )}
                    </td>
                    <td className="py-3.5 px-4">
                      <StatusBadge status={u.active ? 'Active' : 'Inactive'} />
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <Button
                        variant="secondary"
                        size="sm"
                        onClick={() => toggleUserActive(u.id)}
                      >
                        {u.active ? 'Deactivate' : 'Activate'}
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* 2. Permissions Matrix */}
      {activeTab === 'permissions' && (
        <div className="space-y-4">
          <div className="rounded-[12px] bg-[#DBEAFE]/60 border border-[#BFDBFE] p-4 flex items-start gap-2.5 text-xs text-[#1E40AF]">
            <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" />
            <span>
              Governance Guardrail: Business approval authorities (Partner Activation, Opportunity Lock Approval, and Conflict Resolution) cannot be assigned to System Administrators.
            </span>
          </div>

          <div className="bg-white rounded-[16px] border border-[#E2E8F0] overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-[#E2E8F0] bg-[#F8F9FC]/70 text-[12px] font-semibold text-[#64748B]">
                    <th className="py-3 px-4 min-w-[230px]">Capability</th>
                    {Object.values(UserRole).map((role) => (
                      <th key={role} className="py-3 px-3 text-center whitespace-nowrap">
                        {ROLE_LABELS[role]}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs">
                  {PERMISSION_ROWS.map((row) => (
                    <tr key={row.key} className="hover:bg-[#F8F9FC]">
                      <td className="py-3 px-4 font-medium text-[#1E293B]">
                        {row.label}
                        {row.approval && (
                          <span className="ml-1.5 text-[10.5px] text-[#7C3AED] font-semibold">
                            (Approval)
                          </span>
                        )}
                      </td>
                      {Object.values(UserRole).map((role) => {
                        const enabled = rolePermissions[role]?.[row.key] ?? false;
                        const lockedForAdmin = role === UserRole.SYSTEM_ADMIN && row.approval;
                        return (
                          <td key={role} className="py-3 px-3 text-center">
                            <input
                              type="checkbox"
                              checked={enabled}
                              disabled={lockedForAdmin}
                              onChange={(e) =>
                                updateRolePermission(role, row.key, e.target.checked)
                              }
                              aria-label={`${row.label} for ${ROLE_LABELS[role]}`}
                              className="w-4 h-4 accent-[#7C3AED] rounded cursor-pointer disabled:cursor-not-allowed disabled:opacity-40"
                            />
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {Object.values(UserRole).map((role) => (
              <div key={role} className="bg-white rounded-[12px] border border-[#E2E8F0] p-4">
                <div className="flex items-center gap-2 text-sm font-bold text-[#1E293B]">
                  <Users className="w-4 h-4 text-[#7C3AED]" />
                  <span>{ROLE_LABELS[role]}</span>
                </div>
                <p className="text-xs text-[#64748B] mt-1.5 leading-relaxed">
                  {ROLE_DESCRIPTIONS[role]}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 3. Simulated Zoho CRM Integration */}
      {activeTab === 'integrations' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className="lg:col-span-5 bg-white rounded-[16px] border border-[#E2E8F0] p-5 space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#CCFBF1] text-[#0F766E] flex items-center justify-center">
                  <Database className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-display text-base font-bold text-[#1E293B]">
                    {zohoCrmService.integrationLabel}
                  </h3>
                  <p className="text-xs text-[#64748B]">
                    Mock directory ({zohoCrmRecords.length} simulated accounts loaded)
                  </p>
                </div>
              </div>
              <StatusBadge status="Active" />
            </div>

            <p className="text-xs text-[#475569] leading-relaxed">
              This integration interface prepares company name, normalized domain, and business identifier lookups against simulated Zoho CRM records. No real Zoho credentials are requested or stored, and actual external CRM validation is not performed in Phase 1 demo mode.
            </p>

            <div className="rounded-[12px] bg-[#F8F9FC] border border-[#E2E8F0] p-3.5 space-y-1.5 text-xs">
              <p className="font-semibold text-[#1E293B]">Supported Service Interface Methods</p>
              <ul className="text-[#64748B] space-y-1 list-disc list-inside">
                <li>Search customer by company name</li>
                <li>Search by normalized corporate domain</li>
                <li>Search by business identifier (GSTIN / EIN / VAT)</li>
                <li>Retrieve simulated CRM account owner &amp; partner mapping</li>
                <li>Return potential matching accounts for conflict detection</li>
              </ul>
            </div>
          </div>

          <div className="lg:col-span-7 bg-white rounded-[16px] border border-[#E2E8F0] p-5 space-y-4">
            <div>
              <h3 className="font-display text-base font-bold text-[#1E293B]">
                Test Simulated Zoho CRM Lookup
              </h3>
              <p className="text-xs text-[#64748B] mt-0.5">
                Query mock Zoho CRM records (e.g. heliosfin.com, meridianbiolabs.io, kestrelmfg.co).
              </p>
            </div>

            <form onSubmit={runCrmTest} className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <input
                type="text"
                value={testCompany}
                onChange={(e) => setTestCompany(e.target.value)}
                placeholder="Company name"
                className="px-3 py-2 text-sm border border-[#E2E8F0] rounded-[9px]"
              />
              <input
                type="text"
                value={testDomain}
                onChange={(e) => setTestDomain(e.target.value)}
                placeholder="Normalized domain"
                className="px-3 py-2 text-sm border border-[#E2E8F0] rounded-[9px]"
              />
              <input
                type="text"
                value={testBizId}
                onChange={(e) => setTestBizId(e.target.value)}
                placeholder="Business ID (optional)"
                className="px-3 py-2 text-sm border border-[#E2E8F0] rounded-[9px]"
              />
              <div className="sm:col-span-3">
                <Button type="submit" variant="primary" size="sm">
                  Run Simulated Lookup
                </Button>
              </div>
            </form>

            {testResult && (
              <div className="rounded-[12px] bg-[#F8F9FC] border border-[#E2E8F0] p-4 text-xs space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-[#1E293B]">
                    Result: {testResult.matched ? `${testResult.matchConfidence} Match` : 'No Match'}
                  </span>
                  <span className="text-[#0F766E] font-semibold">Zoho CRM - Simulated Integration</span>
                </div>
                <p className="text-[#475569]">{testResult.matchReason}</p>
                {testResult.crmRecordId && (
                  <p className="text-[#1E293B]">
                    Record: <span className="font-mono font-semibold">{testResult.crmRecordId}</span> · Type:{' '}
                    <strong>{testResult.crmAccountType}</strong> · Owner:{' '}
                    <strong>{testResult.crmAccountOwner}</strong>
                    {testResult.crmMappedPartnerName
                      ? ` · Partner: ${testResult.crmMappedPartnerName}`
                      : ''}
                  </p>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {/* 4. Phase 1 vs Deferred Module Scope */}
      {activeTab === 'scope' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <div className="bg-white rounded-[16px] border border-[#E2E8F0] p-5 space-y-3">
            <div className="flex items-center gap-2 text-[#15803D]">
              <CheckCircle2 className="w-5 h-5" />
              <h3 className="font-display text-base font-bold text-[#1E293B]">
                Enabled Phase 1 Modules
              </h3>
            </div>
            <ul className="divide-y divide-slate-100">
              {PHASE_1_MODULES.map((m) => (
                <li key={m.key} className="py-2.5 flex items-center justify-between gap-2 text-sm">
                  <div>
                    <p className="font-medium text-[#1E293B]">{m.name}</p>
                    <p className="font-mono text-[11px] text-[#64748B]">{m.key}</p>
                  </div>
                  <StatusBadge
                    status={FEATURE_FLAGS[m.key as keyof typeof FEATURE_FLAGS] ? 'Active' : 'Inactive'}
                  />
                </li>
              ))}
            </ul>
          </div>

          <div className="bg-white rounded-[16px] border border-[#E2E8F0] p-5 space-y-3">
            <div className="flex items-center gap-2 text-[#64748B]">
              <Lock className="w-5 h-5" />
              <h3 className="font-display text-base font-bold text-[#1E293B]">
                Deferred / Disabled Future Modules
              </h3>
            </div>
            <p className="text-xs text-[#64748B]">
              Preserved in feature configuration for incremental releases, completely inaccessible via navigation, global search, dashboard shortcuts, and direct URLs.
            </p>
            <ul className="divide-y divide-slate-100 max-h-[420px] overflow-y-auto">
              {DEFERRED_MODULES.map((m) => (
                <li key={m.featureKey} className="py-2.5 flex items-start justify-between gap-3 text-xs">
                  <div>
                    <p className="font-semibold text-[#1E293B]">{m.name}</p>
                    <p className="text-[#64748B] mt-0.5">{m.reason}</p>
                  </div>
                  <span className="font-medium text-slate-500 whitespace-nowrap shrink-0">
                    {m.plannedRelease}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}

      {/* 5. Audit History */}
      {activeTab === 'audit' && (
        <div className="bg-white rounded-[16px] border border-[#E2E8F0] overflow-hidden">
          <div className="p-4 border-b border-[#E2E8F0] flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <History className="w-4 h-4 text-[#7C3AED]" />
              <h3 className="font-display text-base font-bold text-[#1E293B]">
                Audit Trail ({filteredAudit.length})
              </h3>
            </div>
            <div className="relative w-full sm:w-72">
              <Search className="w-4 h-4 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                value={auditSearch}
                onChange={(e) => setAuditSearch(e.target.value)}
                placeholder="Filter by actor, module, entity ID..."
                className="w-full pl-9 pr-3 py-1.5 text-xs bg-[#F8F9FC] border border-[#E2E8F0] rounded-[9px] outline-none focus:bg-white focus:border-[#7C3AED]"
              />
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#E2E8F0] bg-[#F8F9FC]/70 text-[12px] font-semibold text-[#64748B]">
                  <th className="py-3 px-4">Timestamp</th>
                  <th className="py-3 px-4">Actor &amp; Role</th>
                  <th className="py-3 px-4">Module &amp; Action</th>
                  <th className="py-3 px-4">Entity</th>
                  <th className="py-3 px-4">Summary</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {filteredAudit.map((entry) => (
                  <tr key={entry.id} className="hover:bg-[#F8F9FC]">
                    <td className="py-3 px-4 text-[#64748B] tabular-nums whitespace-nowrap">
                      {formatDateTime(entry.timestamp)}
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap">
                      <p className="font-semibold text-[#1E293B]">{entry.actorName}</p>
                      <p className="text-[11px] text-[#64748B]">{ROLE_LABELS[entry.actorRole]}</p>
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap">
                      <p className="font-semibold text-[#1E293B]">{entry.action}</p>
                      <p className="text-[11px] text-[#64748B]">{entry.module}</p>
                    </td>
                    <td className="py-3 px-4 font-mono font-semibold text-[#7C3AED] whitespace-nowrap">
                      {entry.entityId}
                    </td>
                    <td className="py-3 px-4 text-[#475569]">{entry.summary}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Footer note */}
      <div className="flex items-center gap-2 text-xs text-[#64748B]">
        <ShieldCheck className="w-4 h-4 text-[#7C3AED]" />
        <span>All system settings and audit events persist locally in your browser session.</span>
      </div>
    </div>
  );
};
