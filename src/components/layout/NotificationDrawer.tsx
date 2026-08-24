'use client';

import React, { useState, useMemo } from 'react';
import {
  X,
  Bell,
  Clock,
  AlertTriangle,
  CheckCircle2,
  Calendar,
  AlertOctagon,
  Info,
  Layers,
  Droplets,
  HeartPulse,
  Dna,
  UtensilsCrossed,
  CircleDollarSign,
  Package,
  Sprout,
  Award,
  ChevronRight,
  Sparkles,
} from 'lucide-react';
import { useI18n } from '@/lib/i18n/context';
import { useTheme } from '@/lib/theme/context';
import { useAuth } from '@/lib/auth/context';
import { useData } from '@/lib/data/context';
import { useModalDismiss } from '@/lib/hooks/useModalDismiss';
import { formatTime12h, formatDateUTC5 } from '@/lib/dateUtils';

interface NotificationDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  onNavigateModule?: (moduleId: string) => void;
}

export function NotificationDrawer({
  isOpen,
  onClose,
  onNavigateModule,
}: NotificationDrawerProps) {
  const { t, language } = useI18n();
  const { activeColor } = useTheme();
  const { hasAccess } = useAuth();
  const {
    notifications,
    activities,
    markNotificationAsRead,
    markAllNotificationsAsRead,
  } = useData();

  const { modalRef, handleBackdropClick } = useModalDismiss({ isOpen, onClose });

  const [activeTab, setActiveTab] = useState<'alerts' | 'activities'>('alerts');
  const [showAllActivities, setShowAllActivities] = useState(false);

  // Permission flags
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

  // Filter notifications by active role permissions
  const filteredNotifications = useMemo(() => {
    return notifications.filter(n => {
      const mod = n.module?.toLowerCase() || '';
      if (mod.includes('finance') && !canSeeFinance) return false;
      if (mod.includes('health') && !canSeeHealth) return false;
      if (mod.includes('breeding') && !canSeeBreeding) return false;
      if (mod.includes('milk') && !canSeeMilk) return false;
      if (mod.includes('herd') && !canSeeHerd) return false;
      if (mod.includes('inventory') && !canSeeInventory) return false;
      if (mod.includes('feed') && !canSeeFeed) return false;
      if (mod.includes('crop') && !canSeeCrops) return false;
      if (mod.includes('scoring') && !canSeeScoring) return false;
      return true;
    });
  }, [notifications, canSeeFinance, canSeeHealth, canSeeBreeding, canSeeMilk, canSeeHerd, canSeeInventory, canSeeFeed, canSeeCrops, canSeeScoring]);

  // Filter activities by active role permissions
  const filteredActivities = useMemo(() => {
    return activities.filter(act => {
      const type = (act.entityType || act.module || '').toLowerCase();
      if (type.includes('finance') && !canSeeFinance) return false;
      if (type.includes('health') && !canSeeHealth) return false;
      if (type.includes('breeding') && !canSeeBreeding) return false;
      if (type.includes('milk') && !canSeeMilk) return false;
      if (type.includes('herd') && !canSeeHerd) return false;
      if (type.includes('inventory') && !canSeeInventory) return false;
      if (type.includes('feed') && !canSeeFeed) return false;
      if (type.includes('crop') && !canSeeCrops) return false;
      return true;
    });
  }, [activities, canSeeFinance, canSeeHealth, canSeeBreeding, canSeeMilk, canSeeHerd, canSeeInventory, canSeeFeed, canSeeCrops]);

  if (!isOpen) return null;

  const unreadCount = filteredNotifications.filter(n => !n.isRead).length;
  const displayedActivities = showAllActivities ? filteredActivities : filteredActivities.slice(0, 10);

  const getModuleIcon = (module: string) => {
    switch (module?.toLowerCase()) {
      case 'herd':
        return Layers;
      case 'milk':
        return Droplets;
      case 'health':
        return HeartPulse;
      case 'breeding':
        return Dna;
      case 'feed':
        return UtensilsCrossed;
      case 'finance':
        return CircleDollarSign;
      case 'inventory':
        return Package;
      case 'crops':
        return Sprout;
      case 'scoring':
        return Award;
      default:
        return Info;
    }
  };

  const getSeverityStyle = (severity: string) => {
    switch (severity) {
      case 'danger':
        return 'bg-rose-50 border-rose-200 text-rose-800 dark:bg-rose-950/40 dark:border-rose-900/60 dark:text-rose-300';
      case 'warning':
        return 'bg-amber-50 border-amber-200 text-amber-800 dark:bg-amber-950/40 dark:border-amber-900/60 dark:text-amber-300';
      case 'success':
        return 'bg-emerald-50 border-emerald-200 text-emerald-800 dark:bg-emerald-950/40 dark:border-emerald-900/60 dark:text-emerald-300';
      default:
        return 'bg-sky-50 border-sky-200 text-sky-800 dark:bg-sky-950/40 dark:border-sky-900/60 dark:text-sky-300';
    }
  };

  const getSeverityIcon = (severity: string) => {
    switch (severity) {
      case 'danger':
        return AlertOctagon;
      case 'warning':
        return AlertTriangle;
      case 'success':
        return CheckCircle2;
      default:
        return Info;
    }
  };

  return (
    <div
      onClick={handleBackdropClick}
      className="fixed inset-0 z-50 overflow-hidden bg-black/50 backdrop-blur-sm animate-in fade-in"
    >
      <div className="absolute inset-y-0 right-0 flex max-w-full pl-10">
        <div
          ref={modalRef}
          className="w-screen max-w-md bg-white shadow-2xl dark:bg-slate-900 border-l border-border flex flex-col"
        >
          {/* Top Header */}
          <div className="flex items-center justify-between border-b border-border px-5 py-4">
            <div className="flex items-center gap-2">
              <div
                className="flex h-8 w-8 items-center justify-center rounded-lg text-white shadow-sm"
                style={{ backgroundColor: activeColor.primary }}
              >
                <Bell className="h-4 w-4" />
              </div>
              <div>
                <h2 className="font-bold text-base text-slate-900 dark:text-white">
                  {t.common.notifications}
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Saeed Dairies Action Center (UTC+5)
                </p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200 transition"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* Navigation Tabs */}
          <div className="flex border-b border-border px-5 bg-slate-50/50 dark:bg-slate-900/50">
            <button
              onClick={() => setActiveTab('alerts')}
              className={`relative py-3 px-4 text-xs font-semibold transition ${
                activeTab === 'alerts'
                  ? 'text-slate-900 dark:text-white'
                  : 'text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200'
              }`}
            >
              <span className="flex items-center gap-1.5">
                <Sparkles className="h-3.5 w-3.5" />
                <span>{t.common.upcomingEvents}</span>
                {unreadCount > 0 && (
                  <span className="ml-1 rounded-full bg-rose-500 px-1.5 py-0.2 text-[10px] font-bold text-white">
                    {unreadCount}
                  </span>
                )}
              </span>
              {activeTab === 'alerts' && (
                <span
                  className="absolute inset-x-0 bottom-0 h-0.5"
                  style={{ backgroundColor: activeColor.primary }}
                />
              )}
            </button>

            <button
              onClick={() => setActiveTab('activities')}
              className={`relative py-3 px-4 text-xs font-semibold transition ${
                activeTab === 'activities'
                  ? 'text-slate-900 dark:text-white'
                  : 'text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200'
              }`}
            >
              <span className="flex items-center gap-1.5">
                <Clock className="h-3.5 w-3.5" />
                <span>{t.common.recentActivities}</span>
                <span className="ml-1 rounded-full bg-slate-200 px-1.5 py-0.2 text-[10px] font-bold text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                  {filteredActivities.length}
                </span>
              </span>
              {activeTab === 'activities' && (
                <span
                  className="absolute inset-x-0 bottom-0 h-0.5"
                  style={{ backgroundColor: activeColor.primary }}
                />
              )}
            </button>
          </div>

          {/* Drawer Body Content */}
          <div className="flex-1 overflow-y-auto p-5 space-y-3">
            {activeTab === 'alerts' ? (
              <>
                <div className="flex items-center justify-between pb-1">
                  <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                    Active Reminders & Health Alerts
                  </span>
                  {unreadCount > 0 && (
                    <button
                      onClick={markAllNotificationsAsRead}
                      className="text-[11px] font-semibold text-emerald-600 hover:underline dark:text-emerald-400"
                    >
                      Mark all as read
                    </button>
                  )}
                </div>

                {filteredNotifications.length === 0 ? (
                  <div className="py-12 text-center text-sm text-slate-400">
                    <CheckCircle2 className="mx-auto h-8 w-8 text-emerald-500 mb-2" />
                    No active notifications or alerts.
                  </div>
                ) : (
                  filteredNotifications.map(n => {
                    const SevIcon = getSeverityIcon(n.severity);
                    const titleText =
                      language === 'ur' && n.titleUrdu
                        ? n.titleUrdu
                        : language === 'ps' && n.titlePashto
                        ? n.titlePashto
                        : n.title;

                    const msgText =
                      language === 'ur' && n.messageUrdu
                        ? n.messageUrdu
                        : language === 'ps' && n.messagePashto
                        ? n.messagePashto
                        : n.message;

                    return (
                      <div
                        key={n.id}
                        className={`rounded-xl border p-3.5 transition-all relative ${getSeverityStyle(
                          n.severity
                        )} ${n.isRead ? 'opacity-70' : 'shadow-sm'}`}
                      >
                        <div className="flex items-start gap-2.5">
                          <SevIcon className="h-4 w-4 shrink-0 mt-0.5" />
                          <div className="flex-1">
                            <div className="flex items-center justify-between">
                              <h4 className="font-bold text-xs leading-tight">{titleText}</h4>
                              {!n.isRead && (
                                <span className="h-2 w-2 rounded-full bg-rose-500 shrink-0" />
                              )}
                            </div>
                            <p className="mt-1 text-[11px] opacity-90 leading-relaxed">
                              {msgText}
                            </p>

                            <div className="mt-2.5 flex items-center justify-between text-[10px] opacity-80 pt-1 border-t border-black/5 dark:border-white/10">
                              <div className="flex items-center gap-1 font-medium">
                                <Calendar className="h-3 w-3" />
                                <span>{n.module}</span>
                                {n.dueDate && <span>• Due: {formatDateUTC5(n.dueDate)}</span>}
                              </div>

                              <button
                                onClick={() => markNotificationAsRead(n.id)}
                                className="font-bold underline hover:opacity-100"
                              >
                                {n.isRead ? 'Read' : 'Mark Done'}
                              </button>
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })
                )}
              </>
            ) : (
              /* Recent Activities Timeline in UTC+5 (12-Hour) */
              <>
                <div className="flex items-center justify-between pb-1">
                  <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                    Recent Farm Activity Log (Live Stream)
                  </span>
                  <span className="text-[11px] text-slate-400 font-mono">
                    PKT / UTC+5 (12h)
                  </span>
                </div>

                <div className="relative pl-4 space-y-4 before:absolute before:left-1.5 before:top-2 before:bottom-2 before:w-0.5 before:bg-slate-200 dark:before:bg-slate-800">
                  {displayedActivities.map((act, index) => {
                    const ModIcon = getModuleIcon(act.module || act.entityType);
                    return (
                      <div key={act.id} className="relative group">
                        {/* Timeline Node */}
                        <div
                          className="absolute -left-[19px] top-1.5 flex h-4 w-4 items-center justify-center rounded-full border-2 border-white bg-slate-400 text-white shadow-sm dark:border-slate-900"
                          style={{
                            backgroundColor: index < 3 ? activeColor.primary : undefined,
                          }}
                        >
                          <span className="h-1.5 w-1.5 rounded-full bg-white" />
                        </div>

                        <div className="rounded-xl border border-border bg-slate-50/70 p-3 hover:bg-slate-100/70 dark:bg-slate-800/40 dark:hover:bg-slate-800/80 transition">
                          <div className="flex items-center justify-between text-[10px]">
                            <span className="flex items-center gap-1 font-bold text-slate-700 dark:text-slate-300">
                              <ModIcon className="h-3 w-3" style={{ color: activeColor.primary }} />
                              <span>{act.module || act.entityType}</span>
                              {act.action && (
                                <span className="rounded bg-slate-200 px-1 py-0.2 text-[9px] font-semibold text-slate-600 dark:bg-slate-700 dark:text-slate-300">
                                  {act.action}
                                </span>
                              )}
                            </span>
                            <span className="font-mono text-slate-400 font-bold">
                              {formatTime12h(act.timestamp)}
                            </span>
                          </div>

                          <p className="mt-1.5 text-xs text-slate-800 dark:text-slate-200 font-medium leading-snug">
                            {act.description}
                          </p>

                          <div className="mt-2 flex items-center justify-between text-[10px] text-slate-400">
                            <span>Logged by: {act.userName}</span>
                            <span>{formatDateUTC5(act.timestamp)}</span>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {!showAllActivities && filteredActivities.length > 10 && (
                  <button
                    onClick={() => setShowAllActivities(true)}
                    className="w-full py-2.5 rounded-xl border border-border bg-slate-50 text-xs font-bold text-slate-700 hover:bg-slate-100 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700 transition flex items-center justify-center gap-1.5"
                  >
                    <span>{t.common.viewAll} ({filteredActivities.length} records)</span>
                    <ChevronRight className="h-3.5 w-3.5" />
                  </button>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
