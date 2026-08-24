'use client';

import React from 'react';
import {
  LayoutDashboard,
  Layers,
  Droplets,
  HeartPulse,
  Dna,
  UtensilsCrossed,
  CircleDollarSign,
  Users,
  Package,
  Sprout,
  BarChart3,
  Award,
  ShieldCheck,
  ChevronLeft,
  ChevronRight,
  Lock,
  Building2,
} from 'lucide-react';
import { useI18n } from '@/lib/i18n/context';
import { useTheme } from '@/lib/theme/context';
import { useAuth } from '@/lib/auth/context';
import { useData } from '@/lib/data/context';
import { ModuleAccessPermissions } from '@/lib/types';
import { Logo } from '../common/Logo';

export type ActiveModuleId =
  | 'dashboard'
  | 'herd'
  | 'milk'
  | 'health'
  | 'breeding'
  | 'feed'
  | 'finance'
  | 'employees'
  | 'inventory'
  | 'crops'
  | 'analytics'
  | 'scoring'
  | 'userManagement';

interface SidebarProps {
  activeModule: ActiveModuleId;
  setActiveModule: (module: ActiveModuleId) => void;
}

interface NavItem {
  id: ActiveModuleId;
  label: string;
  icon: React.ElementType;
  permissionKey?: keyof ModuleAccessPermissions;
  badge?: string | number;
}

export function Sidebar({ activeModule, setActiveModule }: SidebarProps) {
  const { t } = useI18n();
  const { activeColor, sidebarCollapsed, toggleSidebar } = useTheme();
  const { hasAccess, currentUser, isAdminOrChief } = useAuth();
  const { animals, inventory, healthRecords, farms, activeFarmId } = useData();

  const activeWithdrawalCount = healthRecords.filter(
    h => h.withdrawalDays > 0 && h.status === 'Ongoing'
  ).length;
  const lowStockCount = inventory.filter(i => i.status === 'Low_Stock').length;

  const canSeeHerd = hasAccess('canAccessHerd');
  const canSeeMilk = hasAccess('canAccessMilk');
  const canSeeHealth = hasAccess('canAccessHealth');
  const canSeeBreeding = hasAccess('canAccessBreeding');
  const canSeeFeed = hasAccess('canAccessFeed');
  const canSeeFinance = hasAccess('canAccessFinance');
  const canSeeEmployees = hasAccess('canAccessEmployees');
  const canSeeInventory = hasAccess('canAccessInventory');
  const canSeeCrops = hasAccess('canAccessCrops');
  const canSeeAnalytics = hasAccess('canAccessAnalytics');
  const canSeeScoring = hasAccess('canAccessScoring');

  const currentFarm = farms.find(f => f.id === activeFarmId);

  const navItems: NavItem[] = [
    {
      id: 'dashboard',
      label: t.common.dashboard,
      icon: LayoutDashboard,
    },
    ...(canSeeHerd
      ? [
          {
            id: 'herd' as ActiveModuleId,
            label: t.modules.herd,
            icon: Layers,
            permissionKey: 'canAccessHerd' as keyof ModuleAccessPermissions,
            badge: animals.length,
          },
        ]
      : []),
    ...(canSeeMilk
      ? [
          {
            id: 'milk' as ActiveModuleId,
            label: t.modules.milk,
            icon: Droplets,
            permissionKey: 'canAccessMilk' as keyof ModuleAccessPermissions,
          },
        ]
      : []),
    ...(canSeeHealth
      ? [
          {
            id: 'health' as ActiveModuleId,
            label: t.modules.health,
            icon: HeartPulse,
            permissionKey: 'canAccessHealth' as keyof ModuleAccessPermissions,
            badge: activeWithdrawalCount > 0 ? `${activeWithdrawalCount} Alert` : undefined,
          },
        ]
      : []),
    ...(canSeeBreeding
      ? [
          {
            id: 'breeding' as ActiveModuleId,
            label: t.modules.breeding,
            icon: Dna,
            permissionKey: 'canAccessBreeding' as keyof ModuleAccessPermissions,
          },
        ]
      : []),
    ...(canSeeFeed
      ? [
          {
            id: 'feed' as ActiveModuleId,
            label: t.modules.feed,
            icon: UtensilsCrossed,
            permissionKey: 'canAccessFeed' as keyof ModuleAccessPermissions,
          },
        ]
      : []),
    ...(canSeeFinance
      ? [
          {
            id: 'finance' as ActiveModuleId,
            label: t.modules.finance,
            icon: CircleDollarSign,
            permissionKey: 'canAccessFinance' as keyof ModuleAccessPermissions,
          },
        ]
      : []),
    ...(canSeeEmployees
      ? [
          {
            id: 'employees' as ActiveModuleId,
            label: t.modules.employees,
            icon: Users,
            permissionKey: 'canAccessEmployees' as keyof ModuleAccessPermissions,
          },
        ]
      : []),
    ...(canSeeInventory
      ? [
          {
            id: 'inventory' as ActiveModuleId,
            label: t.modules.inventory,
            icon: Package,
            permissionKey: 'canAccessInventory' as keyof ModuleAccessPermissions,
            badge: lowStockCount > 0 ? `${lowStockCount} Low` : undefined,
          },
        ]
      : []),
    ...(canSeeCrops
      ? [
          {
            id: 'crops' as ActiveModuleId,
            label: t.modules.crops,
            icon: Sprout,
            permissionKey: 'canAccessCrops' as keyof ModuleAccessPermissions,
          },
        ]
      : []),
    ...(canSeeAnalytics
      ? [
          {
            id: 'analytics' as ActiveModuleId,
            label: t.modules.analytics,
            icon: BarChart3,
            permissionKey: 'canAccessAnalytics' as keyof ModuleAccessPermissions,
          },
        ]
      : []),
    ...(canSeeScoring
      ? [
          {
            id: 'scoring' as ActiveModuleId,
            label: t.modules.scoring,
            icon: Award,
            permissionKey: 'canAccessScoring' as keyof ModuleAccessPermissions,
          },
        ]
      : []),
    ...(isAdminOrChief
      ? [
          {
            id: 'userManagement' as ActiveModuleId,
            label: t.modules.userManagement,
            icon: ShieldCheck,
            badge: 'Admin',
          },
        ]
      : []),
  ];

  return (
    <>
      <aside
        className={`sticky top-0 z-40 flex h-screen flex-col border-r border-border bg-white transition-all duration-300 dark:bg-slate-900 shrink-0 ${
          sidebarCollapsed ? 'w-20' : 'w-64 sm:w-72'
        }`}
      >
        {/* Top Brand Sidebar Area */}
        <div className="flex h-16 items-center justify-between px-4 border-b border-border">
          {!sidebarCollapsed ? (
            <div className="flex items-center gap-2 overflow-hidden">
              <Logo size={32} />
              <div className="truncate">
                <p className="font-black text-sm text-slate-900 dark:text-white leading-tight truncate">
                  Saeed Dairies
                </p>
                <p className="text-[10px] text-emerald-600 dark:text-emerald-400 font-semibold leading-none truncate">
                  {activeFarmId === 'all' ? 'Multi-Facility OS' : currentFarm?.name.split('-')[1] || 'Kasur Unit'}
                </p>
              </div>
            </div>
          ) : (
            <div className="mx-auto">
              <Logo size={32} />
            </div>
          )}

          <button
            onClick={toggleSidebar}
            className="rounded-xl p-1.5 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
            title={sidebarCollapsed ? 'Expand Sidebar' : 'Collapse Sidebar'}
          >
            {sidebarCollapsed ? (
              <ChevronRight className="h-4 w-4" />
            ) : (
              <ChevronLeft className="h-4 w-4" />
            )}
          </button>
        </div>

        {/* Navigation Links */}
        <div className="flex-1 overflow-y-auto p-3 space-y-1">
          {navItems.map(item => {
            const isActive = activeModule === item.id;
            const Icon = item.icon;

            return (
              <button
                key={item.id}
                onClick={() => setActiveModule(item.id)}
                title={item.label}
                className={`group flex w-full items-center gap-3 rounded-2xl px-3 py-2.5 text-xs font-semibold transition-all ${
                  isActive
                    ? 'text-white shadow-md'
                    : 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800/70'
                }`}
                style={{
                  backgroundColor: isActive ? activeColor.primary : undefined,
                }}
              >
                <Icon
                  className={`h-4 w-4 shrink-0 transition-transform group-hover:scale-110 ${
                    isActive ? 'text-white' : 'text-slate-500 dark:text-slate-400'
                  }`}
                  style={{
                    color: isActive ? '#ffffff' : undefined,
                  }}
                />

                {!sidebarCollapsed && (
                  <div className="flex flex-1 items-center justify-between overflow-hidden">
                    <span className="truncate">{item.label}</span>
                    {item.badge && (
                      <span
                        className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                          isActive
                            ? 'bg-white/20 text-white'
                            : typeof item.badge === 'string' && item.badge.includes('Alert')
                            ? 'bg-rose-100 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300'
                            : typeof item.badge === 'string' && item.badge.includes('Low')
                            ? 'bg-amber-100 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300'
                            : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300'
                        }`}
                      >
                        {item.badge}
                      </span>
                    )}
                  </div>
                )}
              </button>
            );
          })}
        </div>

        {/* Footer Role Badge with Avatar */}
        {!sidebarCollapsed && (
          <div className="border-t border-border p-3">
            <div className="rounded-2xl border border-border bg-slate-50 p-3 dark:bg-slate-800/60 flex items-center gap-2.5">
              {currentUser?.avatar ? (
                <img
                  src={currentUser.avatar}
                  alt={currentUser.fullName}
                  className="h-8 w-8 rounded-xl object-cover border border-emerald-500 shrink-0"
                />
              ) : (
                <div
                  className="flex h-8 w-8 items-center justify-center rounded-xl font-bold text-white text-xs shadow-sm shrink-0"
                  style={{ backgroundColor: activeColor.primary }}
                >
                  {currentUser?.fullName?.charAt(0) || 'S'}
                </div>
              )}
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between text-xs font-bold text-slate-800 dark:text-slate-200">
                  <span className="truncate">{currentUser?.fullName || 'Staff Member'}</span>
                  <span className="flex h-2 w-2 rounded-full bg-emerald-500 shrink-0"></span>
                </div>
                <p className="mt-0.5 text-[11px] text-emerald-600 dark:text-emerald-400 font-medium truncate">
                  {currentUser?.role || 'Staff'}
                </p>
              </div>
            </div>
          </div>
        )}
      </aside>
    </>
  );
}
