import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  AlertTriangle,
  ArrowRight,
  Bell,
  CheckCheck,
  CheckCircle2,
  Info,
  RefreshCw,
} from 'lucide-react';
import { Button, EmptyState } from '../components/ui/SharedPrimitives';
import { useApp } from '../context/AppContext';
import { NotificationCategory } from '../types/domain';
import { formatDateTime } from '../utils/formatters';

export const NotificationsPage: React.FC = () => {
  const {
    notifications,
    unreadNotificationCount,
    lastExpiryCheckAt,
    markNotificationRead,
    markAllNotificationsRead,
    runBrowserExpiryCheck,
    navigate,
  } = useApp();

  const [categoryFilter, setCategoryFilter] = useState<string>('ALL');
  const [unreadOnly, setUnreadOnly] = useState(false);

  const filtered = useMemo(
    () =>
      notifications.filter((n) => {
        if (categoryFilter !== 'ALL' && n.category !== categoryFilter) return false;
        if (unreadOnly && n.read) return false;
        return true;
      }),
    [notifications, categoryFilter, unreadOnly]
  );

  const severityIcon = (sev: 'info' | 'warning' | 'critical' | 'success') => {
    switch (sev) {
      case 'critical':
        return <AlertCircle className="w-4 h-4 text-[#DC2626]" />;
      case 'warning':
        return <AlertTriangle className="w-4 h-4 text-[#D97706]" />;
      case 'success':
        return <CheckCircle2 className="w-4 h-4 text-[#16A34A]" />;
      default:
        return <Info className="w-4 h-4 text-[#2563EB]" />;
    }
  };

  return (
    <div className="space-y-5">
      {/* Header Controls */}
      <div className="bg-white rounded-[16px] border border-[#E2E8F0] p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-lg font-bold text-[#1E293B]">
            Phase 1 Operational Notifications
          </h2>
          <p className="text-xs text-[#64748B] mt-1">
            Scoped strictly to partner onboarding, document verification, agreement renewal, customer registration, account ownership, opportunity lock expiry, and conflict resolution.
          </p>
          <p className="text-[11px] text-slate-400 mt-1">
            Last browser-based expiry refresh: {formatDateTime(lastExpiryCheckAt)} (runs on startup and manual refresh; no background daemon claimed).
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <Button variant="secondary" size="sm" onClick={runBrowserExpiryCheck}>
            <RefreshCw className="w-3.5 h-3.5 text-[#D97706]" />
            Run Expiry Check
          </Button>
          <Button
            variant="primary"
            size="sm"
            disabled={unreadNotificationCount === 0}
            onClick={markAllNotificationsRead}
          >
            <CheckCheck className="w-3.5 h-3.5" />
            Mark All Read ({unreadNotificationCount})
          </Button>
        </div>
      </div>

      {/* Category & Unread Filters */}
      <div className="bg-white rounded-[14px] border border-[#E2E8F0] p-3.5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => setCategoryFilter('ALL')}
            className={`px-3 py-1.5 rounded-[8px] text-xs font-medium transition-colors cursor-pointer ${
              categoryFilter === 'ALL'
                ? 'bg-[#FEF3C7] text-[#B45309] font-semibold'
                : 'text-[#64748B] hover:bg-slate-100'
            }`}
          >
            All Categories ({notifications.length})
          </button>
          {Object.values(NotificationCategory).map((cat) => {
            const count = notifications.filter((n) => n.category === cat).length;
            if (count === 0) return null;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setCategoryFilter(cat)}
                className={`px-3 py-1.5 rounded-[8px] text-xs font-medium transition-colors cursor-pointer ${
                  categoryFilter === cat
                    ? 'bg-[#FEF3C7] text-[#B45309] font-semibold'
                    : 'text-[#64748B] hover:bg-slate-100'
                }`}
              >
                {cat} ({count})
              </button>
            );
          })}
        </div>

        <label className="inline-flex items-center gap-2 text-xs font-medium text-[#475569] cursor-pointer">
          <input
            type="checkbox"
            checked={unreadOnly}
            onChange={(e) => setUnreadOnly(e.target.checked)}
            className="rounded border-slate-300"
          />
          Unread only
        </label>
      </div>

      {/* Notifications List */}
      {filtered.length === 0 ? (
        <EmptyState
          icon={Bell}
          title="No notifications in this view"
          description="You are caught up on all permitted Phase 1 alerts."
        />
      ) : (
        <div className="bg-white rounded-[16px] border border-[#E2E8F0] divide-y divide-slate-100 overflow-hidden">
          {filtered.map((n) => (
            <div
              key={n.id}
              className={`p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-colors ${
                n.read ? 'bg-white' : 'bg-[#FEF3C7]/25'
              }`}
            >
              <div className="flex items-start gap-3.5 min-w-0">
                <div className="w-9 h-9 rounded-xl bg-white border border-[#E2E8F0] flex items-center justify-center shrink-0 mt-0.5">
                  {severityIcon(n.severity)}
                </div>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2 text-[11.5px]">
                    <span className="font-semibold text-[#B45309]">{n.category}</span>
                    <span className="text-slate-300">·</span>
                    <span className="text-[#64748B] tabular-nums">{formatDateTime(n.createdAt)}</span>
                    {!n.read && (
                      <>
                        <span className="text-slate-300">·</span>
                        <span className="font-semibold text-[#7C3AED]">Unread</span>
                      </>
                    )}
                  </div>
                  <h3 className="text-sm font-semibold text-[#1E293B] mt-1">{n.title}</h3>
                  <p className="text-xs text-[#64748B] mt-0.5 leading-relaxed">{n.message}</p>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
                {!n.read && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => markNotificationRead(n.id)}
                  >
                    Mark read
                  </Button>
                )}
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => {
                    markNotificationRead(n.id);
                    navigate({ route: n.targetRoute, filter: n.targetFilter });
                  }}
                >
                  Open
                  <ArrowRight className="w-3.5 h-3.5" />
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
