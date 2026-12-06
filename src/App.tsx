/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { AppShell } from './components/layout/AppShell';
import { AppProvider, useApp } from './context/AppContext';
import { AgreementsPage } from './pages/AgreementsPage';
import { ConflictsPage } from './pages/ConflictsPage';
import { CustomersPage } from './pages/CustomersPage';
import { DashboardPage } from './pages/DashboardPage';
import { DemoLoginPage } from './pages/DemoLoginPage';
import { NotificationsPage } from './pages/NotificationsPage';
import { OpportunityLocksPage } from './pages/OpportunityLocksPage';
import { PartnersPage } from './pages/PartnersPage';
import { SettingsPage } from './pages/SettingsPage';

const ActiveWorkspaceView: React.FC = () => {
  const { isAuthenticated, activeRoute } = useApp();

  if (!isAuthenticated) {
    return <DemoLoginPage />;
  }

  const renderPage = () => {
    switch (activeRoute) {
      case 'dashboard':
        return <DashboardPage />;
      case 'partners':
        return <PartnersPage />;
      case 'agreements':
        return <AgreementsPage />;
      case 'customers':
        return <CustomersPage />;
      case 'opportunity-locks':
        return <OpportunityLocksPage />;
      case 'conflicts':
        return <ConflictsPage />;
      case 'notifications':
        return <NotificationsPage />;
      case 'settings':
        return <SettingsPage />;
      default:
        return <DashboardPage />;
    }
  };

  return <AppShell>{renderPage()}</AppShell>;
};

export default function App() {
  return (
    <AppProvider>
      <ActiveWorkspaceView />
    </AppProvider>
  );
}
