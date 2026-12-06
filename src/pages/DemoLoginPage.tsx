import React, { useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Database,
  Handshake,
  Info,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { NetlabsLogo } from '../components/ui/NetlabsLogo';
import { AvatarInitials, Button } from '../components/ui/SharedPrimitives';
import { ROLE_DESCRIPTIONS, ROLE_LABELS } from '../config/roles';
import { useApp } from '../context/AppContext';

export const DemoLoginPage: React.FC = () => {
  const { allUsers, signInAs } = useApp();
  const [selectedUserId, setSelectedUserId] = useState(allUsers[0]?.id ?? '');

  const selectedUser = allUsers.find((u) => u.id === selectedUserId) ?? allUsers[0];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedUser) {
      signInAs(selectedUser.id);
    }
  };

  return (
    <div className="min-h-screen bg-white flex flex-col lg:flex-row">
      {/* Left Split: Premium Violet Brand Showcase */}
      <div className="relative lg:w-[44%] xl:w-[42%] bg-gradient-to-br from-[#7C3AED] via-[#6D28D9] to-[#4C1D95] text-white p-8 sm:p-10 lg:p-12 flex flex-col justify-between overflow-hidden shrink-0">
        {/* Subtle architectural light geometry */}
        <div
          className="pointer-events-none absolute -top-24 -right-24 w-80 h-80 rounded-full bg-[#A78BFA]/20 blur-3xl"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute -bottom-28 -left-20 w-72 h-72 rounded-full bg-[#F97316]/20 blur-3xl"
          aria-hidden="true"
        />

        <div className="relative z-10">
          <NetlabsLogo size="lg" inverted />

          <div className="mt-10 lg:mt-14 max-w-md">
            <h1 className="font-display text-3xl sm:text-[34px] font-bold tracking-tight leading-[1.16] text-white">
              Intelligent Partner &amp; Customer Management
            </h1>
            <p className="mt-4 text-sm sm:text-[15px] text-white/80 leading-relaxed">
              A focused, high-clarity workspace for partner onboarding, agreement lifecycle
              management, centralized customer registration, and conflict-free account ownership.
            </p>
          </div>

          <ul className="mt-9 space-y-4 max-w-md">
            <li className="flex items-start gap-3.5">
              <div className="w-9 h-9 rounded-[11px] bg-white/12 border border-white/15 flex items-center justify-center shrink-0 mt-0.5">
                <Handshake className="w-4.5 h-4.5 text-[#FED7AA]" />
              </div>
              <div>
                <p className="font-display text-sm font-semibold text-white">
                  Partner Onboarding &amp; Agreements
                </p>
                <p className="text-xs text-white/75 mt-0.5 leading-relaxed">
                  Digital registration with unique Partner IDs, document verification, checklists,
                  and renewal tracking.
                </p>
              </div>
            </li>

            <li className="flex items-start gap-3.5">
              <div className="w-9 h-9 rounded-[11px] bg-white/12 border border-white/15 flex items-center justify-center shrink-0 mt-0.5">
                <Database className="w-4.5 h-4.5 text-[#99F6E4]" />
              </div>
              <div>
                <p className="font-display text-sm font-semibold text-white">
                  Customer Ownership &amp; Opportunity Locks
                </p>
                <p className="text-xs text-white/75 mt-0.5 leading-relaxed">
                  Simulated Zoho CRM validation, internal account mapping, 90-day lock protection,
                  and audited conflict resolution.
                </p>
              </div>
            </li>

            <li className="flex items-start gap-3.5">
              <div className="w-9 h-9 rounded-[11px] bg-white/12 border border-white/15 flex items-center justify-center shrink-0 mt-0.5">
                <Sparkles className="w-4.5 h-4.5 text-[#E9D5FF]" />
              </div>
              <div>
                <p className="font-display text-sm font-semibold text-white">
                  Partner360 Intelligence
                </p>
                <p className="text-xs text-white/75 mt-0.5 leading-relaxed">
                  Deterministic rule-based insights surfacing onboarding bottlenecks, renewals,
                  duplicates, and conflicts.
                </p>
              </div>
            </li>
          </ul>
        </div>

        <div className="relative z-10 mt-10 pt-6 border-t border-white/15 flex items-center justify-between text-xs text-white/70">
          <span>NETLABS Partner360 · Phase 1</span>
          <span>5 Role-Based Workspaces</span>
        </div>
      </div>

      {/* Right Split: Clean White Interactive Sign-In Workspace */}
      <div className="flex-1 bg-[#F8F9FC]/60 lg:bg-white flex items-center justify-center p-6 sm:p-10 lg:p-12">
        <div className="w-full max-w-xl">
          <div className="flex flex-wrap items-start justify-between gap-3 pb-6 border-b border-[#E2E8F0]">
            <div>
              <h2 className="font-display text-2xl font-bold text-[#1E293B]">
                Sign in to your workspace
              </h2>
              <p className="text-sm text-[#64748B] mt-1">
                Choose a demonstration role persona to explore tailored dashboards and permissions.
              </p>
            </div>
            <span className="inline-flex items-center px-3 py-1 rounded-[9px] bg-[#FFF1E6] border border-[#FED7AA] text-[#C2410C] text-xs font-semibold whitespace-nowrap">
              Demo Mode
            </span>
          </div>

          <form onSubmit={handleSubmit} className="mt-6 space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {allUsers.map((user) => {
                const selected = user.id === selectedUserId;
                return (
                  <button
                    key={user.id}
                    type="button"
                    onClick={() => setSelectedUserId(user.id)}
                    className={`relative text-left p-4 rounded-[14px] border transition-all duration-150 cursor-pointer ${
                      selected
                        ? 'border-[#7C3AED] bg-[#FAF5FF] ring-2 ring-[#7C3AED]/15 shadow-[0_4px_14px_-4px_rgba(124,58,237,0.16)]'
                        : 'border-[#E2E8F0] bg-white hover:border-slate-300 hover:bg-[#F8F9FC]'
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <AvatarInitials name={user.name} tone="auto" size="md" />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-1.5">
                          <p className="text-sm font-semibold text-[#1E293B] truncate">
                            {user.name}
                          </p>
                          {selected && (
                            <CheckCircle2 className="w-4 h-4 text-[#7C3AED] shrink-0" />
                          )}
                        </div>
                        <p className="text-xs font-semibold text-[#7C3AED] mt-0.5">
                          {ROLE_LABELS[user.role]}
                        </p>
                        <p className="text-[11.5px] text-[#64748B] truncate mt-0.5">
                          {user.department}
                        </p>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>

            {selectedUser && (
              <div className="rounded-[13px] bg-[#F8F9FC] border border-[#E2E8F0] p-4 flex items-start gap-3">
                <ShieldCheck className="w-4.5 h-4.5 text-[#7C3AED] shrink-0 mt-0.5" />
                <div className="text-xs text-[#475569] leading-relaxed">
                  <span className="font-semibold text-[#1E293B]">
                    {ROLE_LABELS[selectedUser.role]} Scope:{' '}
                  </span>
                  {ROLE_DESCRIPTIONS[selectedUser.role]}
                </div>
              </div>
            )}

            <div className="pt-2 space-y-3">
              <Button type="submit" variant="primary" className="w-full py-2.5 text-sm">
                Continue as {selectedUser?.name}
                <ArrowRight className="w-4 h-4" />
              </Button>

              <div className="flex items-start gap-2 text-xs text-[#64748B] justify-center text-center sm:text-left">
                <Info className="w-4 h-4 shrink-0 text-slate-400 mt-0.5" />
                <span>
                  Browser-based demonstration sign-in only (not production authentication). State
                  persists locally in your browser.
                </span>
              </div>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};
