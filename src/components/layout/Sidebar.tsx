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
  X,
} from 'lucide-react';
import { useI18n } from '@/lib/i18n/context';
import { useTheme } from '@/lib/theme/context';
import { useAuth } from '@/lib/auth/context';
import { useData } from '@/lib/data/context';
import { ModuleAccessPermissions } from '@/lib/types';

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
  const { hasAccess, currentUser } = useAuth();
  const { animals, inventory, healthRecords } = useData();

  const activeWithdrawalCount = healthRecords.filter(
    h => h.withdrawalDays > 0 && h.status === 'Ongoing'
  ).length;
  const lowStockCount = inventory.filter(i => i.status === 'Low_Stock').length;

  const navItems: NavItem[] = [
    {
      id: 'dashboard',
      label: t.common.dashboard,
      icon: LayoutDashboard,
    },
    {
      id: 'herd',
      label: t.modules.herd,
      icon: Layers,
      permissionKey: 'canAccessHerd',
      badge: animals.length,
    },
    {
      id: 'milk',
      label: t.modules.milk,
      icon: Droplets,
      permissionKey: 'canAccessMilk',
    },
    {
      id: 'health',
      label: t.modules.health,
      icon: HeartPulse,
      permissionKey: 'canAccessHealth',
      badge: activeWithdrawalCount > 0 ? `${activeWithdrawalCount} Alert` : undefined,
    },
    {
      id: 'breeding',
      label: t.modules.breeding,
      icon: Dna,
      permissionKey: 'canAccessBreeding',
    },
    {
      id: 'feed',
      label: t.modules.feed,
      icon: UtensilsCrossed,
      permissionKey: 'canAccessFeed',
    },
    {
      id: 'finance',
      label: t.modules.finance,
      icon: CircleDollarSign,
      permissionKey: 'canAccessFinance',
    },
    {
      id: 'employees',
      label: t.modules.employees,
      icon: Users,
      permissionKey: 'canAccessEmployees',
    },
    {
      id: 'inventory',
      label: t.modules.inventory,
      icon: Package,
      permissionKey: 'canAccessInventory',
      badge: lowStockCount > 0 ? `${lowStockCount} Low` : undefined,
    },
    {
      id: 'crops',
      label: t.modules.crops,
      icon: Sprout,
      permissionKey: 'canAccessCrops',
    },
    {
      id: 'analytics',
      label: t.modules.analytics,
      icon: BarChart3,
      permissionKey: 'canAccessAnalytics',
    },
    {
      id: 'scoring',
      label: t.modules.scoring,
      icon: Award,
      permissionKey: 'canAccessScoring',
    },
    {
      id: 'userManagement',
      label: t.modules.userManagement,
      icon: ShieldCheck,
      badge: 'Admin',
    },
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
          {!sidebarCollapsed && (
            <div className="flex items-center gap-2.5 overflow-hidden">
              <div
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl font-black text-white text-xs shadow-sm"
                style={{ backgroundColor: activeColor.primary }}
              >
                SD
              </div>
              <div className="truncate">
                <p className="font-bold text-sm text-slate-900 dark:text-white leading-tight truncate">
                  Saeed Dairies
                </p>
                <p className="text-[10px] text-slate-500 dark:text-slate-400 leading-none">
                  Farm OS v2.6
                </p>
              </div>
            </div>
          )}

          {sidebarCollapsed && (
            <div
              className="mx-auto flex h-8 w-8 items-center justify-center rounded-xl font-black text-white text-xs shadow-sm"
              style={{ backgroundColor: activeColor.primary }}
            >
              SD
            </div>
          )}

          <button
            onClick={toggleSidebar}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
            title={sidebarCollapsed ? 'Expand' : 'Collapse'}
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
            const isAllowed = !item.permissionKey || hasAccess(item.permissionKey);
            const isSuperAdmin = currentUser?.username === 'Saeeddev';
            const isUserMgmt = item.id === 'userManagement';

            // Only super admin or managers can see user management
            if (isUserMgmt && !isSuperAdmin && currentUser?.role !== 'Farm Manager') {
              return null;
            }

            const isActive = activeModule === item.id;
            const Icon = item.icon;

            return (
              <button
                key={item.id}
                disabled={!isAllowed}
                onClick={() => {
                  if (isAllowed) {
                    setActiveModule(item.id);
                  }
                }}
                title={item.label}
                className={`group flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-xs font-semibold transition-all ${
                  isActive
                    ? 'text-white shadow-md'
                    : isAllowed
                    ? 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800/70'
                    : 'cursor-not-allowed opacity-40 text-slate-400'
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
                    <div className="flex items-center gap-1">
                      {!isAllowed && <Lock className="h-3 w-3 text-slate-400" />}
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
                  </div>
                )}
              </button>
            );
          })}
        </div>

        {/* Footer Quick Status */}
        {!sidebarCollapsed && (
          <div className="border-t border-border p-3">
            <div className="rounded-xl border border-emerald-500/20 bg-emerald-50/50 p-3 dark:bg-emerald-950/20">
              <div className="flex items-center justify-between text-xs font-semibold text-emerald-800 dark:text-emerald-300">
                <span>Saeed Herd Online</span>
                <span className="flex h-2 w-2 rounded-full bg-emerald-500 animate-pulse"></span>
              </div>
              <div className="mt-2 grid grid-cols-2 gap-2 text-[11px] text-slate-600 dark:text-slate-400">
                <div>
                  <span className="block text-slate-400 text-[10px]">Total Animals</span>
                  <span className="font-bold text-slate-800 dark:text-slate-200">
                    {animals.length} Head
                  </span>
                </div>
                <div>
                  <span className="block text-slate-400 text-[10px]">Today's Yield</span>
                  <span className="font-bold text-slate-800 dark:text-slate-200">120+ Liters</span>
                </div>
              </div>
            </div>
          </div>
        )}
      </aside>
    </>
  );
}
