import React, { useEffect, useMemo, useState } from 'react';
import {
  CalendarPlus,
  CheckCircle2,
  Lock,
  Plus,
  Search,
  ShieldCheck,
  Unlock,
} from 'lucide-react';
import {
  AvatarInitials,
  Button,
  ConfirmModal,
  EmptyState,
  SlideDrawer,
} from '../components/ui/SharedPrimitives';
import { StatusBadge } from '../components/ui/StatusBadge';
import { useApp } from '../context/AppContext';
import { OpportunityLock, OpportunityLockStatus, PartnerStatus, UserRole } from '../types/domain';
import { daysFromToday, formatCurrency, formatDate } from '../utils/formatters';

export const OpportunityLocksPage: React.FC = () => {
  const {
    currentUser,
    permissions,
    opportunityLocks,
    customers,
    allPartners,
    routeFilter,
    requestOpportunityLock,
    approveOpportunityLock,
    extendOpportunityLock,
    releaseOpportunityLock,
  } = useApp();

  const isPartnerRole = currentUser.role === UserRole.PARTNER;

  const [search, setSearch] = useState(routeFilter.search ?? '');
  const [statusFilter, setStatusFilter] = useState<string>(routeFilter.status ?? 'ALL');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [showRequestDrawer, setShowRequestDrawer] = useState(false);
  const [confirmRelease, setConfirmRelease] = useState<OpportunityLock | null>(null);

  // Request Lock Form
  const [reqCustomerId, setReqCustomerId] = useState('');
  const [reqPartnerId, setReqPartnerId] = useState(
    isPartnerRole ? currentUser.partnerId ?? '' : ''
  );
  const [reqTitle, setReqTitle] = useState('');
  const [reqTrack, setReqTrack] = useState<OpportunityLock['solutionTrack']>('Cloud Modernization');
  const [reqValue, setReqValue] = useState('150000');
  const [reqNotes, setReqNotes] = useState('');
  const [reqError, setReqError] = useState('');

  useEffect(() => {
    if (routeFilter.status) setStatusFilter(routeFilter.status);
    if (routeFilter.search) setSearch(routeFilter.search);
  }, [routeFilter]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return opportunityLocks.filter((l) => {
      if (statusFilter !== 'ALL' && l.status !== statusFilter) return false;
      if (
        q &&
        !l.customerName.toLowerCase().includes(q) &&
        !l.partnerName.toLowerCase().includes(q) &&
        !l.opportunityTitle.toLowerCase().includes(q) &&
        !l.id.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [opportunityLocks, search, statusFilter]);

  const selected = useMemo(
    () => opportunityLocks.find((l) => l.id === selectedId) ?? null,
    [opportunityLocks, selectedId]
  );

  const handleRequestSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const resolvedPartner = isPartnerRole ? currentUser.partnerId || '' : reqPartnerId;
    if (!reqCustomerId || !resolvedPartner || !reqTitle.trim()) {
      setReqError('Select a customer, partner, and enter an opportunity title.');
      return;
    }
    const created = requestOpportunityLock({
      customerId: reqCustomerId,
      partnerId: resolvedPartner,
      opportunityTitle: reqTitle,
      solutionTrack: reqTrack,
      estimatedValueUsd: Math.max(10000, Number(reqValue) || 100000),
      notes: reqNotes,
    });
    setReqTitle('');
    setReqNotes('');
    setReqError('');
    setShowRequestDrawer(false);
    setSelectedId(created.id);
  };

  return (
    <div className="space-y-5">
      {/* KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        <div className="rounded-[14px] bg-[#E0E7FF]/75 border border-black/[0.04] p-4">
          <p className="text-xs font-medium text-[#4338CA]">Active Locks</p>
          <p className="font-display text-2xl font-bold text-[#1E293B] mt-1 tabular-nums">
            {opportunityLocks.filter((l) => l.status === OpportunityLockStatus.ACTIVE).length}
          </p>
        </div>
        <div className="rounded-[14px] bg-[#FEF3C7]/85 border border-black/[0.04] p-4">
          <p className="text-xs font-medium text-[#B45309]">Expiring Soon</p>
          <p className="font-display text-2xl font-bold text-[#1E293B] mt-1 tabular-nums">
            {opportunityLocks.filter((l) => l.status === OpportunityLockStatus.EXPIRING).length}
          </p>
        </div>
        <div className="rounded-[14px] bg-[#DBEAFE]/75 border border-black/[0.04] p-4">
          <p className="text-xs font-medium text-[#1D4ED8]">Pending Approval</p>
          <p className="font-display text-2xl font-bold text-[#1E293B] mt-1 tabular-nums">
            {opportunityLocks.filter((l) => l.status === OpportunityLockStatus.PENDING).length}
          </p>
        </div>
        <div className="rounded-[14px] bg-[#FEE2E2]/70 border border-black/[0.04] p-4">
          <p className="text-xs font-medium text-[#B91C1C]">Expired / Released</p>
          <p className="font-display text-2xl font-bold text-[#1E293B] mt-1 tabular-nums">
            {
              opportunityLocks.filter(
                (l) =>
                  l.status === OpportunityLockStatus.EXPIRED ||
                  l.status === OpportunityLockStatus.RELEASED
              ).length
            }
          </p>
        </div>
      </div>

      {/* Filters & Primary Action */}
      <div className="bg-white rounded-[14px] border border-[#E2E8F0] p-3.5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3 flex-1 min-w-[240px]">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="w-4 h-4 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search opportunity, customer, partner, or lock ID..."
              className="w-full pl-9 pr-3 py-1.5 text-sm bg-[#F8F9FC] border border-[#E2E8F0] rounded-[9px] focus:bg-white focus:border-[#4F46E5] outline-none"
            />
          </div>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            aria-label="Filter opportunity locks by status"
            className="px-3 py-1.5 text-sm bg-white border border-[#E2E8F0] rounded-[9px]"
          >
            <option value="ALL">All Statuses</option>
            {Object.values(OpportunityLockStatus).map((st) => (
              <option key={st} value={st}>
                {st}
              </option>
            ))}
          </select>
        </div>

        {permissions.requestOpportunityLock && (
          <Button variant="primary" onClick={() => setShowRequestDrawer(true)}>
            <Plus className="w-4 h-4" />
            Request Opportunity Lock
          </Button>
        )}
      </div>

      {/* Table */}
      {filtered.length === 0 ? (
        <EmptyState
          icon={Lock}
          title="No opportunity locks found"
          description="Request a new 90-day opportunity lock or adjust your status filter."
        />
      ) : (
        <div className="bg-white rounded-[16px] border border-[#E2E8F0] overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#E2E8F0] bg-[#F8F9FC]/70 text-[12px] font-semibold text-[#64748B]">
                  <th className="py-3 px-4">Opportunity &amp; Customer</th>
                  <th className="py-3 px-4">Partner</th>
                  <th className="py-3 px-4 text-right">Est. Value</th>
                  <th className="py-3 px-4">Lock Expiry</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {filtered.map((l) => {
                  const daysLeft = daysFromToday(l.expiresAt);
                  const idleDays = -daysFromToday(l.lastActivityAt);
                  return (
                    <tr
                      key={l.id}
                      onClick={() => setSelectedId(l.id)}
                      className="hover:bg-[#F8F9FC] transition-colors cursor-pointer"
                    >
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-3">
                          <AvatarInitials name={l.customerName} tone="indigo" />
                          <div className="min-w-0">
                            <p className="font-semibold text-[#1E293B] truncate">
                              {l.opportunityTitle}
                            </p>
                            <p className="text-xs text-[#64748B] truncate">
                              {l.customerName} · <span className="font-mono">{l.id}</span>
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="py-3.5 px-4">
                        <p className="text-[13px] font-medium text-[#1E293B]">{l.partnerName}</p>
                        <p className="text-xs text-[#64748B]">{l.solutionTrack}</p>
                      </td>
                      <td className="py-3.5 px-4 text-right font-semibold text-[#1E293B] tabular-nums whitespace-nowrap">
                        {formatCurrency(l.estimatedValueUsd)}
                      </td>
                      <td className="py-3.5 px-4 text-xs whitespace-nowrap">
                        <p className="font-medium text-[#1E293B] tabular-nums">
                          {formatDate(l.expiresAt)}
                        </p>
                        <p className="text-[#64748B] tabular-nums">
                          {daysLeft < 0 ? 'Expired' : `${daysLeft}d left`} ·{' '}
                          {idleDays > 21 ? `${idleDays}d idle` : 'Active'}
                        </p>
                      </td>
                      <td className="py-3.5 px-4">
                        <StatusBadge status={l.status} />
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        <Button
                          variant="secondary"
                          size="sm"
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedId(l.id);
                          }}
                        >
                          Manage
                        </Button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Lock Detail Drawer */}
      <SlideDrawer
        open={Boolean(selected)}
        onClose={() => setSelectedId(null)}
        title={selected?.opportunityTitle || ''}
        subtitle={selected ? `${selected.id} · ${selected.customerName}` : ''}
        headerExtra={selected ? <StatusBadge status={selected.status} /> : null}
      >
        {selected && (
          <div className="space-y-5">
            <div className="grid grid-cols-2 gap-4 rounded-[12px] bg-[#F8F9FC] border border-[#E2E8F0] p-4 text-sm">
              <div>
                <p className="text-xs text-[#64748B]">Customer</p>
                <p className="font-semibold text-[#1E293B] mt-0.5">{selected.customerName}</p>
              </div>
              <div>
                <p className="text-xs text-[#64748B]">Protected Partner</p>
                <p className="font-semibold text-[#1E293B] mt-0.5">{selected.partnerName}</p>
              </div>
              <div>
                <p className="text-xs text-[#64748B]">Estimated Deal Value</p>
                <p className="font-semibold text-[#1E293B] mt-0.5 tabular-nums">
                  {formatCurrency(selected.estimatedValueUsd)}
                </p>
              </div>
              <div>
                <p className="text-xs text-[#64748B]">Solution Track</p>
                <p className="font-medium text-[#1E293B] mt-0.5">{selected.solutionTrack}</p>
              </div>
              <div>
                <p className="text-xs text-[#64748B]">Lock Expiry</p>
                <p className="font-medium text-[#1E293B] mt-0.5 tabular-nums">
                  {formatDate(selected.expiresAt)}
                </p>
              </div>
              <div>
                <p className="text-xs text-[#64748B]">Last Logged Activity</p>
                <p className="font-medium text-[#1E293B] mt-0.5 tabular-nums">
                  {formatDate(selected.lastActivityAt)}
                </p>
              </div>
            </div>

            {permissions.approveOpportunityLock ? (
              <div className="rounded-[12px] border border-[#E2E8F0] p-4 space-y-3">
                <h4 className="font-display text-sm font-bold text-[#1E293B]">
                  Opportunity Protection Controls
                </h4>
                <div className="flex flex-wrap gap-2">
                  {selected.status === OpportunityLockStatus.PENDING && (
                    <Button
                      variant="primary"
                      size="sm"
                      onClick={() => approveOpportunityLock(selected.id)}
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      Approve 90-Day Lock
                    </Button>
                  )}
                  {(selected.status === OpportunityLockStatus.ACTIVE ||
                    selected.status === OpportunityLockStatus.EXPIRING) && (
                    <>
                      <Button
                        variant="primary"
                        size="sm"
                        onClick={() => extendOpportunityLock(selected.id, 30)}
                      >
                        <CalendarPlus className="w-4 h-4" />
                        Extend +30 Days
                      </Button>
                      <Button
                        variant="danger"
                        size="sm"
                        onClick={() => setConfirmRelease(selected)}
                      >
                        <Unlock className="w-4 h-4" />
                        Release Lock
                      </Button>
                    </>
                  )}
                </div>
              </div>
            ) : (
              <div className="rounded-[12px] bg-[#F8F9FC] border border-[#E2E8F0] p-3.5 flex items-center gap-2.5 text-xs text-[#64748B]">
                <ShieldCheck className="w-4 h-4 text-[#4F46E5] shrink-0" />
                <span>
                  Opportunity lock approvals, extensions, and releases are controlled by Sales / Account Managers.
                </span>
              </div>
            )}
          </div>
        )}
      </SlideDrawer>

      {/* Request Opportunity Lock Drawer */}
      <SlideDrawer
        open={showRequestDrawer}
        onClose={() => setShowRequestDrawer(false)}
        title="Request Opportunity Lock-In"
        subtitle="Protect a qualified customer deal for a standard 90-day window"
        widthClass="max-w-lg"
      >
        <form onSubmit={handleRequestSubmit} className="space-y-4">
          {reqError && (
            <div className="p-3 rounded-[10px] bg-[#FEE2E2] text-[#B91C1C] text-xs font-medium">
              {reqError}
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-[#1E293B] mb-1.5">
              Registered Customer <span className="text-[#EF4444]">*</span>
            </label>
            <select
              value={reqCustomerId}
              onChange={(e) => setReqCustomerId(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-[#E2E8F0] rounded-[9px] bg-white"
            >
              <option value="">Select customer...</option>
              {customers.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.companyName} ({c.normalizedDomain})
                </option>
              ))}
            </select>
          </div>

          {!isPartnerRole && (
            <div>
              <label className="block text-xs font-semibold text-[#1E293B] mb-1.5">
                Partner Organization <span className="text-[#EF4444]">*</span>
              </label>
              <select
                value={reqPartnerId}
                onChange={(e) => setReqPartnerId(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-[#E2E8F0] rounded-[9px] bg-white"
              >
                <option value="">Select partner...</option>
                {allPartners
                  .filter((p) => p.status === PartnerStatus.ACTIVE)
                  .map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.companyName} ({p.id})
                    </option>
                  ))}
              </select>
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-[#1E293B] mb-1.5">
              Opportunity Title <span className="text-[#EF4444]">*</span>
            </label>
            <input
              type="text"
              value={reqTitle}
              onChange={(e) => setReqTitle(e.target.value)}
              placeholder="e.g. Core Cloud Infrastructure Modernization"
              className="w-full px-3.5 py-2 text-sm border border-[#E2E8F0] rounded-[9px] outline-none focus:border-[#4F46E5]"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-[#1E293B] mb-1.5">
                Solution Track
              </label>
              <select
                value={reqTrack}
                onChange={(e) => setReqTrack(e.target.value as OpportunityLock['solutionTrack'])}
                className="w-full px-3 py-2 text-sm border border-[#E2E8F0] rounded-[9px] bg-white"
              >
                <option value="Cloud Modernization">Cloud Modernization</option>
                <option value="Data Platform">Data Platform</option>
                <option value="Cybersecurity">Cybersecurity</option>
                <option value="Managed Infrastructure">Managed Infrastructure</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#1E293B] mb-1.5">
                Estimated Value (USD)
              </label>
              <input
                type="number"
                min={10000}
                step={5000}
                value={reqValue}
                onChange={(e) => setReqValue(e.target.value)}
                className="w-full px-3.5 py-2 text-sm border border-[#E2E8F0] rounded-[9px] tabular-nums"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#1E293B] mb-1.5">
              Deal Context
            </label>
            <textarea
              rows={3}
              value={reqNotes}
              onChange={(e) => setReqNotes(e.target.value)}
              placeholder="Briefly describe customer engagement and next milestone..."
              className="w-full px-3.5 py-2 text-sm border border-[#E2E8F0] rounded-[9px]"
            />
          </div>

          <div className="pt-3 border-t border-[#E2E8F0] flex justify-end gap-2">
            <Button type="button" variant="secondary" onClick={() => setShowRequestDrawer(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary">
              Submit Lock Request
            </Button>
          </div>
        </form>
      </SlideDrawer>

      <ConfirmModal
        open={Boolean(confirmRelease)}
        title="Release Opportunity Lock"
        description={`Release opportunity protection on "${confirmRelease?.opportunityTitle}" for ${confirmRelease?.partnerName}?`}
        confirmLabel="Release Lock"
        variant="danger"
        onCancel={() => setConfirmRelease(null)}
        onConfirm={() => {
          if (confirmRelease) releaseOpportunityLock(confirmRelease.id);
          setConfirmRelease(null);
        }}
      />
    </div>
  );
};
