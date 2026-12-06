import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  Building2,
  CheckCircle2,
  Database,
  Plus,
  RefreshCw,
  Search,
  ShieldCheck,
  UserCheck,
} from 'lucide-react';
import {
  AvatarInitials,
  Button,
  EmptyState,
  SegmentedTabs,
  SlideDrawer,
} from '../components/ui/SharedPrimitives';
import { StatusBadge } from '../components/ui/StatusBadge';
import { useApp } from '../context/AppContext';
import { zohoCrmService } from '../services/zohoCrmService';
import {
  CustomerRegistration,
  CustomerValidationStatus,
  OwnershipType,
  PartnerStatus,
  UserRole,
  ZohoCrmMatchResult,
} from '../types/domain';
import { formatDate, formatDateTime, normalizeDomain } from '../utils/formatters';

const INTERNAL_OWNERS = [
  'Vikram Mehta',
  'Meera Krishnan',
  'Siddharth Rao',
  'Elena Vance',
];

export const CustomersPage: React.FC = () => {
  const {
    currentUser,
    permissions,
    customers,
    allPartners,
    zohoCrmRecords,
    routeFilter,
    routeTab,
    registerCustomer,
    runCustomerCrmValidation,
    updateCustomerOwnership,
  } = useApp();

  const isPartnerRole = currentUser.role === UserRole.PARTNER;

  const [activeTab, setActiveTab] = useState<string>(routeTab || 'registry');
  const [search, setSearch] = useState(routeFilter.search ?? '');
  const [ownershipFilter, setOwnershipFilter] = useState<string>(
    routeFilter.ownershipType ?? 'ALL'
  );
  const [validationFilter, setValidationFilter] = useState<string>(
    routeFilter.validationStatus ?? 'ALL'
  );
  const [selectedId, setSelectedId] = useState<string | null>(null);

  // Ownership editor inside drawer
  const [editOwnership, setEditOwnership] = useState<OwnershipType>(OwnershipType.UNASSIGNED);
  const [editOwner, setEditOwner] = useState<string>('');
  const [editValidation, setEditValidation] = useState<CustomerValidationStatus>(
    CustomerValidationStatus.PENDING_CRM
  );

  // New Customer Registration form state
  const [formCompany, setFormCompany] = useState('');
  const [formDomain, setFormDomain] = useState('');
  const [formBizId, setFormBizId] = useState('');
  const [formIndustry, setFormIndustry] = useState('Financial Services');
  const [formRegion, setFormRegion] = useState('APAC');
  const [formContactName, setFormContactName] = useState('');
  const [formContactEmail, setFormContactEmail] = useState('');
  const [formPartnerId, setFormPartnerId] = useState(
    isPartnerRole ? currentUser.partnerId ?? '' : ''
  );
  const [formNotes, setFormNotes] = useState('');
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const [preCheckResult, setPreCheckResult] = useState<ZohoCrmMatchResult | null>(null);

  useEffect(() => {
    if (routeFilter.search) setSearch(routeFilter.search);
    if (routeFilter.ownershipType) setOwnershipFilter(routeFilter.ownershipType);
    if (routeFilter.validationStatus) setValidationFilter(routeFilter.validationStatus);
    if (routeTab) setActiveTab(routeTab);
  }, [routeFilter, routeTab]);

  const selectedCustomer = useMemo(
    () => customers.find((c) => c.id === selectedId) ?? null,
    [customers, selectedId]
  );

  useEffect(() => {
    if (selectedCustomer) {
      setEditOwnership(selectedCustomer.ownershipType);
      setEditOwner(selectedCustomer.internalAccountOwner || '');
      setEditValidation(selectedCustomer.validationStatus);
    }
  }, [selectedCustomer]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return customers.filter((c) => {
      if (ownershipFilter !== 'ALL' && c.ownershipType !== ownershipFilter) return false;
      if (validationFilter !== 'ALL' && c.validationStatus !== validationFilter) return false;
      if (
        q &&
        !c.companyName.toLowerCase().includes(q) &&
        !c.normalizedDomain.toLowerCase().includes(q) &&
        !c.id.toLowerCase().includes(q) &&
        !c.businessId.toLowerCase().includes(q) &&
        !(c.submittedByPartnerName || '').toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [customers, search, ownershipFilter, validationFilter]);

  const handlePreCheck = () => {
    const result = zohoCrmService.validateCustomer(zohoCrmRecords, {
      companyName: formCompany,
      domain: formDomain,
      businessId: formBizId,
    });
    setPreCheckResult(result);
  };

  const handleCreateCustomer = (e: React.FormEvent) => {
    e.preventDefault();
    const errs: Record<string, string> = {};
    if (!formCompany.trim()) errs.companyName = 'Customer company name is required.';
    if (!formDomain.trim() || !formDomain.includes('.'))
      errs.domain = 'Enter a valid corporate domain (e.g. acme.com).';
    if (!formBizId.trim()) errs.businessId = 'Business identifier (GSTIN / EIN / VAT) is required.';
    if (!formContactName.trim()) errs.contactName = 'Primary contact name is required.';
    if (!formContactEmail.trim() || !formContactEmail.includes('@'))
      errs.contactEmail = 'Valid contact email is required.';

    setFormErrors(errs);
    if (Object.keys(errs).length > 0) return;

    const created = registerCustomer({
      companyName: formCompany,
      domain: formDomain,
      businessId: formBizId,
      industry: formIndustry,
      region: formRegion,
      contactName: formContactName,
      contactEmail: formContactEmail,
      submittedByPartnerId: isPartnerRole ? currentUser.partnerId : formPartnerId || undefined,
      notes: formNotes,
    });

    setFormCompany('');
    setFormDomain('');
    setFormBizId('');
    setFormContactName('');
    setFormContactEmail('');
    setFormNotes('');
    setPreCheckResult(null);
    setActiveTab('registry');
    setSelectedId(created.id);
  };

  const handleSaveOwnership = (cust: CustomerRegistration) => {
    updateCustomerOwnership(cust.id, editOwnership, editOwner, editValidation);
  };

  const activePartnersList = useMemo(
    () => allPartners.filter((p) => p.status === PartnerStatus.ACTIVE || p.status === PartnerStatus.ONBOARDING),
    [allPartners]
  );

  return (
    <div className="space-y-5">
      {/* Top Bar with Simulated Zoho CRM transparency badge */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3">
          <SegmentedTabs
            activeTab={activeTab}
            onChange={setActiveTab}
            tabs={[
              { id: 'registry', label: 'Customer Registry', count: customers.length },
              ...(!isPartnerRole
                ? [
                    {
                      id: 'ownership',
                      label: 'Account Ownership',
                      count: customers.filter((c) => c.ownershipType === OwnershipType.UNASSIGNED).length,
                    },
                  ]
                : []),
              ...(permissions.registerCustomer
                ? [{ id: 'register', label: 'Register Customer' }]
                : []),
            ]}
          />
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-[9px] bg-[#CCFBF1]/80 border border-[#99F6E4] text-[#0F766E] text-xs font-semibold">
            <Database className="w-3.5 h-3.5" />
            {zohoCrmService.integrationLabel}
          </span>
        </div>

        {permissions.registerCustomer && activeTab !== 'register' && (
          <Button variant="primary" onClick={() => setActiveTab('register')}>
            <Plus className="w-4 h-4" />
            Register Customer
          </Button>
        )}
      </div>

      {/* Register Customer Tab */}
      {activeTab === 'register' && permissions.registerCustomer ? (
        <div className="bg-white rounded-[16px] border border-[#E2E8F0] p-6 max-w-4xl">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[#E2E8F0]">
            <div>
              <span className="text-xs font-semibold text-[#0D9488]">
                Centralized Customer Registration
              </span>
              <h2 className="font-display text-lg font-bold text-[#1E293B] mt-0.5">
                Register New Customer Account
              </h2>
              <p className="text-xs text-[#64748B] mt-0.5">
                Registrations are automatically checked against simulated Zoho CRM records to identify existing direct or partner accounts.
              </p>
            </div>
            <Button variant="ghost" size="sm" onClick={() => setActiveTab('registry')}>
              Cancel
            </Button>
          </div>

          <form onSubmit={handleCreateCustomer} className="mt-5 space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#1E293B] mb-1.5">
                  Customer Company Name <span className="text-[#EF4444]">*</span>
                </label>
                <input
                  type="text"
                  value={formCompany}
                  onChange={(e) => setFormCompany(e.target.value)}
                  placeholder="e.g. Quantum Grid Corp"
                  className="w-full px-3.5 py-2 text-sm border border-[#E2E8F0] rounded-[9px] focus:border-[#14B8A6] outline-none"
                />
                {formErrors.companyName && (
                  <p className="mt-1 text-xs text-[#EF4444]">{formErrors.companyName}</p>
                )}
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#1E293B] mb-1.5">
                  Corporate Domain <span className="text-[#EF4444]">*</span>
                </label>
                <input
                  type="text"
                  value={formDomain}
                  onChange={(e) => setFormDomain(e.target.value)}
                  placeholder="e.g. quantumgrid.io (try heliosfin.com to test conflict)"
                  className="w-full px-3.5 py-2 text-sm border border-[#E2E8F0] rounded-[9px] focus:border-[#14B8A6] outline-none"
                />
                {formDomain && (
                  <p className="mt-1 text-[11px] text-[#64748B]">
                    Normalized: <span className="font-mono">{normalizeDomain(formDomain)}</span>
                  </p>
                )}
                {formErrors.domain && (
                  <p className="mt-1 text-xs text-[#EF4444]">{formErrors.domain}</p>
                )}
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#1E293B] mb-1.5">
                  Business Identifier (GSTIN / EIN / VAT) <span className="text-[#EF4444]">*</span>
                </label>
                <input
                  type="text"
                  value={formBizId}
                  onChange={(e) => setFormBizId(e.target.value)}
                  placeholder="e.g. GSTIN29AABCQ9981K1Z4"
                  className="w-full px-3.5 py-2 text-sm border border-[#E2E8F0] rounded-[9px] focus:border-[#14B8A6] outline-none"
                />
                {formErrors.businessId && (
                  <p className="mt-1 text-xs text-[#EF4444]">{formErrors.businessId}</p>
                )}
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#1E293B] mb-1.5">Industry</label>
                <select
                  value={formIndustry}
                  onChange={(e) => setFormIndustry(e.target.value)}
                  className="w-full px-3.5 py-2 text-sm border border-[#E2E8F0] rounded-[9px] bg-white"
                >
                  <option>Financial Services</option>
                  <option>Life Sciences</option>
                  <option>Healthcare</option>
                  <option>Industrial Manufacturing</option>
                  <option>Retail &amp; E-Commerce</option>
                  <option>Energy &amp; Utilities</option>
                  <option>Telecommunications</option>
                  <option>Technology &amp; SaaS</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#1E293B] mb-1.5">
                  Customer Contact Name <span className="text-[#EF4444]">*</span>
                </label>
                <input
                  type="text"
                  value={formContactName}
                  onChange={(e) => setFormContactName(e.target.value)}
                  placeholder="e.g. Maya Sundaram"
                  className="w-full px-3.5 py-2 text-sm border border-[#E2E8F0] rounded-[9px] focus:border-[#14B8A6] outline-none"
                />
                {formErrors.contactName && (
                  <p className="mt-1 text-xs text-[#EF4444]">{formErrors.contactName}</p>
                )}
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#1E293B] mb-1.5">
                  Customer Work Email <span className="text-[#EF4444]">*</span>
                </label>
                <input
                  type="email"
                  value={formContactEmail}
                  onChange={(e) => setFormContactEmail(e.target.value)}
                  placeholder="maya@quantumgrid.io"
                  className="w-full px-3.5 py-2 text-sm border border-[#E2E8F0] rounded-[9px] focus:border-[#14B8A6] outline-none"
                />
                {formErrors.contactEmail && (
                  <p className="mt-1 text-xs text-[#EF4444]">{formErrors.contactEmail}</p>
                )}
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#1E293B] mb-1.5">Region</label>
                <select
                  value={formRegion}
                  onChange={(e) => setFormRegion(e.target.value)}
                  className="w-full px-3.5 py-2 text-sm border border-[#E2E8F0] rounded-[9px] bg-white"
                >
                  <option value="APAC">APAC</option>
                  <option value="EMEA">EMEA</option>
                  <option value="North America">North America</option>
                  <option value="Middle East">Middle East</option>
                </select>
              </div>

              {!isPartnerRole && (
                <div>
                  <label className="block text-xs font-semibold text-[#1E293B] mb-1.5">
                    Submitting Partner (Leave empty for Netlabs Direct)
                  </label>
                  <select
                    value={formPartnerId}
                    onChange={(e) => setFormPartnerId(e.target.value)}
                    className="w-full px-3.5 py-2 text-sm border border-[#E2E8F0] rounded-[9px] bg-white"
                  >
                    <option value="">Netlabs Direct Account (Internal)</option>
                    {activePartnersList.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.companyName} ({p.id})
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-[#1E293B] mb-1.5">
                  Registration Context / Notes
                </label>
                <textarea
                  rows={2}
                  value={formNotes}
                  onChange={(e) => setFormNotes(e.target.value)}
                  placeholder="Optional scope or engagement context..."
                  className="w-full px-3.5 py-2 text-sm border border-[#E2E8F0] rounded-[9px] focus:border-[#14B8A6] outline-none"
                />
              </div>
            </div>

            {/* Simulated Zoho CRM Pre-Check Box */}
            <div className="rounded-[12px] bg-[#F8F9FC] border border-[#E2E8F0] p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="text-xs font-bold text-[#1E293B]">
                    Zoho CRM - Simulated Integration Pre-Check
                  </p>
                  <p className="text-[11.5px] text-[#64748B]">
                    Preview existing direct or partner account matches before submitting registration.
                  </p>
                </div>
                <Button type="button" variant="secondary" size="sm" onClick={handlePreCheck}>
                  <Database className="w-3.5 h-3.5 text-[#0D9488]" />
                  Check Simulated Zoho CRM
                </Button>
              </div>

              {preCheckResult && (
                <div
                  className={`rounded-[10px] p-3 border text-xs ${
                    preCheckResult.matched
                      ? 'bg-[#FEF3C7]/70 border-[#FDE68A] text-[#92400E]'
                      : 'bg-[#DCFCE7]/70 border-[#BBF7D0] text-[#166534]'
                  }`}
                >
                  <p className="font-semibold">
                    {preCheckResult.matched
                      ? `Potential Match Detected (${preCheckResult.matchConfidence}) — ${preCheckResult.crmAccountType}`
                      : 'Net-New Customer — No Existing Match Found'}
                  </p>
                  <p className="mt-1">{preCheckResult.matchReason}</p>
                  {preCheckResult.crmAccountOwner && (
                    <p className="mt-1">
                      Simulated CRM Owner: <strong>{preCheckResult.crmAccountOwner}</strong>
                      {preCheckResult.crmMappedPartnerName
                        ? ` · Mapped Partner: ${preCheckResult.crmMappedPartnerName}`
                        : ''}
                    </p>
                  )}
                </div>
              )}
            </div>

            <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-[#E2E8F0]">
              <Button type="button" variant="secondary" onClick={() => setActiveTab('registry')}>
                Cancel
              </Button>
              <Button type="submit" variant="primary">
                Submit Customer Registration
              </Button>
            </div>
          </form>
        </div>
      ) : (
        <>
          {/* Filter Bar */}
          <div className="bg-white rounded-[14px] border border-[#E2E8F0] p-3.5 flex flex-wrap items-center gap-3">
            <div className="relative flex-1 min-w-[220px]">
              <Search className="w-4 h-4 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search customer, domain, business ID, or partner..."
                className="w-full pl-9 pr-3 py-1.5 text-sm bg-[#F8F9FC] border border-[#E2E8F0] rounded-[9px] focus:bg-white focus:border-[#14B8A6] outline-none"
              />
            </div>

            <select
              value={ownershipFilter}
              onChange={(e) => setOwnershipFilter(e.target.value)}
              aria-label="Filter by account ownership"
              className="px-3 py-1.5 text-sm bg-white border border-[#E2E8F0] rounded-[9px]"
            >
              <option value="ALL">All Ownership Types</option>
              {Object.values(OwnershipType).map((o) => (
                <option key={o} value={o}>
                  {o}
                </option>
              ))}
            </select>

            <select
              value={validationFilter}
              onChange={(e) => setValidationFilter(e.target.value)}
              aria-label="Filter by validation status"
              className="px-3 py-1.5 text-sm bg-white border border-[#E2E8F0] rounded-[9px]"
            >
              <option value="ALL">All Validation States</option>
              {Object.values(CustomerValidationStatus).map((v) => (
                <option key={v} value={v}>
                  {v}
                </option>
              ))}
            </select>

            {(search || ownershipFilter !== 'ALL' || validationFilter !== 'ALL') && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  setSearch('');
                  setOwnershipFilter('ALL');
                  setValidationFilter('ALL');
                }}
              >
                Reset
              </Button>
            )}
          </div>

          {/* Account Ownership Summary Strip when on Ownership Tab */}
          {activeTab === 'ownership' && (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
              <button
                type="button"
                onClick={() => setOwnershipFilter(OwnershipType.DIRECT)}
                className="text-left rounded-[14px] bg-[#E0E7FF]/75 border border-black/[0.04] p-4 cursor-pointer hover:shadow-xs transition-all"
              >
                <p className="text-xs font-semibold text-[#3730A3]">Direct Accounts</p>
                <p className="font-display text-2xl font-bold text-[#1E293B] mt-1 tabular-nums">
                  {customers.filter((c) => c.ownershipType === OwnershipType.DIRECT).length}
                </p>
              </button>
              <button
                type="button"
                onClick={() => setOwnershipFilter(OwnershipType.PARTNER)}
                className="text-left rounded-[14px] bg-[#CCFBF1]/75 border border-black/[0.04] p-4 cursor-pointer hover:shadow-xs transition-all"
              >
                <p className="text-xs font-semibold text-[#0F766E]">Partner Accounts</p>
                <p className="font-display text-2xl font-bold text-[#1E293B] mt-1 tabular-nums">
                  {customers.filter((c) => c.ownershipType === OwnershipType.PARTNER).length}
                </p>
              </button>
              <button
                type="button"
                onClick={() => setOwnershipFilter(OwnershipType.UNASSIGNED)}
                className="text-left rounded-[14px] bg-[#FFF1E6]/85 border border-black/[0.04] p-4 cursor-pointer hover:shadow-xs transition-all"
              >
                <p className="text-xs font-semibold text-[#C2410C]">Unassigned Ownership</p>
                <p className="font-display text-2xl font-bold text-[#1E293B] mt-1 tabular-nums">
                  {customers.filter((c) => c.ownershipType === OwnershipType.UNASSIGNED).length}
                </p>
              </button>
            </div>
          )}

          {/* Customer Table */}
          {filtered.length === 0 ? (
            <EmptyState
              icon={Building2}
              title="No matching customers"
              description="Adjust your filters or register a new customer account."
            />
          ) : (
            <div className="bg-white rounded-[16px] border border-[#E2E8F0] overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-[#E2E8F0] bg-[#F8F9FC]/70 text-[12px] font-semibold text-[#64748B]">
                      <th className="py-3 px-4">Customer Organization</th>
                      <th className="py-3 px-4">Ownership</th>
                      <th className="py-3 px-4">Internal Owner / Partner</th>
                      <th className="py-3 px-4">CRM Validation</th>
                      <th className="py-3 px-4 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-sm">
                    {filtered.map((c) => (
                      <tr
                        key={c.id}
                        onClick={() => setSelectedId(c.id)}
                        className="hover:bg-[#F8F9FC] transition-colors cursor-pointer"
                      >
                        <td className="py-3.5 px-4">
                          <div className="flex items-center gap-3">
                            <AvatarInitials name={c.companyName} tone="teal" />
                            <div className="min-w-0">
                              <p className="font-semibold text-[#1E293B] truncate">
                                {c.companyName}
                              </p>
                              <p className="text-xs text-[#64748B] truncate">
                                <span className="font-mono">{c.normalizedDomain}</span> · {c.industry}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="py-3.5 px-4">
                          <StatusBadge status={c.ownershipType} />
                        </td>
                        <td className="py-3.5 px-4">
                          <p className="text-[13px] font-medium text-[#1E293B]">
                            {c.internalAccountOwner || 'Unassigned Owner'}
                          </p>
                          <p className="text-xs text-[#64748B] truncate">
                            {c.submittedByPartnerName || 'Direct Internal Entry'}
                          </p>
                        </td>
                        <td className="py-3.5 px-4">
                          <StatusBadge status={c.validationStatus} />
                        </td>
                        <td className="py-3.5 px-4 text-right">
                          <Button
                            variant="secondary"
                            size="sm"
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelectedId(c.id);
                            }}
                          >
                            Inspect
                          </Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </>
      )}

      {/* Customer Detail & Simulated Zoho CRM Validation Drawer */}
      <SlideDrawer
        open={Boolean(selectedCustomer)}
        onClose={() => setSelectedId(null)}
        title={selectedCustomer?.companyName || ''}
        subtitle={
          selectedCustomer
            ? `${selectedCustomer.id} · ${selectedCustomer.normalizedDomain} · ${selectedCustomer.region}`
            : ''
        }
        headerExtra={
          selectedCustomer ? <StatusBadge status={selectedCustomer.validationStatus} /> : null
        }
      >
        {selectedCustomer && (
          <div className="space-y-5">
            <div className="grid grid-cols-2 gap-4 rounded-[12px] bg-[#F8F9FC] border border-[#E2E8F0] p-4 text-sm">
              <div>
                <p className="text-xs text-[#64748B]">Normalized Domain</p>
                <p className="font-mono text-xs font-semibold text-[#1E293B] mt-1">
                  {selectedCustomer.normalizedDomain}
                </p>
              </div>
              <div>
                <p className="text-xs text-[#64748B]">Business Identifier</p>
                <p className="font-mono text-xs font-semibold text-[#1E293B] mt-1">
                  {selectedCustomer.businessId}
                </p>
              </div>
              <div>
                <p className="text-xs text-[#64748B]">Primary Contact</p>
                <p className="font-medium text-[#1E293B] mt-0.5">{selectedCustomer.contactName}</p>
                <p className="text-xs text-[#64748B]">{selectedCustomer.contactEmail}</p>
              </div>
              <div>
                <p className="text-xs text-[#64748B]">Registered Date</p>
                <p className="font-medium text-[#1E293B] mt-0.5 tabular-nums">
                  {formatDate(selectedCustomer.registeredAt)}
                </p>
              </div>
              <div className="col-span-2">
                <p className="text-xs text-[#64748B]">Submitting Source</p>
                <p className="font-medium text-[#1E293B] mt-0.5">
                  {selectedCustomer.submittedByPartnerName
                    ? `${selectedCustomer.submittedByPartnerName} (${selectedCustomer.submittedByPartnerId})`
                    : 'Netlabs Direct Sales'}
                </p>
              </div>
            </div>

            {/* Simulated Zoho CRM Validation Card */}
            <div className="rounded-[14px] border border-[#99F6E4] bg-[#CCFBF1]/30 p-4 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Database className="w-4 h-4 text-[#0F766E]" />
                  <h4 className="font-display text-sm font-bold text-[#1E293B]">
                    Zoho CRM - Simulated Integration
                  </h4>
                </div>
                {permissions.validateCustomers && (
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => runCustomerCrmValidation(selectedCustomer.id)}
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                    Run CRM Check
                  </Button>
                )}
              </div>

              {selectedCustomer.crmValidation ? (
                <div className="space-y-2 text-xs text-[#1E293B]">
                  <div className="flex items-center gap-2">
                    {selectedCustomer.crmValidation.matched ? (
                      <AlertTriangle className="w-4 h-4 text-[#D97706] shrink-0" />
                    ) : (
                      <CheckCircle2 className="w-4 h-4 text-[#16A34A] shrink-0" />
                    )}
                    <span className="font-semibold">
                      {selectedCustomer.crmValidation.matched
                        ? `${selectedCustomer.crmValidation.matchConfidence} Match: ${selectedCustomer.crmValidation.crmAccountType}`
                        : 'No Existing Match (Net-New Customer)'}
                    </span>
                  </div>
                  <p className="text-[#475569]">{selectedCustomer.crmValidation.matchReason}</p>
                  {selectedCustomer.crmValidation.crmRecordId && (
                    <div className="grid grid-cols-2 gap-2 pt-2 border-t border-[#99F6E4]/60">
                      <div>
                        <span className="text-[#64748B]">Simulated CRM ID:</span>{' '}
                        <span className="font-mono font-semibold">
                          {selectedCustomer.crmValidation.crmRecordId}
                        </span>
                      </div>
                      <div>
                        <span className="text-[#64748B]">CRM Owner:</span>{' '}
                        <span className="font-semibold">
                          {selectedCustomer.crmValidation.crmAccountOwner || 'None'}
                        </span>
                      </div>
                      {selectedCustomer.crmValidation.crmMappedPartnerName && (
                        <div className="col-span-2">
                          <span className="text-[#64748B]">CRM Partner Mapping:</span>{' '}
                          <span className="font-semibold">
                            {selectedCustomer.crmValidation.crmMappedPartnerName} (
                            {selectedCustomer.crmValidation.crmMappedPartnerId})
                          </span>
                        </div>
                      )}
                    </div>
                  )}
                  <p className="text-[11px] text-[#64748B]">
                    Checked {formatDateTime(selectedCustomer.crmValidation.checkedAt)} · Simulated
                    lookup only (no live Zoho credentials used).
                  </p>
                </div>
              ) : (
                <p className="text-xs text-[#475569]">
                  Simulated Zoho CRM check has not been executed for this customer record yet.
                </p>
              )}
            </div>

            {/* Internal Account Ownership Mapping (Sales Manager only) */}
            {permissions.manageAccountOwnership ? (
              <div className="rounded-[14px] border border-[#E2E8F0] p-4 space-y-3.5">
                <div className="flex items-center gap-2">
                  <UserCheck className="w-4 h-4 text-[#7C3AED]" />
                  <h4 className="font-display text-sm font-bold text-[#1E293B]">
                    Account Ownership &amp; Validation Decision
                  </h4>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-[#1E293B] mb-1">
                      Account Ownership Type
                    </label>
                    <select
                      value={editOwnership}
                      onChange={(e) => setEditOwnership(e.target.value as OwnershipType)}
                      className="w-full px-3 py-2 text-sm border border-[#E2E8F0] rounded-[9px] bg-white"
                    >
                      {Object.values(OwnershipType).map((o) => (
                        <option key={o} value={o}>
                          {o}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#1E293B] mb-1">
                      Internal Account Owner
                    </label>
                    <select
                      value={editOwner}
                      onChange={(e) => setEditOwner(e.target.value)}
                      className="w-full px-3 py-2 text-sm border border-[#E2E8F0] rounded-[9px] bg-white"
                    >
                      <option value="">Unassigned</option>
                      {INTERNAL_OWNERS.map((owner) => (
                        <option key={owner} value={owner}>
                          {owner}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-semibold text-[#1E293B] mb-1">
                      Validation Status
                    </label>
                    <select
                      value={editValidation}
                      onChange={(e) =>
                        setEditValidation(e.target.value as CustomerValidationStatus)
                      }
                      className="w-full px-3 py-2 text-sm border border-[#E2E8F0] rounded-[9px] bg-white"
                    >
                      {Object.values(CustomerValidationStatus).map((v) => (
                        <option key={v} value={v}>
                          {v}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
                <Button
                  variant="primary"
                  size="sm"
                  onClick={() => handleSaveOwnership(selectedCustomer)}
                >
                  Save Ownership &amp; Validation
                </Button>
              </div>
            ) : (
              <div className="rounded-[12px] bg-[#F8F9FC] border border-[#E2E8F0] p-3.5 flex items-center gap-2.5 text-xs text-[#64748B]">
                <ShieldCheck className="w-4 h-4 text-[#0D9488] shrink-0" />
                <span>
                  CRM validation and internal account ownership mapping are managed by Sales / Account Managers.
                </span>
              </div>
            )}
          </div>
        )}
      </SlideDrawer>
    </div>
  );
};
