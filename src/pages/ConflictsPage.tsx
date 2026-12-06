import React, { useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  Database,
  Scale,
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
import { ConflictStatus, OwnershipConflict } from '../types/domain';
import { formatDate } from '../utils/formatters';

export const ConflictsPage: React.FC = () => {
  const {
    permissions,
    conflicts,
    routeFilter,
    markConflictUnderReview,
    resolveConflict,
  } = useApp();

  const [search, setSearch] = useState(routeFilter.search ?? '');
  const [statusFilter, setStatusFilter] = useState<string>(routeFilter.status ?? 'ALL');
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const [winnerChoice, setWinnerChoice] = useState<'Direct' | 'PrimaryPartner' | 'SecondaryPartner'>('Direct');
  const [resolutionNotes, setResolutionNotes] = useState('');
  const [noteError, setNoteError] = useState('');
  const [confirmOpen, setConfirmOpen] = useState(false);

  useEffect(() => {
    if (routeFilter.status) setStatusFilter(routeFilter.status);
    if (routeFilter.search) setSearch(routeFilter.search);
  }, [routeFilter]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return conflicts.filter((c) => {
      if (statusFilter !== 'ALL' && c.status !== statusFilter) return false;
      if (
        q &&
        !c.customerName.toLowerCase().includes(q) &&
        !c.id.toLowerCase().includes(q) &&
        !c.primaryClaimant.toLowerCase().includes(q) &&
        !c.secondaryClaimant.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [conflicts, search, statusFilter]);

  const selected: OwnershipConflict | null = useMemo(
    () => conflicts.find((c) => c.id === selectedId) ?? null,
    [conflicts, selectedId]
  );

  useEffect(() => {
    if (selected) {
      setWinnerChoice(selected.primaryClaimantType === 'Direct' ? 'Direct' : 'PrimaryPartner');
      setResolutionNotes(selected.resolutionNotes || '');
      setNoteError('');
    }
  }, [selected]);

  const handleRequestResolve = () => {
    if (!resolutionNotes.trim() || resolutionNotes.trim().length < 10) {
      setNoteError('Provide concise adjudication notes (at least 10 characters) for audit traceability.');
      return;
    }
    setNoteError('');
    setConfirmOpen(true);
  };

  return (
    <div className="space-y-5">
      {/* KPI Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
        <div className="rounded-[14px] bg-[#FCE7F3]/80 border border-black/[0.04] p-4">
          <p className="text-xs font-medium text-[#BE185D]">Open Conflicts</p>
          <p className="font-display text-2xl font-bold text-[#1E293B] mt-1 tabular-nums">
            {conflicts.filter((c) => c.status === ConflictStatus.OPEN).length}
          </p>
        </div>
        <div className="rounded-[14px] bg-[#FFF1E6]/85 border border-black/[0.04] p-4">
          <p className="text-xs font-medium text-[#C2410C]">Under Review</p>
          <p className="font-display text-2xl font-bold text-[#1E293B] mt-1 tabular-nums">
            {conflicts.filter((c) => c.status === ConflictStatus.UNDER_REVIEW).length}
          </p>
        </div>
        <div className="rounded-[14px] bg-[#DCFCE7]/80 border border-black/[0.04] p-4">
          <p className="text-xs font-medium text-[#15803D]">Resolved</p>
          <p className="font-display text-2xl font-bold text-[#1E293B] mt-1 tabular-nums">
            {conflicts.filter((c) => c.status === ConflictStatus.RESOLVED).length}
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
            placeholder="Search conflict ID, customer, or claimants..."
            className="w-full pl-9 pr-3 py-1.5 text-sm bg-[#F8F9FC] border border-[#E2E8F0] rounded-[9px] focus:bg-white focus:border-[#EC4899] outline-none"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          aria-label="Filter conflicts by status"
          className="px-3 py-1.5 text-sm bg-white border border-[#E2E8F0] rounded-[9px]"
        >
          <option value="ALL">All Statuses</option>
          {Object.values(ConflictStatus).map((st) => (
            <option key={st} value={st}>
              {st}
            </option>
          ))}
        </select>
      </div>

      {/* Table */}
      {filtered.length === 0 ? (
        <EmptyState
          icon={Scale}
          title="No ownership conflicts found"
          description="All customer ownership claims matching this filter are clear."
        />
      ) : (
        <div className="bg-white rounded-[16px] border border-[#E2E8F0] overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#E2E8F0] bg-[#F8F9FC]/70 text-[12px] font-semibold text-[#64748B]">
                  <th className="py-3 px-4">Customer Account</th>
                  <th className="py-3 px-4">Conflict Type</th>
                  <th className="py-3 px-4">Claimants</th>
                  <th className="py-3 px-4">Detected</th>
                  <th className="py-3 px-4">Status</th>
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
                        <AvatarInitials name={c.customerName} tone="rose" />
                        <div className="min-w-0">
                          <p className="font-semibold text-[#1E293B] truncate">{c.customerName}</p>
                          <p className="font-mono text-xs text-[#64748B]">
                            {c.id} · {c.normalizedDomain}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="py-3.5 px-4 text-xs font-semibold text-[#BE185D] whitespace-nowrap">
                      {c.conflictType}
                    </td>
                    <td className="py-3.5 px-4 text-xs">
                      <p className="font-semibold text-[#1E293B]">{c.primaryClaimant}</p>
                      <p className="text-[#64748B]">vs {c.secondaryClaimant}</p>
                    </td>
                    <td className="py-3.5 px-4 text-xs text-[#64748B] tabular-nums whitespace-nowrap">
                      {formatDate(c.detectedAt)}
                    </td>
                    <td className="py-3.5 px-4">
                      <StatusBadge status={c.status} />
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
                        {c.status === ConflictStatus.RESOLVED ? 'View' : 'Adjudicate'}
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Conflict Resolution Drawer */}
      <SlideDrawer
        open={Boolean(selected)}
        onClose={() => setSelectedId(null)}
        title={selected ? `${selected.customerName} — ${selected.conflictType}` : ''}
        subtitle={selected ? `${selected.id} · Domain: ${selected.normalizedDomain}` : ''}
        headerExtra={selected ? <StatusBadge status={selected.status} /> : null}
      >
        {selected && (
          <div className="space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div className="rounded-[12px] bg-[#F8F9FC] border border-[#E2E8F0] p-4">
                <p className="text-[11px] font-semibold text-[#64748B]">Primary / Incumbent Claimant</p>
                <p className="text-sm font-bold text-[#1E293B] mt-1">{selected.primaryClaimant}</p>
                <p className="text-xs text-[#64748B] mt-0.5">{selected.primaryClaimantType} Track</p>
              </div>
              <div className="rounded-[12px] bg-[#FCE7F3]/40 border border-[#FBCFE8] p-4">
                <p className="text-[11px] font-semibold text-[#BE185D]">Competing Registration</p>
                <p className="text-sm font-bold text-[#1E293B] mt-1">{selected.secondaryClaimant}</p>
                <p className="text-xs text-[#64748B] mt-0.5">
                  {selected.secondaryClaimantPartnerId || 'Submitted Claim'}
                </p>
              </div>
            </div>

            <div className="rounded-[12px] bg-[#CCFBF1]/35 border border-[#99F6E4] p-4">
              <div className="flex items-center gap-2 text-xs font-bold text-[#0F766E]">
                <Database className="w-4 h-4" />
                <span>Zoho CRM - Simulated Integration Evidence</span>
              </div>
              <p className="text-xs text-[#1E293B] mt-2 leading-relaxed">{selected.crmEvidence}</p>
            </div>

            {selected.status === ConflictStatus.RESOLVED ? (
              <div className="rounded-[12px] bg-[#DCFCE7]/60 border border-[#BBF7D0] p-4 space-y-1.5">
                <div className="flex items-center gap-2 text-sm font-bold text-[#15803D]">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Resolution Finalized ({formatDate(selected.resolvedAt)})</span>
                </div>
                <p className="text-sm font-semibold text-[#1E293B]">{selected.resolutionOutcome}</p>
                <p className="text-xs text-[#475569]">{selected.resolutionNotes}</p>
              </div>
            ) : permissions.resolveConflicts ? (
              <div className="rounded-[12px] border border-[#E2E8F0] p-4 space-y-4">
                <div className="flex items-center justify-between">
                  <h4 className="font-display text-sm font-bold text-[#1E293B]">
                    Ownership Resolution Decision
                  </h4>
                  {selected.status === ConflictStatus.OPEN && (
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => markConflictUnderReview(selected.id)}
                    >
                      Mark Under Review
                    </Button>
                  )}
                </div>

                <div className="space-y-2">
                  <p className="text-xs font-semibold text-[#1E293B]">Assign Final Ownership To:</p>
                  {selected.primaryClaimantType === 'Direct' ? (
                    <label className="flex items-center gap-2.5 p-3 rounded-[10px] border border-[#E2E8F0] cursor-pointer hover:bg-slate-50">
                      <input
                        type="radio"
                        name="winner"
                        checked={winnerChoice === 'Direct'}
                        onChange={() => setWinnerChoice('Direct')}
                      />
                      <span className="text-sm font-medium text-[#1E293B]">
                        Retain as Direct Account — {selected.primaryClaimant}
                      </span>
                    </label>
                  ) : (
                    <label className="flex items-center gap-2.5 p-3 rounded-[10px] border border-[#E2E8F0] cursor-pointer hover:bg-slate-50">
                      <input
                        type="radio"
                        name="winner"
                        checked={winnerChoice === 'PrimaryPartner'}
                        onChange={() => setWinnerChoice('PrimaryPartner')}
                      />
                      <span className="text-sm font-medium text-[#1E293B]">
                        Award to Incumbent Partner — {selected.primaryClaimant}
                      </span>
                    </label>
                  )}

                  <label className="flex items-center gap-2.5 p-3 rounded-[10px] border border-[#E2E8F0] cursor-pointer hover:bg-slate-50">
                    <input
                      type="radio"
                      name="winner"
                      checked={winnerChoice === 'SecondaryPartner'}
                      onChange={() => setWinnerChoice('SecondaryPartner')}
                    />
                    <span className="text-sm font-medium text-[#1E293B]">
                      Award to Competing Partner — {selected.secondaryClaimant}
                    </span>
                  </label>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#1E293B] mb-1.5">
                    Adjudication Notes <span className="text-[#EF4444]">*</span>
                  </label>
                  <textarea
                    rows={3}
                    value={resolutionNotes}
                    onChange={(e) => setResolutionNotes(e.target.value)}
                    placeholder="Document CRM verification, customer authorization letter, or sales approval rationale..."
                    className="w-full px-3.5 py-2 text-sm border border-[#E2E8F0] rounded-[9px] focus:border-[#7C3AED] outline-none"
                  />
                  {noteError && <p className="mt-1 text-xs text-[#EF4444]">{noteError}</p>}
                </div>

                <Button variant="primary" onClick={handleRequestResolve}>
                  Finalize Conflict Resolution
                </Button>
              </div>
            ) : (
              <div className="rounded-[12px] bg-[#F8F9FC] border border-[#E2E8F0] p-3.5 flex items-center gap-2.5 text-xs text-[#64748B]">
                <ShieldCheck className="w-4 h-4 text-[#EC4899] shrink-0" />
                <span>
                  Ownership conflict resolution is restricted to Sales / Account Managers.
                </span>
              </div>
            )}
          </div>
        )}
      </SlideDrawer>

      <ConfirmModal
        open={confirmOpen}
        title="Confirm Ownership Conflict Resolution"
        description={`Finalize conflict ${selected?.id} for ${selected?.customerName}? This will update account ownership in the Customer Registry and log an audit entry.`}
        confirmLabel="Confirm & Resolve"
        onCancel={() => setConfirmOpen(false)}
        onConfirm={() => {
          if (selected) {
            resolveConflict(selected.id, winnerChoice, resolutionNotes);
          }
          setConfirmOpen(false);
        }}
      />
    </div>
  );
};
