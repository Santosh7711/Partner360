import React, { useMemo, useRef, useState, useEffect } from 'react';
import {
  AlertTriangle,
  Bell,
  Building2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  FileSignature,
  Handshake,
  LayoutDashboard,
  Lock,
  LogOut,
  Menu,
  RotateCcw,
  Scale,
  Search,
  Settings,
  UserCheck,
  X,
} from 'lucide-react';
import { isFeatureEnabled } from '../../config/features';
import { ROLE_LABELS } from '../../config/roles';
import { useApp } from '../../context/AppContext';
import { EnabledRouteKey, UserRole } from '../../types/domain';
import { NetlabsLogo } from '../ui/NetlabsLogo';
import { AvatarInitials } from '../ui/SharedPrimitives';

interface NavItemConfig {
  key: EnabledRouteKey;
  label: string;
  partnerLabel?: string;
  icon: React.ComponentType<{ className?: string }>;
  section: 'WORKSPACE' | 'SYSTEM';
  featureKey: Parameters<typeof isFeatureEnabled>[0];
  visible: boolean;
  badgeCount?: number;
}

interface SearchHit {
  id: string;
  title: string;
  subtitle: string;
  category: string;
  route: EnabledRouteKey;
  filter?: Record<string, string>;
}

const PAGE_META: Record<EnabledRouteKey, { title: string; partnerTitle?: string }> = {
  dashboard: { title: 'Dashboard', partnerTitle: 'Partner Workspace' },
  partners: { title: 'Partners', partnerTitle: 'My Partner Profile & Onboarding' },
  agreements: { title: 'Agreements', partnerTitle: 'My Agreements' },
  customers: { title: 'Customers', partnerTitle: 'My Registered Customers' },
  'opportunity-locks': { title: 'Opportunity Locks', partnerTitle: 'My Opportunity Locks' },
  conflicts: { title: 'Conflict Resolution' },
  notifications: { title: 'Notifications' },
  settings: { title: 'Settings' },
};

export const AppShell: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const {
    currentUser,
    permissions,
    allUsers,
    activeRoute,
    navigate,
    switchUser,
    signOut,
    resetDemoData,
    partners,
    agreements,
    customers,
    opportunityLocks,
    conflicts,
    unreadNotificationCount,
    blockedRouteNotice,
    dismissBlockedNotice,
    toastMessage,
  } = useApp();

  const [collapsed, setCollapsed] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchOpen, setSearchOpen] = useState(false);
  const [roleMenuOpen, setRoleMenuOpen] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);

  const searchRef = useRef<HTMLDivElement>(null);
  const roleRef = useRef<HTMLDivElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      const target = e.target as Node;
      if (searchRef.current && !searchRef.current.contains(target)) setSearchOpen(false);
      if (roleRef.current && !roleRef.current.contains(target)) setRoleMenuOpen(false);
      if (profileRef.current && !profileRef.current.contains(target)) setProfileMenuOpen(false);
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const isPartner = currentUser.role === UserRole.PARTNER;

  const navItems: NavItemConfig[] = useMemo(() => {
    const items: NavItemConfig[] = [
      {
        key: 'dashboard',
        label: 'Dashboard',
        icon: LayoutDashboard,
        section: 'WORKSPACE',
        featureKey: 'partnerManagement',
        visible: permissions.viewDashboard,
      },
      {
        key: 'partners',
        label: 'Partners',
        partnerLabel: 'My Profile',
        icon: Handshake,
        section: 'WORKSPACE',
        featureKey: 'partnerManagement',
        visible: permissions.viewPartners,
      },
      {
        key: 'agreements',
        label: 'Agreements',
        partnerLabel: 'My Agreements',
        icon: FileSignature,
        section: 'WORKSPACE',
        featureKey: 'agreementManagement',
        visible: permissions.viewAgreements,
      },
      {
        key: 'customers',
        label: 'Customers',
        partnerLabel: 'My Customers',
        icon: Building2,
        section: 'WORKSPACE',
        featureKey: 'customerManagement',
        visible: permissions.viewCustomers,
      },
      {
        key: 'opportunity-locks',
        label: 'Opportunity Locks',
        partnerLabel: 'My Locks',
        icon: Lock,
        section: 'WORKSPACE',
        featureKey: 'opportunityProtection',
        visible: permissions.viewOpportunityLocks,
      },
      {
        key: 'conflicts',
        label: 'Conflict Resolution',
        icon: Scale,
        section: 'WORKSPACE',
        featureKey: 'conflictResolution',
        visible: permissions.viewConflicts,
      },
      {
        key: 'notifications',
        label: 'Notifications',
        icon: Bell,
        section: 'SYSTEM',
        featureKey: 'notifications',
        visible: permissions.viewNotifications,
        badgeCount: unreadNotificationCount,
      },
      {
        key: 'settings',
        label: 'Settings',
        icon: Settings,
        section: 'SYSTEM',
        featureKey: 'settings',
        visible: permissions.viewSettings,
      },
    ];
    return items.filter((item) => item.visible && isFeatureEnabled(item.featureKey));
  }, [permissions, unreadNotificationCount]);

  // Permission-aware & enabled-module-only global search
  const searchResults = useMemo<SearchHit[]>(() => {
    const q = searchQuery.trim().toLowerCase();
    if (q.length < 2) return [];
    const hits: SearchHit[] = [];

    if (permissions.viewPartners && isFeatureEnabled('partnerManagement')) {
      partners.forEach((p) => {
        if (
          p.companyName.toLowerCase().includes(q) ||
          p.id.toLowerCase().includes(q) ||
          p.domain.toLowerCase().includes(q) ||
          p.primaryContactName.toLowerCase().includes(q)
        ) {
          hits.push({
            id: p.id,
            title: p.companyName,
            subtitle: `${p.id} · ${p.status} · ${p.region}`,
            category: 'Partner',
            route: 'partners',
            filter: { search: p.id },
          });
        }
      });
    }

    if (permissions.viewAgreements && isFeatureEnabled('agreementManagement')) {
      agreements.forEach((a) => {
        if (
          a.partnerName.toLowerCase().includes(q) ||
          a.id.toLowerCase().includes(q) ||
          a.agreementType.toLowerCase().includes(q)
        ) {
          hits.push({
            id: a.id,
            title: `${a.agreementType} — ${a.partnerName}`,
            subtitle: `${a.id} · ${a.status} · Expires ${a.expiryDate}`,
            category: 'Agreement',
            route: 'agreements',
            filter: { search: a.id },
          });
        }
      });
    }

    if (permissions.viewCustomers && isFeatureEnabled('customerManagement')) {
      customers.forEach((c) => {
        if (
          c.companyName.toLowerCase().includes(q) ||
          c.normalizedDomain.toLowerCase().includes(q) ||
          c.id.toLowerCase().includes(q) ||
          c.businessId.toLowerCase().includes(q)
        ) {
          hits.push({
            id: c.id,
            title: c.companyName,
            subtitle: `${c.normalizedDomain} · ${c.ownershipType} · ${c.validationStatus}`,
            category: 'Customer',
            route: 'customers',
            filter: { search: c.id },
          });
        }
      });
    }

    if (permissions.viewOpportunityLocks && isFeatureEnabled('opportunityProtection')) {
      opportunityLocks.forEach((l) => {
        if (
          l.opportunityTitle.toLowerCase().includes(q) ||
          l.customerName.toLowerCase().includes(q) ||
          l.partnerName.toLowerCase().includes(q) ||
          l.id.toLowerCase().includes(q)
        ) {
          hits.push({
            id: l.id,
            title: l.opportunityTitle,
            subtitle: `${l.customerName} · ${l.status}`,
            category: 'Opportunity Lock',
            route: 'opportunity-locks',
            filter: { search: l.id },
          });
        }
      });
    }

    if (permissions.viewConflicts && isFeatureEnabled('conflictResolution')) {
      conflicts.forEach((conf) => {
        if (
          conf.customerName.toLowerCase().includes(q) ||
          conf.id.toLowerCase().includes(q) ||
          conf.primaryClaimant.toLowerCase().includes(q) ||
          conf.secondaryClaimant.toLowerCase().includes(q)
        ) {
          hits.push({
            id: conf.id,
            title: `${conf.customerName} (${conf.conflictType})`,
            subtitle: `${conf.id} · ${conf.status}`,
            category: 'Conflict',
            route: 'conflicts',
            filter: { search: conf.id },
          });
        }
      });
    }

    return hits.slice(0, 8);
  }, [searchQuery, permissions, partners, agreements, customers, opportunityLocks, conflicts]);

  const workspaceNav = navItems.filter((n) => n.section === 'WORKSPACE');
  const systemNav = navItems.filter((n) => n.section === 'SYSTEM');

  const pageTitle = isPartner
    ? PAGE_META[activeRoute].partnerTitle || PAGE_META[activeRoute].title
    : PAGE_META[activeRoute].title;

  const renderNavContent = (isCompact: boolean) => (
    <div className="flex flex-col h-full bg-white">
      {/* Brand header */}
      <div
        className={`h-16 flex items-center border-b border-[#E2E8F0]/80 shrink-0 ${
          isCompact ? 'justify-center px-2' : 'justify-between px-4'
        }`}
      >
        <button
          type="button"
          onClick={() => {
            navigate('dashboard');
            setMobileNavOpen(false);
          }}
          className="text-left focus-visible:outline-2 focus-visible:outline-[#7C3AED] rounded-lg cursor-pointer"
          aria-label="NETLABS Partner360 Home"
        >
          <NetlabsLogo collapsed={isCompact} size="sm" />
        </button>

        {!isCompact && (
          <button
            type="button"
            onClick={() => setCollapsed(true)}
            className="hidden lg:inline-flex p-1.5 rounded-lg text-[#64748B] hover:text-[#1E293B] hover:bg-slate-100 transition-colors cursor-pointer"
            aria-label="Collapse sidebar"
            title="Collapse sidebar"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
        )}
      </div>

      {isCompact && (
        <div className="hidden lg:flex justify-center pt-2.5">
          <button
            type="button"
            onClick={() => setCollapsed(false)}
            className="p-1.5 rounded-lg text-[#64748B] hover:text-[#1E293B] hover:bg-slate-100 transition-colors cursor-pointer"
            aria-label="Expand sidebar"
            title="Expand sidebar"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Navigation groups */}
      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-6" aria-label="Primary navigation">
        <div>
          {!isCompact && (
            <p className="px-2.5 mb-2 text-[11px] font-semibold tracking-wider text-slate-400">
              WORKSPACE
            </p>
          )}
          <ul className="space-y-1">
            {workspaceNav.map((item) => {
              const Icon = item.icon;
              const active = activeRoute === item.key;
              const displayLabel = isPartner && item.partnerLabel ? item.partnerLabel : item.label;
              return (
                <li key={item.key}>
                  <button
                    type="button"
                    onClick={() => {
                      navigate(item.key);
                      setMobileNavOpen(false);
                    }}
                    title={isCompact ? displayLabel : undefined}
                    className={`w-full flex items-center gap-3 rounded-[10px] transition-all duration-150 cursor-pointer ${
                      isCompact ? 'justify-center px-2 py-2.5' : 'px-3 py-2.5'
                    } ${
                      active
                        ? 'bg-[#F3E8FF] text-[#7C3AED] font-semibold ring-1 ring-inset ring-[#DDD6FE]/80'
                        : 'text-[#475569] hover:bg-[#F8F9FC] hover:text-[#1E293B] font-medium'
                    }`}
                  >
                    <Icon
                      className={`w-[18px] h-[18px] shrink-0 ${
                        active ? 'text-[#7C3AED]' : 'text-[#64748B]'
                      }`}
                      aria-hidden="true"
                    />
                    {!isCompact && <span className="text-[13.5px] truncate">{displayLabel}</span>}
                  </button>
                </li>
              );
            })}
          </ul>
        </div>

        <div className="pt-4 border-t border-[#E2E8F0]/80">
          {!isCompact && (
            <p className="px-2.5 mb-2 text-[11px] font-semibold tracking-wider text-slate-400">
              SYSTEM
            </p>
          )}
          <ul className="space-y-1">
            {systemNav.map((item) => {
              const Icon = item.icon;
              const active = activeRoute === item.key;
              return (
                <li key={item.key}>
                  <button
                    type="button"
                    onClick={() => {
                      navigate(item.key);
                      setMobileNavOpen(false);
                    }}
                    title={isCompact ? item.label : undefined}
                    className={`w-full flex items-center justify-between gap-2 rounded-[10px] transition-all duration-150 cursor-pointer ${
                      isCompact ? 'justify-center px-2 py-2.5 relative' : 'px-3 py-2.5'
                    } ${
                      active
                        ? 'bg-[#F3E8FF] text-[#7C3AED] font-semibold ring-1 ring-inset ring-[#DDD6FE]/80'
                        : 'text-[#475569] hover:bg-[#F8F9FC] hover:text-[#1E293B] font-medium'
                    }`}
                  >
                    <span className="flex items-center gap-3 min-w-0">
                      <Icon
                        className={`w-[18px] h-[18px] shrink-0 ${
                          active ? 'text-[#7C3AED]' : 'text-[#64748B]'
                        }`}
                        aria-hidden="true"
                      />
                      {!isCompact && <span className="text-[13.5px] truncate">{item.label}</span>}
                    </span>
                    {item.badgeCount && item.badgeCount > 0 ? (
                      <span
                        className={`tabular-nums text-[11px] font-semibold rounded-md ${
                          isCompact
                            ? 'absolute top-1 right-1 bg-[#F97316] text-white w-4 h-4 flex items-center justify-center text-[10px]'
                            : 'px-1.5 py-0.5 bg-[#FFF1E6] text-[#C2410C]'
                        }`}
                      >
                        {item.badgeCount}
                      </span>
                    ) : null}
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      </nav>

      {/* Sidebar Bottom User Profile */}
      <div className="p-3 border-t border-[#E2E8F0]/80 shrink-0">
        <div
          className={`flex items-center gap-2.5 rounded-[11px] bg-[#F8F9FC] border border-[#E2E8F0]/70 p-2 ${
            isCompact ? 'justify-center' : ''
          }`}
        >
          <AvatarInitials name={currentUser.name} tone="auto" size="sm" />
          {!isCompact && (
            <div className="min-w-0 flex-1">
              <p className="text-[13px] font-semibold text-[#1E293B] truncate leading-tight">
                {currentUser.name}
              </p>
              <p className="text-[11px] text-[#64748B] truncate mt-0.5">
                {ROLE_LABELS[currentUser.role]}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#F8F9FC] flex text-[#1E293B]">
      {/* Desktop Collapsible Sidebar (230px expanded / 72px collapsed) */}
      <aside
        className={`hidden lg:flex flex-col fixed inset-y-0 left-0 z-30 bg-white border-r border-[#E2E8F0] transition-all duration-200 ${
          collapsed ? 'w-[72px]' : 'w-[230px]'
        }`}
      >
        {renderNavContent(collapsed)}
      </aside>

      {/* Mobile Drawer Sidebar */}
      {mobileNavOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-900/30 backdrop-blur-[1px]"
            onClick={() => setMobileNavOpen(false)}
          />
          <aside className="relative z-10 w-[250px] max-w-[82vw] h-full bg-white shadow-xl border-r border-[#E2E8F0]">
            <button
              type="button"
              onClick={() => setMobileNavOpen(false)}
              className="absolute top-4 right-3 p-1.5 rounded-lg text-[#64748B] hover:bg-slate-100"
              aria-label="Close navigation menu"
            >
              <X className="w-4 h-4" />
            </button>
            {renderNavContent(false)}
          </aside>
        </div>
      )}

      {/* Main Content Wrapper */}
      <div
        className={`flex-1 flex flex-col min-w-0 transition-all duration-200 ${
          collapsed ? 'lg:pl-[72px]' : 'lg:pl-[230px]'
        }`}
      >
        {/* Compact White Header */}
        <header className="sticky top-0 z-20 h-16 bg-white/95 backdrop-blur-sm border-b border-[#E2E8F0] shadow-[0_1px_2px_rgba(15,23,42,0.025)] px-4 sm:px-6 flex items-center justify-between gap-3">
          {/* Left: Mobile menu + Page Title */}
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileNavOpen(true)}
              className="lg:hidden p-2 -ml-1 rounded-lg text-[#64748B] hover:text-[#1E293B] hover:bg-slate-100 cursor-pointer"
              aria-label="Open navigation menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="min-w-0">
              <h1 className="font-display text-[17px] sm:text-[18px] font-bold text-[#1E293B] truncate leading-tight">
                {pageTitle}
              </h1>
              <p className="hidden sm:block text-[11.5px] text-[#64748B] truncate">
                NETLABS Partner360 · {ROLE_LABELS[currentUser.role]}
              </p>
            </div>
          </div>

          {/* Center: Global Search (permission-scoped & enabled modules only) */}
          <div ref={searchRef} className="relative flex-1 max-w-md hidden md:block">
            <div className="relative">
              <Search
                className="w-4 h-4 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchQuery}
                onFocus={() => setSearchOpen(true)}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setSearchOpen(true);
                }}
                placeholder={
                  isPartner
                    ? 'Search your customers, agreements, locks...'
                    : 'Search partners, customers, agreements, conflicts...'
                }
                aria-label="Global search"
                className="w-full pl-9 pr-3 py-1.5 text-[13.5px] bg-[#F8F9FC] border border-[#E2E8F0] rounded-[9px] text-[#1E293B] placeholder:text-[#94A3B8] focus:bg-white focus:border-[#7C3AED] focus:ring-2 focus:ring-[#7C3AED]/15 transition-all outline-none"
              />
            </div>

            {searchOpen && searchQuery.trim().length >= 2 && (
              <div className="absolute left-0 right-0 mt-1.5 bg-white rounded-[12px] border border-[#E2E8F0] shadow-lg overflow-hidden z-40">
                {searchResults.length === 0 ? (
                  <div className="px-4 py-5 text-center text-xs text-[#64748B]">
                    No matching records found within your permitted Phase 1 workspace.
                  </div>
                ) : (
                  <ul className="divide-y divide-slate-100 max-h-80 overflow-y-auto">
                    {searchResults.map((hit) => (
                      <li key={`${hit.category}-${hit.id}`}>
                        <button
                          type="button"
                          onClick={() => {
                            navigate({ route: hit.route, filter: hit.filter });
                            setSearchOpen(false);
                            setSearchQuery('');
                          }}
                          className="w-full px-4 py-2.5 text-left hover:bg-[#F8F9FC] transition-colors flex items-center justify-between gap-3 cursor-pointer"
                        >
                          <div className="min-w-0">
                            <p className="text-[13px] font-medium text-[#1E293B] truncate">
                              {hit.title}
                            </p>
                            <p className="text-[11.5px] text-[#64748B] truncate">{hit.subtitle}</p>
                          </div>
                          <span className="text-[11px] font-medium text-[#7C3AED] shrink-0">
                            {hit.category}
                          </span>
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            )}
          </div>

          {/* Right: Demo Mode indicator + Role Switcher + Notifications + User Profile */}
          <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
            <span
              className="hidden xl:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[8px] bg-[#FFF1E6] border border-[#FED7AA] text-[#C2410C] text-[11.5px] font-semibold whitespace-nowrap"
              title="Browser-based demonstration workspace with simulated Zoho CRM and LocalStorage persistence"
            >
              Demo Mode
            </span>

            {/* Demo Role Switcher */}
            <div ref={roleRef} className="relative">
              <button
                type="button"
                onClick={() => {
                  setRoleMenuOpen((v) => !v);
                  setProfileMenuOpen(false);
                }}
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-[9px] border border-[#E2E8F0] bg-white hover:bg-slate-50 text-xs font-medium text-[#1E293B] transition-colors cursor-pointer whitespace-nowrap"
                aria-haspopup="listbox"
                aria-expanded={roleMenuOpen}
              >
                <UserCheck className="w-3.5 h-3.5 text-[#7C3AED]" aria-hidden="true" />
                <span className="hidden sm:inline max-w-[130px] truncate">
                  {ROLE_LABELS[currentUser.role]}
                </span>
                <ChevronDown className="w-3.5 h-3.5 text-[#64748B]" aria-hidden="true" />
              </button>

              {roleMenuOpen && (
                <div className="absolute right-0 mt-2 w-72 bg-white rounded-[14px] border border-[#E2E8F0] shadow-[0_14px_34px_-8px_rgba(15,23,42,0.14)] py-1.5 z-40">
                  <div className="px-3 py-1.5 border-b border-slate-100">
                    <p className="text-[11px] font-semibold text-[#64748B]">
                      Switch Demo Role Persona
                    </p>
                  </div>
                  <div className="py-1">
                    {allUsers.map((u) => {
                      const isSelected = u.id === currentUser.id;
                      return (
                        <button
                          key={u.id}
                          type="button"
                          onClick={() => {
                            switchUser(u.id);
                            setRoleMenuOpen(false);
                          }}
                          className={`w-full px-3 py-2 text-left transition-colors flex items-center justify-between gap-2 cursor-pointer ${
                            isSelected ? 'bg-[#F3E8FF] text-[#7C3AED]' : 'hover:bg-slate-50 text-[#1E293B]'
                          }`}
                        >
                          <div className="min-w-0">
                            <p className="text-xs font-semibold truncate">{u.name}</p>
                            <p className="text-[11px] text-[#64748B] truncate">
                              {u.personaLabel || ROLE_LABELS[u.role]}
                            </p>
                          </div>
                          {isSelected && (
                            <span className="text-[11px] font-semibold text-[#7C3AED] shrink-0">
                              Active
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            {/* Notification Bell */}
            <button
              type="button"
              onClick={() => navigate('notifications')}
              className="relative p-2 rounded-[9px] text-[#64748B] hover:text-[#1E293B] hover:bg-slate-100 transition-colors cursor-pointer"
              aria-label={`Notifications (${unreadNotificationCount} unread)`}
              title="Notifications"
            >
              <Bell className="w-[18px] h-[18px]" />
              {unreadNotificationCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 min-w-[17px] h-[17px] px-1 rounded-full bg-[#F97316] text-white text-[10px] font-bold flex items-center justify-center tabular-nums">
                  {unreadNotificationCount}
                </span>
              )}
            </button>

            {/* User Profile Dropdown */}
            <div ref={profileRef} className="relative">
              <button
                type="button"
                onClick={() => {
                  setProfileMenuOpen((v) => !v);
                  setRoleMenuOpen(false);
                }}
                className="flex items-center gap-2 pl-1 pr-1.5 py-1 rounded-[10px] hover:bg-slate-50 transition-colors cursor-pointer"
                aria-label="User profile menu"
              >
                <AvatarInitials name={currentUser.name} tone="violet" size="sm" />
                <ChevronDown className="w-3.5 h-3.5 text-[#64748B] hidden sm:block" />
              </button>

              {profileMenuOpen && (
                <div className="absolute right-0 mt-2 w-64 bg-white rounded-[14px] border border-[#E2E8F0] shadow-[0_14px_34px_-8px_rgba(15,23,42,0.14)] py-1.5 z-40">
                  <div className="px-3.5 py-2.5 border-b border-slate-100">
                    <p className="text-sm font-semibold text-[#1E293B]">{currentUser.name}</p>
                    <p className="text-xs text-[#64748B] truncate">{currentUser.email}</p>
                    <p className="text-[11px] text-[#7C3AED] font-medium mt-1">
                      {currentUser.title} · {ROLE_LABELS[currentUser.role]}
                    </p>
                  </div>
                  <div className="py-1">
                    <button
                      type="button"
                      onClick={() => {
                        resetDemoData();
                        setProfileMenuOpen(false);
                      }}
                      className="w-full px-3.5 py-2 text-left text-xs font-medium text-[#475569] hover:bg-slate-50 hover:text-[#1E293B] flex items-center gap-2 cursor-pointer"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      Reset Demo Data
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        signOut();
                        setProfileMenuOpen(false);
                      }}
                      className="w-full px-3.5 py-2 text-left text-xs font-medium text-[#DC2626] hover:bg-red-50 flex items-center gap-2 cursor-pointer"
                    >
                      <LogOut className="w-3.5 h-3.5" />
                      Sign Out (Demo Login)
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Disabled Route / Access Guard Banner */}
        {blockedRouteNotice && (
          <div className="mx-4 sm:mx-6 mt-4 px-4 py-3 rounded-[12px] bg-[#FEF3C7] border border-[#FDE68A] flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 text-sm text-[#92400E]">
              <AlertTriangle className="w-4 h-4 shrink-0" />
              <span>{blockedRouteNotice}</span>
            </div>
            <button
              type="button"
              onClick={dismissBlockedNotice}
              className="p-1 text-[#92400E] hover:bg-amber-200/50 rounded-md cursor-pointer"
              aria-label="Dismiss notice"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Main Viewport */}
        <main className="flex-1 px-4 sm:px-6 py-6 max-w-[1440px] w-full mx-auto min-w-0">
          {children}
        </main>
      </div>

      {/* Subtle Toast Feedback */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 z-50 bg-[#1E293B] text-white text-xs sm:text-sm font-medium px-4 py-2.5 rounded-[10px] shadow-lg flex items-center gap-2.5 max-w-md"
        >
          <span>{toastMessage}</span>
        </div>
      )}
    </div>
  );
};
