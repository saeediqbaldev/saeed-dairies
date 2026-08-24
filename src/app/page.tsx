'use client';

import React, { useState, useEffect } from 'react';
import { Header } from '@/components/layout/Header';
import { Sidebar, ActiveModuleId } from '@/components/layout/Sidebar';
import { NotificationDrawer } from '@/components/layout/NotificationDrawer';
import { AuthModal } from '@/components/common/AuthModal';
import { ProfileSettingsModal } from '@/components/common/ProfileSettingsModal';
import { ApprovalRequestsModal } from '@/components/common/ApprovalRequestsModal';
import { FarmManagementModal } from '@/components/common/FarmManagementModal';
import { PWAInstallToast } from '@/components/common/PWAInstallToast';
import { ErrorBoundary } from '@/components/common/ErrorBoundary';

import { DashboardModule } from '@/components/modules/DashboardModule';
import { HerdModule } from '@/components/modules/HerdModule';
import { MilkModule } from '@/components/modules/MilkModule';
import { HealthModule } from '@/components/modules/HealthModule';
import { BreedingModule } from '@/components/modules/BreedingModule';
import { FeedModule } from '@/components/modules/FeedModule';
import { FinanceModule } from '@/components/modules/FinanceModule';
import { EmployeeModule } from '@/components/modules/EmployeeModule';
import { InventoryModule } from '@/components/modules/InventoryModule';
import { CropModule } from '@/components/modules/CropModule';
import { AnalyticsModule } from '@/components/modules/AnalyticsModule';
import { ScoringModule } from '@/components/modules/ScoringModule';
import { UserManagementModule } from '@/components/modules/UserManagementModule';

import { useI18n } from '@/lib/i18n/context';
import { useAuth } from '@/lib/auth/context';
import { ShieldAlert, Lock } from 'lucide-react';

export default function Home() {
  const { t, isRtl } = useI18n();
  const { hasAccess, currentUser, isAdminOrChief } = useAuth();

  const [activeModule, setActiveModule] = useState<ActiveModuleId>('dashboard');
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [isApprovalsModalOpen, setIsApprovalsModalOpen] = useState(false);
  const [isFarmModalOpen, setIsFarmModalOpen] = useState(false);

  // Register PWA service worker on mount
  useEffect(() => {
    if (typeof window !== 'undefined' && 'serviceWorker' in navigator) {
      navigator.serviceWorker
        .register('/sw.js')
        .then(() => console.log('Saeed Dairies PWA Service Worker Registered'))
        .catch(err => console.log('Service Worker registration failed:', err));
    }
  }, []);

  // Permission guard for modules
  const checkPermission = (modId: ActiveModuleId): boolean => {
    if (modId === 'dashboard') return true;
    if (modId === 'userManagement') {
      return isAdminOrChief;
    }

    const map: Record<string, any> = {
      herd: 'canAccessHerd',
      milk: 'canAccessMilk',
      health: 'canAccessHealth',
      breeding: 'canAccessBreeding',
      feed: 'canAccessFeed',
      finance: 'canAccessFinance',
      employees: 'canAccessEmployees',
      inventory: 'canAccessInventory',
      crops: 'canAccessCrops',
      analytics: 'canAccessAnalytics',
      scoring: 'canAccessScoring',
    };

    const permKey = map[modId];
    return permKey ? hasAccess(permKey) : true;
  };

  const isAllowed = checkPermission(activeModule);

  const renderModuleContent = () => {
    if (!isAllowed) {
      return (
        <div className="flex min-h-[60vh] flex-col items-center justify-center rounded-3xl border border-border bg-white p-8 text-center shadow-sm dark:bg-slate-900">
          <div className="flex h-16 w-16 items-center justify-center rounded-3xl bg-rose-50 text-rose-500 dark:bg-rose-950/40">
            <Lock className="h-8 w-8" />
          </div>
          <h2 className="mt-4 text-xl font-bold text-slate-900 dark:text-white">
            {t.common.accessDenied}
          </h2>
          <p className="mt-1 max-w-md text-xs text-slate-500 dark:text-slate-400">
            {t.common.noPermission}
          </p>
          <div className="mt-5 flex gap-3">
            <button
              onClick={() => setActiveModule('dashboard')}
              className="rounded-xl border border-border bg-slate-50 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100 dark:bg-slate-800 dark:text-slate-200"
            >
              Back to Dashboard
            </button>
            <button
              onClick={() => setIsAuthModalOpen(true)}
              className="rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-700"
            >
              Switch Account (Login as Admin)
            </button>
          </div>
        </div>
      );
    }

    switch (activeModule) {
      case 'dashboard':
        return <DashboardModule onNavigate={setActiveModule} />;
      case 'herd':
        return <HerdModule />;
      case 'milk':
        return <MilkModule />;
      case 'health':
        return <HealthModule />;
      case 'breeding':
        return <BreedingModule />;
      case 'feed':
        return <FeedModule />;
      case 'finance':
        return <FinanceModule />;
      case 'employees':
        return <EmployeeModule />;
      case 'inventory':
        return <InventoryModule />;
      case 'crops':
        return <CropModule />;
      case 'analytics':
        return <AnalyticsModule />;
      case 'scoring':
        return <ScoringModule />;
      case 'userManagement':
        return <UserManagementModule />;
      default:
        return <DashboardModule onNavigate={setActiveModule} />;
    }
  };

  return (
    <div className={`flex min-h-screen ${isRtl ? 'dir-rtl' : 'dir-ltr'}`}>
      {/* Sidebar Navigation */}
      <Sidebar activeModule={activeModule} setActiveModule={setActiveModule} />

      {/* Main Content Area */}
      <div className="flex flex-1 flex-col overflow-hidden min-w-0">
        {/* Top Header */}
        <Header
          onOpenNotifications={() => setIsNotificationsOpen(true)}
          onOpenProfileModal={() => setIsProfileModalOpen(true)}
          onOpenAuthModal={() => setIsAuthModalOpen(true)}
          onOpenApprovalsModal={() => setIsApprovalsModalOpen(true)}
          onOpenFarmManagement={() => setIsFarmModalOpen(true)}
        />

        {/* Dynamic Page Workspace wrapped in ErrorBoundary */}
        <main className="flex-1 overflow-y-auto overflow-x-hidden p-3 sm:p-5 lg:p-6 xl:p-8 max-w-full">
          <div className="mx-auto max-w-[1650px] w-full">
            <ErrorBoundary fallbackTitle={`Error rendering ${activeModule} module`}>
              {renderModuleContent()}
            </ErrorBoundary>
          </div>
        </main>
      </div>

      {/* Slide-over Drawers and Modals with Universal ESC & Outside-Click Listeners */}
      <NotificationDrawer
        isOpen={isNotificationsOpen}
        onClose={() => setIsNotificationsOpen(false)}
        onNavigateModule={modId => {
          setIsNotificationsOpen(false);
          setActiveModule(modId as ActiveModuleId);
        }}
      />

      <ProfileSettingsModal
        isOpen={isProfileModalOpen}
        onClose={() => setIsProfileModalOpen(false)}
        onOpenFarmManagement={() => setIsFarmModalOpen(true)}
      />

      <AuthModal
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
      />

      <ApprovalRequestsModal
        isOpen={isApprovalsModalOpen}
        onClose={() => setIsApprovalsModalOpen(false)}
      />

      <FarmManagementModal
        isOpen={isFarmModalOpen}
        onClose={() => setIsFarmModalOpen(false)}
      />

      {/* PWA Floating Install Banner at bottom center */}
      <PWAInstallToast />
    </div>
  );
}
