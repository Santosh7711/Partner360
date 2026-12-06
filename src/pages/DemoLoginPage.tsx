import React, { useState } from 'react';
import { ArrowRight, Info, ShieldCheck } from 'lucide-react';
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
    <div className="min-h-screen bg-[#F8F9FC] flex flex-col justify-center py-10 px-4 sm:px-6">
      <div className="max-w-3xl w-full mx-auto">
        <div className="flex justify-center mb-8">
          <NetlabsLogo size="lg" />
        </div>

        <div className="bg-white rounded-[16px] border border-[#E2E8F0] shadow-xs p-6 sm:p-8">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pb-5 border-b border-[#E2E8F0]">
            <div>
              <h1 className="font-display text-xl font-bold text-[#1E293B]">
                Sign in to Partner360 Workspace
              </h1>
              <p className="text-sm text-[#64748B] mt-1">
                Select a demonstration role persona to explore Phase 1 Partner &amp; Customer Management.
              </p>
            </div>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-[#FFF1E6] border border-[#FED7AA] text-[#C2410C] text-xs font-semibold whitespace-nowrap self-start">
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
                    className={`text-left p-4 rounded-[12px] border transition-all cursor-pointer ${
                      selected
                        ? 'border-[#7C3AED] bg-[#F3E8FF]/50 ring-2 ring-[#7C3AED]/15'
                        : 'border-[#E2E8F0] bg-white hover:border-slate-300 hover:bg-slate-50/70'
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <AvatarInitials
                        name={user.name}
                        tone={selected ? 'violet' : 'slate'}
                        size="md"
                      />
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-semibold text-[#1E293B] truncate">{user.name}</p>
                        <p className="text-xs font-medium text-[#7C3AED] mt-0.5">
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
              <div className="rounded-[12px] bg-[#F8F9FC] border border-[#E2E8F0] p-4 flex items-start gap-3">
                <ShieldCheck className="w-4 h-4 text-[#7C3AED] shrink-0 mt-0.5" />
                <div className="text-xs text-[#475569] leading-relaxed">
                  <span className="font-semibold text-[#1E293B]">
                    {ROLE_LABELS[selectedUser.role]} Scope:{' '}
                  </span>
                  {ROLE_DESCRIPTIONS[selectedUser.role]}
                </div>
              </div>
            )}

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-2">
              <div className="flex items-start gap-2 text-xs text-[#64748B]">
                <Info className="w-4 h-4 shrink-0 text-slate-400 mt-0.5" />
                <span>
                  Browser-based authentication for demonstration only. Data persists in LocalStorage.
                </span>
              </div>
              <Button type="submit" variant="primary" className="w-full sm:w-auto">
                Continue as {selectedUser?.firstName}
                <ArrowRight className="w-4 h-4" />
              </Button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};
