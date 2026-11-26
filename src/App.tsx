/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { AuthLanding } from './components/AuthLanding';
import { ErrorBoundary } from './components/ErrorBoundary';
import { GlobalSearchModal, QuickCreateModal, ToastContainer } from './components/GlobalModals';
import { ShlCrestIcon } from './components/ShlBrandMark';
import { TopNavShell } from './components/TopNavShell';
import { NexusProvider, useNexus } from './context/NexusContext';

// Internal Staff CRM Modules (14 Modules)
import { CrmDashboard } from './modules/crm/CrmDashboard';
import { LeadsModule } from './modules/crm/LeadsModule';
import { ContactsModule, OrganizationsModule } from './modules/crm/ContactsOrgsModule';
import { OpportunitiesModule } from './modules/crm/OpportunitiesModule';
import {
  ProgramsEventsModule,
  StudentsModule,
  TasksCalendarModule,
} from './modules/crm/ProgramsStudentsTasksModule';
import {
  CampaignsModule,
  CommunicationsModule,
  SupportCrmModule,
} from './modules/crm/EngagementSupportModule';
import {
  AutomationModule,
  ReportsAnalyticsModule,
  SettingsModule,
} from './modules/crm/IntelligenceSettingsModule';

// External Customer / Student / Institutional Partner Portal Views (11 Views)
import { PortalDashboard, PortalDiscover } from './modules/portal/PortalDashboardDiscover';
import {
  PortalAppointments,
  PortalEnquiries,
  PortalRegistrations,
} from './modules/portal/PortalEnquiriesRegistrations';
import {
  PortalDocuments,
  PortalMessages,
  PortalSupport,
} from './modules/portal/PortalWalletMessagesSupport';
import {
  PortalAchievements,
  PortalFeedback,
  PortalProfile,
} from './modules/portal/PortalFeedbackAchievementsProfile';

function WorkspaceRouter() {
  const { authReady, authUser, portalMode, activeCrmModule, activePortalModule } = useNexus();

  if (!authReady) {
    return (
      <div className="min-h-screen bg-[#080E1B] text-white flex flex-col items-center justify-center p-6">
        <ShlCrestIcon className="w-12 h-12 mb-4" />
        <p className="font-editorial text-xl font-semibold">NEXUS CRM</p>
        <p className="text-xs text-[#F2B528] mt-1">Connecting to Social House Learning...</p>
      </div>
    );
  }

  if (!authUser) {
    return <AuthLanding />;
  }

  const renderCrmModule = () => {
    switch (activeCrmModule) {
      case 'dashboard':
        return <CrmDashboard />;
      case 'leads':
        return <LeadsModule />;
      case 'contacts':
        return <ContactsModule />;
      case 'organizations':
        return <OrganizationsModule />;
      case 'opportunities':
        return <OpportunitiesModule />;
      case 'students':
        return <StudentsModule />;
      case 'programs':
        return <ProgramsEventsModule />;
      case 'tasks':
        return <TasksCalendarModule />;
      case 'communications':
        return <CommunicationsModule />;
      case 'campaigns':
        return <CampaignsModule />;
      case 'support':
        return <SupportCrmModule />;
      case 'reports':
        return <ReportsAnalyticsModule />;
      case 'automation':
        return <AutomationModule />;
      case 'settings':
        return <SettingsModule />;
      default:
        return <CrmDashboard />;
    }
  };

  const renderPortalModule = () => {
    switch (activePortalModule) {
      case 'dashboard':
        return <PortalDashboard />;
      case 'discover':
        return <PortalDiscover />;
      case 'enquiries':
        return <PortalEnquiries />;
      case 'registrations':
        return <PortalRegistrations />;
      case 'appointments':
        return <PortalAppointments />;
      case 'documents':
        return <PortalDocuments />;
      case 'messages':
        return <PortalMessages />;
      case 'support':
        return <PortalSupport />;
      case 'feedback':
        return <PortalFeedback />;
      case 'achievements':
        return <PortalAchievements />;
      case 'profile':
        return <PortalProfile />;
      default:
        return <PortalDashboard />;
    }
  };

  return (
    <TopNavShell>
      {portalMode === 'crm' ? renderCrmModule() : renderPortalModule()}
      <GlobalSearchModal />
      <QuickCreateModal />
    </TopNavShell>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <NexusProvider>
        <WorkspaceRouter />
        <ToastContainer />
      </NexusProvider>
    </ErrorBoundary>
  );
}
