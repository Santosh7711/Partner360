import React, { useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  FileSignature,
  RefreshCw,
  Search,
  ShieldCheck,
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
import { AgreementStatus, PartnerAgreement } from '../types/domain';
import { daysFromToday, formatDate } from '../utils/formatters';

export const AgreementsPage: React.FC = () => {
  const {
    permissions,
    agreements,
    routeFilter,
    initiateAgreementRenewal,
    completeAgreementRenewal,
  } = useApp();

  const [search, setSearch] = useState(routeFilter.search ?? '');
  const [statusFilter, setStatusFilter] = useState<string>(routeFilter.status ?? 'ALL');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [confirmRenew, setConfirmRenew] = useState<PartnerAgreement | null>(null);

  useEffect(() => {
    if (routeFilter.status) setStatusFilter(routeFilter.status);
    if (routeFilter.search) setSearch(routeFilter.search);
  }, [routeFilter]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return agreements.filter((a) => {
      if (statusFilter !== 'ALL' && a.status !== statusFilter) return false;
      if (
        q &&
        !a.partnerName.toLowerCase().includes(q) &&
        !a.id.toLowerCase().includes(q) &&
        !a.agreementType.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [agreements, search, statusFilter]);

  const selected = useMemo(
    () => agreements.find((a) => a.id === selectedId) ?? null,
    [agreements, selectedId]
  );

  return (
    <div className="space-y-5">
      {/* Compact Summary Banner */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        <div className="rounded-[14px] bg-[#DBEAFE]/70 border border-black/[0.04] p-4">
          <p className="text-xs font-medium text-[#1D4ED8]">Total Agreements</p>
          <p className="font-display text-2xl font-bold text-[#1E293B] mt-1 tabular-nums">
            {agreements.length}
          </p>
        </div>
        <div className="rounded-[14px] bg-[#DCFCE7]/70 border border-black/[0.04] p-4">
          <p className="text-xs font-medium text-[#15803D]">Active</p>
          <p className="font-display text-2xl font-bold text-[#1E293B] mt-1 tabular-nums">
            {agreements.filter((a) => a.status === AgreementStatus.ACTIVE).length}
          </p>
        </div>
        <div className="rounded-[14px] bg-[#FEF3C7]/80 border border-black/[0.04] p-4">
          <p className="text-xs font-medium text-[#B45309]">Expiring Soon</p>
          <p className="font-display text-2xl font-bold text-[#1E293B] mt-1 tabular-nums">
            {agreements.filter((a) => a.status === AgreementStatus.EXPIRING_SOON).length}
          </p>
        </div>
        <div className="rounded-[14px] bg-[#FEE2E2]/70 border border-black/[0.04] p-4">
          <p className="text-xs font-medium text-[#B91C1C]">Expired</p>
          <p className="font-display text-2xl font-bold text-[#1E293B] mt-1 tabular-nums">
            {agreements.filter((a) => a.status === AgreementStatus.EXPIRED).length}
          </p>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-[14px] border border-[#E2E8F0] p-3.5 flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[220px]">
          <Search className="w-4 h-4 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by partner name, agreement ID, or type..."
            className="w-full pl-9 pr-3 py-1.5 text-sm bg-[#F8F9FC] border border-[#E2E8F0] rounded-[9px] focus:bg-white focus:border-[#3B82F6] outline-none"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          aria-label="Filter agreements by status"
          className="px-3 py-1.5 text-sm bg-white border border-[#E2E8F0] rounded-[9px]"
        >
          <option value="ALL">All Statuses</option>
          {Object.values(AgreementStatus).map((st) => (
            <option key={st} value={st}>
              {st}
            </option>
          ))}
        </select>
        {(search || statusFilter !== 'ALL') && (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              setSearch('');
              setStatusFilter('ALL');
            }}
          >
            Reset
          </Button>
        )}
      </div>

      {/* Table */}
      {filtered.length === 0 ? (
        <EmptyState
          icon={FileSignature}
          title="No partner agreements found"
          description="Try clearing your search or status filter."
        />
      ) : (
        <div className="bg-white rounded-[16px] border border-[#E2E8F0] overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#E2E8F0] bg-[#F8F9FC]/70 text-[12px] font-semibold text-[#64748B]">
                  <th className="py-3 px-4">Partner</th>
                  <th className="py-3 px-4">Agreement</th>
                  <th className="py-3 px-4">Validity Window</th>
                  <th className="py-3 px-4">Days Left</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {filtered.map((a) => {
                  const daysLeft = daysFromToday(a.expiryDate);
                  return (
                    <tr
                      key={a.id}
                      onClick={() => setSelectedId(a.id)}
                      className="hover:bg-[#F8F9FC] transition-colors cursor-pointer"
                    >
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-3">
                          <AvatarInitials name={a.partnerName} tone="blue" />
                          <div className="min-w-0">
                            <p className="font-semibold text-[#1E293B] truncate">{a.partnerName}</p>
                            <p className="font-mono text-xs text-[#64748B]">{a.partnerId}</p>
                          </div>
                        </div>
                      </td>
                      <td className="py-3.5 px-4">
                        <p className="font-medium text-[#1E293B]">{a.agreementType}</p>
                        <p className="text-xs text-[#64748B] font-mono">
                          {a.id} · {a.version}
                        </p>
                      </td>
                      <td className="py-3.5 px-4 text-xs text-[#475569] tabular-nums whitespace-nowrap">
                        {formatDate(a.effectiveDate)} → {formatDate(a.expiryDate)}
                      </td>
                      <td className="py-3.5 px-4 tabular-nums font-semibold text-xs whitespace-nowrap">
                        {a.status === AgreementStatus.DRAFT ? (
                          <span className="text-slate-400">Draft</span>
                        ) : daysLeft < 0 ? (
                          <span className="text-[#DC2626]">{Math.abs(daysLeft)}d overdue</span>
                        ) : daysLeft <= 45 ? (
                          <span className="text-[#D97706]">{daysLeft} days</span>
                        ) : (
                          <span className="text-[#15803D]">{daysLeft} days</span>
                        )}
                      </td>
                      <td className="py-3.5 px-4">
                        <StatusBadge status={a.status} />
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        <Button
                          variant="secondary"
                          size="sm"
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedId(a.id);
                          }}
                        >
                          Details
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

      {/* Detail Drawer */}
      <SlideDrawer
        open={Boolean(selected)}
        onClose={() => setSelectedId(null)}
        title={selected?.agreementType || ''}
        subtitle={selected ? `${selected.id} · ${selected.partnerName}` : ''}
        headerExtra={selected ? <StatusBadge status={selected.status} /> : null}
      >
        {selected && (
          <div className="space-y-5">
            <div className="grid grid-cols-2 gap-4 rounded-[12px] bg-[#F8F9FC] border border-[#E2E8F0] p-4 text-sm">
              <div>
                <p className="text-xs text-[#64748B]">Partner Organization</p>
                <p className="font-semibold text-[#1E293B] mt-0.5">{selected.partnerName}</p>
                <p className="font-mono text-xs text-[#64748B]">{selected.partnerId}</p>
              </div>
              <div>
                <p className="text-xs text-[#64748B]">Agreement Version</p>
                <p className="font-semibold text-[#1E293B] mt-0.5">{selected.version}</p>
                <p className="text-xs text-[#64748B]">
                  Auto-renew: {selected.autoRenew ? 'Enabled' : 'Manual renewal'}
                </p>
              </div>
              <div>
                <p className="text-xs text-[#64748B]">Effective Date</p>
                <p className="font-medium text-[#1E293B] mt-0.5 tabular-nums">
                  {formatDate(selected.effectiveDate)}
                </p>
              </div>
              <div>
                <p className="text-xs text-[#64748B]">Expiry Date</p>
                <p className="font-medium text-[#1E293B] mt-0.5 tabular-nums">
                  {formatDate(selected.expiryDate)}
                </p>
              </div>
              <div>
                <p className="text-xs text-[#64748B]">Partner Signatory</p>
                <p className="font-medium text-[#1E293B] mt-0.5">
                  {selected.signedByPartner || 'Pending signature'}
                </p>
              </div>
              <div>
                <p className="text-xs text-[#64748B]">Netlabs Countersignatory</p>
                <p className="font-medium text-[#1E293B] mt-0.5">
                  {selected.signedByNetlabs || 'Pending signature'}
                </p>
              </div>
            </div>

            {permissions.manageAgreements ? (
              <div className="rounded-[12px] border border-[#E2E8F0] p-4 space-y-3">
                <h4 className="font-display text-sm font-bold text-[#1E293B]">
                  Renewal Management
                </h4>
                <p className="text-xs text-[#64748B]">
                  Initiate renewal outreach or finalize a 12-month countersigned agreement renewal.
                </p>
                <div className="flex flex-wrap gap-2">
                  {selected.status !== AgreementStatus.RENEWAL_IN_PROGRESS &&
                    selected.status !== AgreementStatus.ACTIVE && (
                      <Button
                        variant="secondary"
                        size="sm"
                        onClick={() => initiateAgreementRenewal(selected.id)}
                      >
                        <RefreshCw className="w-3.5 h-3.5" />
                        Initiate Renewal
                      </Button>
                    )}
                  <Button
                    variant="primary"
                    size="sm"
                    onClick={() => setConfirmRenew(selected)}
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    Complete 12-Month Renewal
                  </Button>
                </div>
              </div>
            ) : (
              <div className="rounded-[12px] bg-[#F8F9FC] border border-[#E2E8F0] p-3.5 flex items-center gap-2.5 text-xs text-[#64748B]">
                <ShieldCheck className="w-4 h-4 text-[#3B82F6] shrink-0" />
                <span>
                  Agreement renewals are executed by Netlabs Partner Managers.
                </span>
              </div>
            )}
          </div>
        )}
      </SlideDrawer>

      <ConfirmModal
        open={Boolean(confirmRenew)}
        title="Complete 12-Month Agreement Renewal"
        description={`Confirm renewal of ${confirmRenew?.agreementType} (${confirmRenew?.id}) for ${confirmRenew?.partnerName}? Expiry will extend by 365 days and status will update to Active.`}
        confirmLabel="Confirm Renewal"
        onCancel={() => setConfirmRenew(null)}
        onConfirm={() => {
          if (confirmRenew) completeAgreementRenewal(confirmRenew.id);
          setConfirmRenew(null);
        }}
      />
    </div>
  );
};
