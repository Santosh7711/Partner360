import React, { useEffect, useMemo, useState } from 'react';
import {
  Check,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  FileText,
  FileUp,
  Handshake,
  History,
  Plus,
  Search,
  ShieldCheck,
  XCircle,
} from 'lucide-react';
import { PartnerOnboardingWizard } from '../components/partners/PartnerOnboardingWizard';
import {
  AvatarInitials,
  Button,
  ConfirmModal,
  EmptyState,
  SegmentedTabs,
  SlideDrawer,
} from '../components/ui/SharedPrimitives';
import { StatusBadge } from '../components/ui/StatusBadge';
import { useApp } from '../context/AppContext';
import { DocumentStatus, Partner, PartnerStatus, UserRole } from '../types/domain';
import {
  calculateChecklistProgress,
  formatDate,
  formatDateTime,
} from '../utils/formatters';

const PAGE_SIZE = 7;

export const PartnersPage: React.FC = () => {
  const {
    currentUser,
    permissions,
    partners,
    agreements,
    routeFilter,
    routeTab,
    toggleChecklistItem,
    uploadPartnerDocument,
    verifyPartnerDocument,
    updatePartnerStatus,
  } = useApp();

  const isPartnerRole = currentUser.role === UserRole.PARTNER;

  const [activeTab, setActiveTab] = useState<string>(
    routeTab || (isPartnerRole ? 'checklist' : 'directory')
  );
  const [search, setSearch] = useState(routeFilter.search ?? '');
  const [statusFilter, setStatusFilter] = useState<string>(routeFilter.status ?? 'ALL');
  const [regionFilter, setRegionFilter] = useState<string>('ALL');
  const [page, setPage] = useState(1);

  const [selectedPartnerId, setSelectedPartnerId] = useState<string | null>(null);
  const [drawerTab, setDrawerTab] = useState<'overview' | 'checklist' | 'documents' | 'history'>(
    'overview'
  );
  const [confirmAction, setConfirmAction] = useState<{
    partner: Partner;
    nextStatus: PartnerStatus;
  } | null>(null);

  useEffect(() => {
    if (routeFilter.status) setStatusFilter(routeFilter.status);
    if (routeFilter.search) setSearch(routeFilter.search);
    if (routeTab) setActiveTab(routeTab);
  }, [routeFilter, routeTab]);

  const selectedPartner = useMemo(
    () => partners.find((p) => p.id === selectedPartnerId) ?? null,
    [partners, selectedPartnerId]
  );

  // =========================================================================
  // PARTNER ROLE SELF-SERVICE PROFILE & ONBOARDING VIEW
  // =========================================================================
  if (isPartnerRole) {
    const myPartner = partners[0];
    if (!myPartner) {
      return (
        <EmptyState
          icon={Handshake}
          title="Partner Profile Unavailable"
          description="No partner organization is linked to your demonstration user."
        />
      );
    }

    const myAgreement = agreements.find((a) => a.partnerId === myPartner.id);
    const progressPct = calculateChecklistProgress(myPartner.checklist);

    return (
      <div className="space-y-6">
        {/* Partner Header Card */}
        <div className="bg-white rounded-[16px] border border-[#E2E8F0] p-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-start gap-4">
              <AvatarInitials name={myPartner.companyName} tone="violet" size="lg" />
              <div>
                <div className="flex flex-wrap items-center gap-2.5">
                  <h2 className="font-display text-xl font-bold text-[#1E293B]">
                    {myPartner.companyName}
                  </h2>
                  <StatusBadge status={myPartner.status} size="md" />
                </div>
                <p className="text-xs text-[#64748B] mt-1">
                  Partner ID: <span className="font-mono font-semibold text-[#1E293B]">{myPartner.id}</span> ·{' '}
                  {myPartner.partnerType} · {myPartner.tier} Tier · {myPartner.country} ({myPartner.region})
                </p>
              </div>
            </div>
            <div className="min-w-[200px]">
              <div className="flex items-center justify-between text-xs mb-1.5">
                <span className="font-medium text-[#64748B]">Onboarding Progress</span>
                <span className="font-bold text-[#1E293B] tabular-nums">{progressPct}%</span>
              </div>
              <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
                <div
                  className="h-full bg-[#F97316] rounded-full transition-all duration-300"
                  style={{ width: `${progressPct}%` }}
                />
              </div>
            </div>
          </div>

          <div className="mt-5 pt-4 border-t border-[#E2E8F0]">
            <SegmentedTabs
              activeTab={activeTab === 'directory' ? 'checklist' : activeTab}
              onChange={setActiveTab}
              tabs={[
                { id: 'checklist', label: 'Onboarding Checklist', count: myPartner.checklist.length },
                { id: 'documents', label: 'My Documents', count: myPartner.documents.length },
                { id: 'profile', label: 'Organization Details' },
                { id: 'history', label: 'Onboarding History', count: myPartner.history.length },
              ]}
            />
          </div>
        </div>

        {(activeTab === 'checklist' || activeTab === 'directory') && (
          <div className="bg-white rounded-[16px] border border-[#E2E8F0] p-6 space-y-3">
            <h3 className="font-display text-base font-bold text-[#1E293B]">
              Onboarding Milestones
            </h3>
            <p className="text-xs text-[#64748B]">
              Verified by your Netlabs Partner Manager ({myPartner.assignedPartnerManager}).
            </p>
            <ul className="divide-y divide-slate-100 mt-3">
              {myPartner.checklist.map((item) => (
                <li key={item.id} className="py-3.5 flex items-start justify-between gap-4">
                  <div className="flex items-start gap-3">
                    <div
                      className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 mt-0.5 ${
                        item.completed
                          ? 'bg-[#DCFCE7] text-[#15803D]'
                          : 'bg-slate-100 text-slate-400'
                      }`}
                    >
                      {item.completed ? <Check className="w-3.5 h-3.5" /> : <Clock className="w-3.5 h-3.5" />}
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-[#1E293B]">{item.label}</p>
                      <p className="text-xs text-[#64748B] mt-0.5">{item.description}</p>
                    </div>
                  </div>
                  <StatusBadge status={item.completed ? 'Verified' : 'Pending'} />
                </li>
              ))}
            </ul>
          </div>
        )}

        {activeTab === 'documents' && (
          <div className="bg-white rounded-[16px] border border-[#E2E8F0] p-6 space-y-4">
            <div>
              <h3 className="font-display text-base font-bold text-[#1E293B]">
                Compliance &amp; Legal Documents
              </h3>
              <p className="text-xs text-[#64748B] mt-0.5">
                Upload required onboarding documents for Partner Manager verification.
              </p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {myPartner.documents.map((doc) => (
                <div
                  key={doc.id}
                  className="rounded-[12px] border border-[#E2E8F0] p-4 flex flex-col justify-between gap-3"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-sm font-semibold text-[#1E293B]">
                        {doc.name}
                        {doc.mandatory && <span className="text-[#EF4444] ml-1">*</span>}
                      </p>
                      <p className="text-xs text-[#64748B] mt-0.5">
                        {doc.fileName ? `File: ${doc.fileName}` : 'No file uploaded yet'}
                      </p>
                    </div>
                    <StatusBadge status={doc.status} />
                  </div>
                  <div className="flex items-center justify-between pt-2 border-t border-slate-100">
                    <span className="text-[11px] text-[#64748B]">
                      {doc.verifiedAt
                        ? `Verified ${formatDate(doc.verifiedAt)}`
                        : doc.uploadedAt
                        ? `Uploaded ${formatDate(doc.uploadedAt)}`
                        : 'Pending upload'}
                    </span>
                    {doc.status !== DocumentStatus.VERIFIED && (
                      <Button
                        variant="orange"
                        size="sm"
                        onClick={() =>
                          uploadPartnerDocument(
                            myPartner.id,
                            doc.id,
                            `${myPartner.domain.split('.')[0]}_${doc.id}.pdf`
                          )
                        }
                      >
                        <FileUp className="w-3.5 h-3.5" />
                        {doc.status === DocumentStatus.MISSING ? 'Upload PDF' : 'Replace PDF'}
                      </Button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'profile' && (
          <div className="bg-white rounded-[16px] border border-[#E2E8F0] p-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 text-sm">
            <div>
              <p className="text-xs text-[#64748B]">Legal Entity</p>
              <p className="font-semibold text-[#1E293B] mt-0.5">{myPartner.legalName}</p>
            </div>
            <div>
              <p className="text-xs text-[#64748B]">Corporate Domain</p>
              <p className="font-medium text-[#1E293B] mt-0.5">{myPartner.domain}</p>
            </div>
            <div>
              <p className="text-xs text-[#64748B]">Tax Registration ID</p>
              <p className="font-mono text-xs font-semibold text-[#1E293B] mt-1">{myPartner.taxId}</p>
            </div>
            <div>
              <p className="text-xs text-[#64748B]">Primary Contact</p>
              <p className="font-medium text-[#1E293B] mt-0.5">{myPartner.primaryContactName}</p>
              <p className="text-xs text-[#64748B]">{myPartner.primaryContactEmail}</p>
            </div>
            <div>
              <p className="text-xs text-[#64748B]">Assigned Netlabs Partner Manager</p>
              <p className="font-medium text-[#1E293B] mt-0.5">{myPartner.assignedPartnerManager}</p>
            </div>
            <div>
              <p className="text-xs text-[#64748B]">Active Agreement</p>
              <p className="font-medium text-[#1E293B] mt-0.5">
                {myAgreement ? `${myAgreement.agreementType} (${myAgreement.status})` : 'Pending'}
              </p>
            </div>
          </div>
        )}

        {activeTab === 'history' && (
          <div className="bg-white rounded-[16px] border border-[#E2E8F0] p-6">
            <h3 className="font-display text-base font-bold text-[#1E293B] mb-4">
              Onboarding Activity Timeline
            </h3>
            <ul className="space-y-4">
              {myPartner.history.map((entry) => (
                <li key={entry.id} className="flex items-start gap-3">
                  <div className="w-7 h-7 rounded-lg bg-[#F3E8FF] text-[#7C3AED] flex items-center justify-center shrink-0 mt-0.5">
                    <History className="w-3.5 h-3.5" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-[#1E293B]">{entry.action}</p>
                    <p className="text-xs text-[#64748B] mt-0.5">{entry.details}</p>
                    <p className="text-[11px] text-slate-400 mt-1">
                      {entry.actor} · {formatDateTime(entry.timestamp)}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    );
  }

  // =========================================================================
  // INTERNAL ROLES: DIRECTORY, ONBOARDING QUEUE, AND REGISTRATION WIZARD
  // =========================================================================
  const filteredPartners = useMemo(() => {
    const q = search.trim().toLowerCase();
    return partners.filter((p) => {
      if (activeTab === 'onboarding') {
        if (p.status !== PartnerStatus.ONBOARDING && p.status !== PartnerStatus.PENDING) {
          return false;
        }
      }
      if (statusFilter !== 'ALL' && p.status !== statusFilter) return false;
      if (regionFilter !== 'ALL' && p.region !== regionFilter) return false;
      if (
        q &&
        !p.companyName.toLowerCase().includes(q) &&
        !p.id.toLowerCase().includes(q) &&
        !p.domain.toLowerCase().includes(q) &&
        !p.primaryContactName.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [partners, activeTab, statusFilter, regionFilter, search]);

  const totalPages = Math.max(1, Math.ceil(filteredPartners.length / PAGE_SIZE));
  const paginatedPartners = filteredPartners.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const onboardingQueueCount = partners.filter(
    (p) => p.status === PartnerStatus.ONBOARDING || p.status === PartnerStatus.PENDING
  ).length;

  return (
    <div className="space-y-5">
      {/* Top Toolbar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <SegmentedTabs
          activeTab={activeTab}
          onChange={(t) => {
            setActiveTab(t);
            setPage(1);
            if (t === 'onboarding') setStatusFilter('ALL');
          }}
          tabs={[
            { id: 'directory', label: 'Partner Directory', count: partners.length },
            { id: 'onboarding', label: 'Onboarding Queue', count: onboardingQueueCount },
            ...(permissions.registerPartner
              ? [{ id: 'register', label: 'Register Partner' }]
              : []),
          ]}
        />

        {permissions.registerPartner && activeTab !== 'register' && (
          <Button variant="orange" onClick={() => setActiveTab('register')}>
            <Plus className="w-4 h-4" />
            Register Partner
          </Button>
        )}
      </div>

      {/* Registration Wizard View */}
      {activeTab === 'register' && permissions.registerPartner ? (
        <PartnerOnboardingWizard
          onComplete={(created) => {
            setActiveTab('directory');
            setSelectedPartnerId(created.id);
            setDrawerTab('overview');
          }}
          onCancel={() => setActiveTab('directory')}
        />
      ) : (
        <>
          {/* Filter Bar */}
          <div className="bg-white rounded-[14px] border border-[#E2E8F0] p-3.5 flex flex-wrap items-center gap-3">
            <div className="relative flex-1 min-w-[220px]">
              <Search className="w-4 h-4 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
                placeholder="Search by company, Partner ID, domain, or contact..."
                className="w-full pl-9 pr-3 py-1.5 text-sm bg-[#F8F9FC] border border-[#E2E8F0] rounded-[9px] focus:bg-white focus:border-[#7C3AED] outline-none"
              />
            </div>

            {activeTab !== 'onboarding' && (
              <select
                value={statusFilter}
                onChange={(e) => {
                  setStatusFilter(e.target.value);
                  setPage(1);
                }}
                aria-label="Filter by partner status"
                className="px-3 py-1.5 text-sm bg-white border border-[#E2E8F0] rounded-[9px] text-[#1E293B]"
              >
                <option value="ALL">All Statuses</option>
                {Object.values(PartnerStatus).map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
            )}

            <select
              value={regionFilter}
              onChange={(e) => {
                setRegionFilter(e.target.value);
                setPage(1);
              }}
              aria-label="Filter by region"
              className="px-3 py-1.5 text-sm bg-white border border-[#E2E8F0] rounded-[9px] text-[#1E293B]"
            >
              <option value="ALL">All Regions</option>
              <option value="APAC">APAC</option>
              <option value="EMEA">EMEA</option>
              <option value="North America">North America</option>
              <option value="Middle East">Middle East</option>
            </select>

            {(search || statusFilter !== 'ALL' || regionFilter !== 'ALL') && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  setSearch('');
                  setStatusFilter('ALL');
                  setRegionFilter('ALL');
                  setPage(1);
                }}
              >
                Reset filters
              </Button>
            )}
          </div>

          {/* Data Table */}
          {paginatedPartners.length === 0 ? (
            <EmptyState
              icon={Handshake}
              title="No matching partners"
              description="Adjust your search or status filters to view partner organizations."
            />
          ) : (
            <div className="bg-white rounded-[16px] border border-[#E2E8F0] overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-[#E2E8F0] bg-[#F8F9FC]/70 text-[12px] font-semibold text-[#64748B]">
                      <th className="py-3 px-4">Partner Organization</th>
                      <th className="py-3 px-4">Partner ID</th>
                      <th className="py-3 px-4">Track &amp; Region</th>
                      <th className="py-3 px-4">Onboarding</th>
                      <th className="py-3 px-4">Status</th>
                      <th className="py-3 px-4 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-sm">
                    {paginatedPartners.map((p) => {
                      const pct = calculateChecklistProgress(p.checklist);
                      const verifiedDocs = p.documents.filter(
                        (d) => d.status === DocumentStatus.VERIFIED
                      ).length;
                      return (
                        <tr
                          key={p.id}
                          onClick={() => {
                            setSelectedPartnerId(p.id);
                            setDrawerTab('overview');
                          }}
                          className="hover:bg-[#F8F9FC] transition-colors cursor-pointer"
                        >
                          <td className="py-3.5 px-4">
                            <div className="flex items-center gap-3">
                              <AvatarInitials
                                name={p.companyName}
                                tone={
                                  p.status === PartnerStatus.ONBOARDING ||
                                  p.status === PartnerStatus.PENDING
                                    ? 'orange'
                                    : 'violet'
                                }
                              />
                              <div className="min-w-0">
                                <p className="font-semibold text-[#1E293B] truncate">
                                  {p.companyName}
                                </p>
                                <p className="text-xs text-[#64748B] truncate">
                                  {p.primaryContactName} · {p.domain}
                                </p>
                              </div>
                            </div>
                          </td>
                          <td className="py-3.5 px-4 font-mono text-xs font-medium text-[#475569] whitespace-nowrap">
                            {p.id}
                          </td>
                          <td className="py-3.5 px-4">
                            <p className="text-[13px] font-medium text-[#1E293B]">{p.partnerType}</p>
                            <p className="text-xs text-[#64748B]">
                              {p.tier} · {p.region}
                            </p>
                          </td>
                          <td className="py-3.5 px-4 min-w-[160px]">
                            <div className="flex items-center justify-between text-xs mb-1">
                              <span className="font-medium text-[#1E293B] tabular-nums">{pct}%</span>
                              <span className="text-[#64748B] tabular-nums">
                                {verifiedDocs}/{p.documents.length} docs
                              </span>
                            </div>
                            <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
                              <div
                                className={`h-full rounded-full ${
                                  pct === 100 ? 'bg-[#22C55E]' : 'bg-[#F97316]'
                                }`}
                                style={{ width: `${pct}%` }}
                              />
                            </div>
                          </td>
                          <td className="py-3.5 px-4">
                            <StatusBadge status={p.status} />
                          </td>
                          <td className="py-3.5 px-4 text-right">
                            <Button
                              variant="secondary"
                              size="sm"
                              onClick={(e) => {
                                e.stopPropagation();
                                setSelectedPartnerId(p.id);
                                setDrawerTab('overview');
                              }}
                            >
                              Inspect
                            </Button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {/* Pagination Footer */}
              <div className="px-4 py-3 border-t border-[#E2E8F0] flex items-center justify-between text-xs text-[#64748B]">
                <span className="tabular-nums">
                  Showing {paginatedPartners.length} of {filteredPartners.length} partners
                </span>
                <div className="flex items-center gap-2">
                  <Button
                    variant="secondary"
                    size="sm"
                    disabled={page <= 1}
                    onClick={() => setPage((p) => p - 1)}
                  >
                    Previous
                  </Button>
                  <span className="tabular-nums font-medium text-[#1E293B]">
                    Page {page} of {totalPages}
                  </span>
                  <Button
                    variant="secondary"
                    size="sm"
                    disabled={page >= totalPages}
                    onClick={() => setPage((p) => p + 1)}
                  >
                    Next
                  </Button>
                </div>
              </div>
            </div>
          )}
        </>
      )}

      {/* Partner Slide-over Detail Drawer */}
      <SlideDrawer
        open={Boolean(selectedPartner)}
        onClose={() => setSelectedPartnerId(null)}
        title={selectedPartner?.companyName || ''}
        subtitle={
          selectedPartner
            ? `${selectedPartner.id} · ${selectedPartner.partnerType} · ${selectedPartner.country}`
            : ''
        }
        headerExtra={selectedPartner ? <StatusBadge status={selectedPartner.status} /> : null}
      >
        {selectedPartner && (
          <div className="space-y-5">
            <SegmentedTabs
              activeTab={drawerTab}
              onChange={(t) => setDrawerTab(t as typeof drawerTab)}
              tabs={[
                { id: 'overview', label: 'Overview' },
                { id: 'checklist', label: 'Checklist', count: selectedPartner.checklist.length },
                { id: 'documents', label: 'Documents', count: selectedPartner.documents.length },
                { id: 'history', label: 'History', count: selectedPartner.history.length },
              ]}
            />

            {drawerTab === 'overview' && (
              <div className="space-y-5">
                <div className="grid grid-cols-2 gap-4 rounded-[12px] bg-[#F8F9FC] border border-[#E2E8F0] p-4 text-sm">
                  <div>
                    <p className="text-xs text-[#64748B]">Legal Entity</p>
                    <p className="font-semibold text-[#1E293B] mt-0.5">{selectedPartner.legalName}</p>
                  </div>
                  <div>
                    <p className="text-xs text-[#64748B]">Tax ID</p>
                    <p className="font-mono text-xs font-semibold text-[#1E293B] mt-1">
                      {selectedPartner.taxId}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-[#64748B]">Primary Contact</p>
                    <p className="font-medium text-[#1E293B] mt-0.5">
                      {selectedPartner.primaryContactName}
                    </p>
                    <p className="text-xs text-[#64748B]">{selectedPartner.primaryContactEmail}</p>
                  </div>
                  <div>
                    <p className="text-xs text-[#64748B]">Registered / Activated</p>
                    <p className="font-medium text-[#1E293B] mt-0.5">
                      {formatDate(selectedPartner.registeredAt)} /{' '}
                      {formatDate(selectedPartner.activatedAt)}
                    </p>
                  </div>
                </div>

                {/* Partner Lifecycle Actions (Only Partner Manager with activatePartner permission) */}
                {permissions.activatePartner ? (
                  <div className="rounded-[12px] border border-[#E2E8F0] p-4 space-y-3">
                    <h4 className="font-display text-sm font-bold text-[#1E293B]">
                      Activation &amp; Lifecycle Controls
                    </h4>
                    <p className="text-xs text-[#64748B]">
                      Checklist progress: {calculateChecklistProgress(selectedPartner.checklist)}% ·
                      Mandatory docs verified:{' '}
                      {
                        selectedPartner.documents.filter(
                          (d) => d.mandatory && d.status === DocumentStatus.VERIFIED
                        ).length
                      }
                      /{selectedPartner.documents.filter((d) => d.mandatory).length}
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {selectedPartner.status !== PartnerStatus.ACTIVE && (
                        <Button
                          variant="primary"
                          size="sm"
                          onClick={() =>
                            setConfirmAction({
                              partner: selectedPartner,
                              nextStatus: PartnerStatus.ACTIVE,
                            })
                          }
                        >
                          <CheckCircle2 className="w-4 h-4" />
                          Activate Partner
                        </Button>
                      )}
                      {selectedPartner.status === PartnerStatus.ACTIVE && (
                        <Button
                          variant="danger"
                          size="sm"
                          onClick={() =>
                            setConfirmAction({
                              partner: selectedPartner,
                              nextStatus: PartnerStatus.SUSPENDED,
                            })
                          }
                        >
                          Suspend Partner
                        </Button>
                      )}
                      {selectedPartner.status !== PartnerStatus.INACTIVE && (
                        <Button
                          variant="secondary"
                          size="sm"
                          onClick={() =>
                            setConfirmAction({
                              partner: selectedPartner,
                              nextStatus: PartnerStatus.INACTIVE,
                            })
                          }
                        >
                          Mark Inactive
                        </Button>
                      )}
                    </div>
                  </div>
                ) : (
                  <div className="rounded-[12px] bg-[#F8F9FC] border border-[#E2E8F0] p-3.5 flex items-center gap-2.5 text-xs text-[#64748B]">
                    <ShieldCheck className="w-4 h-4 text-[#7C3AED] shrink-0" />
                    <span>
                      Read-only visibility: Partner activation and onboarding approvals are restricted to Partner Managers.
                    </span>
                  </div>
                )}
              </div>
            )}

            {drawerTab === 'checklist' && (
              <div className="space-y-3">
                <p className="text-xs text-[#64748B]">
                  {permissions.reviewOnboarding
                    ? 'Click any milestone below to mark verified or revert.'
                    : 'Onboarding checklist verification status (Partner Manager controlled).'}
                </p>
                <ul className="divide-y divide-slate-100 border border-[#E2E8F0] rounded-[12px] px-4">
                  {selectedPartner.checklist.map((item) => (
                    <li key={item.id} className="py-3.5 flex items-start justify-between gap-3">
                      <div className="flex items-start gap-3">
                        <button
                          type="button"
                          disabled={!permissions.reviewOnboarding}
                          onClick={() => toggleChecklistItem(selectedPartner.id, item.id)}
                          className={`mt-0.5 w-5 h-5 rounded-md border flex items-center justify-center shrink-0 transition-colors ${
                            item.completed
                              ? 'bg-[#22C55E] border-[#22C55E] text-white'
                              : 'bg-white border-slate-300 text-transparent'
                          } ${permissions.reviewOnboarding ? 'cursor-pointer' : 'cursor-not-allowed opacity-80'}`}
                          aria-label={`Toggle ${item.label}`}
                        >
                          <Check className="w-3.5 h-3.5" />
                        </button>
                        <div>
                          <p className="text-sm font-semibold text-[#1E293B]">{item.label}</p>
                          <p className="text-xs text-[#64748B] mt-0.5">{item.description}</p>
                          {item.completedAt && (
                            <p className="text-[11px] text-slate-400 mt-1">
                              Verified by {item.completedBy} on {formatDate(item.completedAt)}
                            </p>
                          )}
                        </div>
                      </div>
                      <StatusBadge status={item.completed ? 'Verified' : 'Pending'} />
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {drawerTab === 'documents' && (
              <div className="space-y-3">
                {selectedPartner.documents.map((doc) => (
                  <div
                    key={doc.id}
                    className="rounded-[12px] border border-[#E2E8F0] p-4 flex flex-col gap-3"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-start gap-2.5">
                        <FileText className="w-4 h-4 text-[#7C3AED] mt-0.5 shrink-0" />
                        <div>
                          <p className="text-sm font-semibold text-[#1E293B]">
                            {doc.name}
                            {doc.mandatory && <span className="text-[#EF4444] ml-1">*</span>}
                          </p>
                          <p className="text-xs text-[#64748B]">
                            {doc.fileName || 'No document uploaded'}
                          </p>
                        </div>
                      </div>
                      <StatusBadge status={doc.status} />
                    </div>
                    {permissions.reviewOnboarding && doc.status === DocumentStatus.UPLOADED && (
                      <div className="flex items-center gap-2 pt-2 border-t border-slate-100">
                        <Button
                          variant="primary"
                          size="sm"
                          onClick={() => verifyPartnerDocument(selectedPartner.id, doc.id, true)}
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          Verify Document
                        </Button>
                        <Button
                          variant="secondary"
                          size="sm"
                          onClick={() =>
                            verifyPartnerDocument(
                              selectedPartner.id,
                              doc.id,
                              false,
                              'Requires clearer scan with authorized signatory.'
                            )
                          }
                        >
                          <XCircle className="w-3.5 h-3.5 text-[#EF4444]" />
                          Reject
                        </Button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}

            {drawerTab === 'history' && (
              <ul className="space-y-4">
                {selectedPartner.history.map((entry) => (
                  <li key={entry.id} className="flex items-start gap-3">
                    <div className="w-7 h-7 rounded-lg bg-[#F3E8FF] text-[#7C3AED] flex items-center justify-center shrink-0 mt-0.5">
                      <ClipboardCheck className="w-3.5 h-3.5" />
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-[#1E293B]">{entry.action}</p>
                      <p className="text-xs text-[#64748B] mt-0.5">{entry.details}</p>
                      <p className="text-[11px] text-slate-400 mt-1">
                        {entry.actor} · {formatDateTime(entry.timestamp)}
                      </p>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}
      </SlideDrawer>

      {/* Confirmation Modal */}
      <ConfirmModal
        open={Boolean(confirmAction)}
        title={`Confirm Partner Status: ${confirmAction?.nextStatus}`}
        description={`Are you sure you want to change ${confirmAction?.partner.companyName} (${confirmAction?.partner.id}) to ${confirmAction?.nextStatus}? This action will be recorded in the audit log.`}
        confirmLabel={`Confirm ${confirmAction?.nextStatus}`}
        variant={confirmAction?.nextStatus === PartnerStatus.SUSPENDED ? 'danger' : 'primary'}
        onCancel={() => setConfirmAction(null)}
        onConfirm={() => {
          if (confirmAction) {
            updatePartnerStatus(confirmAction.partner.id, confirmAction.nextStatus);
          }
          setConfirmAction(null);
        }}
      />
    </div>
  );
};
