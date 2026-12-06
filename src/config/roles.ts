import { DemoUser, RolePermissionSet, UserRole } from '../types/domain';

export const ROLE_LABELS: Record<UserRole, string> = {
  [UserRole.MANAGEMENT]: 'Management',
  [UserRole.PARTNER_MANAGER]: 'Partner Manager',
  [UserRole.SALES_MANAGER]: 'Sales / Account Manager',
  [UserRole.PARTNER]: 'Partner',
  [UserRole.SYSTEM_ADMIN]: 'System Administrator',
};

export const ROLE_DESCRIPTIONS: Record<UserRole, string> = {
  [UserRole.MANAGEMENT]:
    'Organization-wide visibility across partner lifecycle, customer ownership, conflict summaries, and rule-based intelligence.',
  [UserRole.PARTNER_MANAGER]:
    'Reviews digital partner registrations, verifies onboarding checklists and documents, manages agreements, and activates partners.',
  [UserRole.SALES_MANAGER]:
    'Validates customer registrations against Zoho CRM, maps internal account ownership, manages opportunity locks, and resolves conflicts.',
  [UserRole.PARTNER]:
    'External partner portal strictly isolated to own profile, onboarding checklist, documents, agreements, customer registrations, and locks.',
  [UserRole.SYSTEM_ADMIN]:
    'Manages demo users, role permission matrix, simulated CRM integration settings, and audit history without business approval authority.',
};

/**
 * Default simplified Phase 1 permission matrix.
 * Note: System Administrators explicitly do NOT receive business approval authority
 * (partner activation, onboarding sign-off, lock approval, or conflict resolution).
 */
export const DEFAULT_ROLE_PERMISSIONS: Record<UserRole, RolePermissionSet> = {
  [UserRole.MANAGEMENT]: {
    viewDashboard: true,
    viewPartners: true,
    registerPartner: false,
    reviewOnboarding: false,
    activatePartner: false,
    viewAgreements: true,
    manageAgreements: false,
    viewCustomers: true,
    registerCustomer: false,
    validateCustomers: false,
    manageAccountOwnership: false,
    viewOpportunityLocks: true,
    requestOpportunityLock: false,
    approveOpportunityLock: false,
    viewConflicts: true,
    resolveConflicts: false,
    viewNotifications: true,
    viewSettings: false,
    manageSystemConfig: false,
  },
  [UserRole.PARTNER_MANAGER]: {
    viewDashboard: true,
    viewPartners: true,
    registerPartner: true,
    reviewOnboarding: true,
    activatePartner: true,
    viewAgreements: true,
    manageAgreements: true,
    viewCustomers: true,
    registerCustomer: false,
    validateCustomers: false,
    manageAccountOwnership: false,
    viewOpportunityLocks: false,
    requestOpportunityLock: false,
    approveOpportunityLock: false,
    viewConflicts: false,
    resolveConflicts: false,
    viewNotifications: true,
    viewSettings: false,
    manageSystemConfig: false,
  },
  [UserRole.SALES_MANAGER]: {
    viewDashboard: true,
    viewPartners: true, // Read-only partner directory visibility for account mapping
    registerPartner: false,
    reviewOnboarding: false,
    activatePartner: false,
    viewAgreements: false,
    manageAgreements: false,
    viewCustomers: true,
    registerCustomer: true,
    validateCustomers: true,
    manageAccountOwnership: true,
    viewOpportunityLocks: true,
    requestOpportunityLock: true,
    approveOpportunityLock: true,
    viewConflicts: true,
    resolveConflicts: true,
    viewNotifications: true,
    viewSettings: false,
    manageSystemConfig: false,
  },
  [UserRole.PARTNER]: {
    viewDashboard: true,
    viewPartners: true, // Own profile & onboarding only
    registerPartner: false,
    reviewOnboarding: false,
    activatePartner: false,
    viewAgreements: true, // Own agreements only
    manageAgreements: false,
    viewCustomers: true, // Own customers only
    registerCustomer: true, // Register new customer for own account
    validateCustomers: false,
    manageAccountOwnership: false,
    viewOpportunityLocks: true, // Own opportunity locks only
    requestOpportunityLock: true,
    approveOpportunityLock: false,
    viewConflicts: false,
    resolveConflicts: false,
    viewNotifications: true, // Own notifications only
    viewSettings: false,
    manageSystemConfig: false,
  },
  [UserRole.SYSTEM_ADMIN]: {
    viewDashboard: true,
    viewPartners: true, // Read-only directory inspection
    registerPartner: false,
    reviewOnboarding: false,
    activatePartner: false, // Explicitly no business approval authority
    viewAgreements: true, // Read-only
    manageAgreements: false,
    viewCustomers: true, // Read-only
    registerCustomer: false,
    validateCustomers: false,
    manageAccountOwnership: false,
    viewOpportunityLocks: true, // Read-only
    requestOpportunityLock: false,
    approveOpportunityLock: false, // Explicitly no business approval authority
    viewConflicts: true, // Read-only
    resolveConflicts: false, // Explicitly no business approval authority
    viewNotifications: true,
    viewSettings: true,
    manageSystemConfig: true,
  },
};

export const DEMO_USERS: DemoUser[] = [
  {
    id: 'usr-mgmt-01',
    name: 'Santosh Jena',
    firstName: 'Santosh',
    email: 'santosh.jena@netlabs-demo.com',
    role: UserRole.MANAGEMENT,
    title: 'VP, Partner Ecosystem',
    department: 'Executive Leadership',
    avatarInitials: 'SJ',
    personaLabel: 'Management — Santosh Jena',
    active: true,
  },
  {
    id: 'usr-pm-01',
    name: 'Ananya Sharma',
    firstName: 'Ananya',
    email: 'ananya.sharma@netlabs-demo.com',
    role: UserRole.PARTNER_MANAGER,
    title: 'Partner Operations Lead',
    department: 'Partner Alliances',
    avatarInitials: 'AS',
    personaLabel: 'Partner Manager — Ananya Sharma',
    active: true,
  },
  {
    id: 'usr-sales-01',
    name: 'Vikram Mehta',
    firstName: 'Vikram',
    email: 'vikram.mehta@netlabs-demo.com',
    role: UserRole.SALES_MANAGER,
    title: 'Enterprise Account Director',
    department: 'Enterprise Sales',
    avatarInitials: 'VM',
    personaLabel: 'Sales / Account Manager — Vikram Mehta',
    active: true,
  },
  {
    id: 'usr-partner-01',
    name: 'Priya Nair',
    firstName: 'Priya',
    email: 'priya.nair@cloudscale-demo.io',
    role: UserRole.PARTNER,
    title: 'Alliance Director',
    department: 'CloudScale Systems Pvt Ltd',
    avatarInitials: 'PN',
    partnerId: 'PTR-2026-001',
    personaLabel: 'Partner (Active) — CloudScale Systems',
    active: true,
  },
  {
    id: 'usr-partner-02',
    name: 'Rohan Kulkarni',
    firstName: 'Rohan',
    email: 'rohan.k@aetheredge-demo.com',
    role: UserRole.PARTNER,
    title: 'Managing Partner',
    department: 'AetherEdge Infra LLP',
    avatarInitials: 'RK',
    partnerId: 'PTR-2026-004',
    personaLabel: 'Partner (Onboarding) — AetherEdge Infra',
    active: true,
  },
  {
    id: 'usr-admin-01',
    name: 'Karthik Iyer',
    firstName: 'Karthik',
    email: 'karthik.iyer@netlabs-demo.com',
    role: UserRole.SYSTEM_ADMIN,
    title: 'Platform Systems Administrator',
    department: 'Enterprise IT & Security',
    avatarInitials: 'KI',
    personaLabel: 'System Admin — Karthik Iyer',
    active: true,
  },
];
