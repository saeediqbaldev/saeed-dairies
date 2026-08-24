'use client';

import React, { useState, useEffect, useRef } from 'react';
import {
  Bell,
  Sun,
  Moon,
  Globe,
  User as UserIcon,
  LogOut,
  Shield,
  CheckCircle2,
  Menu,
  Building2,
  ChevronDown,
  ShieldAlert,
  SlidersHorizontal,
  Plus,
  Clock,
} from 'lucide-react';
import { useI18n } from '@/lib/i18n/context';
import { useTheme } from '@/lib/theme/context';
import { useAuth } from '@/lib/auth/context';
import { useData } from '@/lib/data/context';
import { Language } from '@/lib/i18n/types';
import { Logo } from '../common/Logo';
import { formatTime12h, formatDateUTC5, getCurrentTimeUTC5, TIMEZONE_UTC5 } from '@/lib/dateUtils';

interface HeaderProps {
  onOpenNotifications: () => void;
  onOpenProfileModal: () => void;
  onOpenAuthModal: () => void;
  onOpenApprovalsModal: () => void;
  onOpenFarmManagement: () => void;
}

export function Header({
  onOpenNotifications,
  onOpenProfileModal,
  onOpenAuthModal,
  onOpenApprovalsModal,
  onOpenFarmManagement,
}: HeaderProps) {
  const { t, language, setLanguage } = useI18n();
  const { mode, setMode, activeColor, toggleMobileSidebar } = useTheme();
  const { currentUser, logout, isAuthenticated, isAdminOrChief } = useAuth();
  const { notifications, farms, activeFarmId, setActiveFarmId, pendingApprovals } = useData();

  const [langMenuOpen, setLangMenuOpen] = useState(false);
  const [farmMenuOpen, setFarmMenuOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);

  // Live UTC+5 12-hour Clock State
  const [currentTimeStr, setCurrentTimeStr] = useState<string>('');
  const [currentDateStr, setCurrentDateStr] = useState<string>('');

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      const timePart = now.toLocaleTimeString('en-US', {
        timeZone: TIMEZONE_UTC5,
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: true,
      });
      const datePart = now.toLocaleDateString('en-US', {
        timeZone: TIMEZONE_UTC5,
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      });
      setCurrentTimeStr(timePart);
      setCurrentDateStr(datePart);
    };

    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  const langRef = useRef<HTMLDivElement>(null);
  const farmRef = useRef<HTMLDivElement>(null);
  const userRef = useRef<HTMLDivElement>(null);

  // Close dropdowns on outside click & ESC
  useEffect(() => {
    const handleOutsideClick = (e: MouseEvent) => {
      if (langRef.current && !langRef.current.contains(e.target as Node)) {
        setLangMenuOpen(false);
      }
      if (farmRef.current && !farmRef.current.contains(e.target as Node)) {
        setFarmMenuOpen(false);
      }
      if (userRef.current && !userRef.current.contains(e.target as Node)) {
        setUserMenuOpen(false);
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setLangMenuOpen(false);
        setFarmMenuOpen(false);
        setUserMenuOpen(false);
      }
    };

    document.addEventListener('mousedown', handleOutsideClick);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  const unreadCount = notifications.filter(n => !n.isRead).length;
  const pendingCount = pendingApprovals.filter(p => p.status === 'PENDING').length;

  const currentFarm = farms.find(f => f.id === activeFarmId);

  const languages: { code: Language; label: string; native: string; flag: string }[] = [
    { code: 'en', label: 'English', native: 'English', flag: '🇬🇧' },
    { code: 'ur', label: 'Urdu', native: 'اردو', flag: '🇵🇰' },
    { code: 'ps', label: 'Pashto', native: 'پښتو', flag: '🇦🇫' },
  ];

  return (
    <header className="sticky top-0 z-30 flex h-16 w-full items-center justify-between border-b border-border bg-white/95 px-4 backdrop-blur-md dark:bg-slate-900/95 sm:px-6">
      {/* Left: Sidebar Toggle & Modern Brand Logo */}
      <div className="flex items-center gap-3">
        <button
          onClick={toggleMobileSidebar}
          className="rounded-xl p-2 text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800 lg:hidden transition"
          title="Toggle Navigation Menu"
        >
          <Menu className="h-5 w-5" />
        </button>

        <div className="flex items-center gap-2">
          <Logo size={36} showText={true} />
        </div>
      </div>

      {/* Center: Multi-Farm Switcher & Live UTC+5 12-Hour Clock */}
      <div className="hidden md:flex items-center gap-4">
        {/* Multi-Farm Dropdown */}
        <div className="relative" ref={farmRef}>
          <button
            onClick={() => setFarmMenuOpen(!farmMenuOpen)}
            className="flex items-center gap-2 rounded-xl border border-border bg-slate-50/80 px-3 py-1.5 text-xs font-bold text-slate-800 hover:bg-slate-100 dark:bg-slate-800/80 dark:text-slate-200 dark:hover:bg-slate-800 transition shadow-sm"
          >
            <Building2 className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
            <span className="max-w-[180px] truncate">
              {activeFarmId === 'all' ? 'All Farm Facilities' : currentFarm?.name || 'Kasur Main Farm'}
            </span>
            <ChevronDown className="h-3.5 w-3.5 text-slate-400" />
          </button>

          {farmMenuOpen && (
            <div className="absolute left-0 mt-2 w-72 rounded-2xl border border-border bg-white p-2 shadow-2xl dark:bg-slate-900 z-50 animate-in fade-in zoom-in-95">
              <div className="flex items-center justify-between px-2.5 py-1.5">
                <p className="text-[10px] font-bold uppercase text-slate-400 tracking-wider">
                  Select Active Farm
                </p>
                {isAdminOrChief && (
                  <button
                    onClick={() => {
                      setFarmMenuOpen(false);
                      onOpenFarmManagement();
                    }}
                    className="text-[10px] font-bold text-emerald-600 hover:underline dark:text-emerald-400 flex items-center gap-1"
                  >
                    <span>Manage</span>
                    <Plus className="h-3 w-3" />
                  </button>
                )}
              </div>

              <button
                onClick={() => {
                  setActiveFarmId('all');
                  setFarmMenuOpen(false);
                }}
                className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-xs font-semibold transition ${
                  activeFarmId === 'all'
                    ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300 font-bold'
                    : 'text-slate-700 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800'
                }`}
              >
                <span>🌍 All Facilities (Aggregated)</span>
                {activeFarmId === 'all' && <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />}
              </button>

              {farms.map(f => (
                <button
                  key={f.id}
                  onClick={() => {
                    setActiveFarmId(f.id);
                    setFarmMenuOpen(false);
                  }}
                  className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-xs font-semibold transition ${
                    activeFarmId === f.id
                      ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300 font-bold'
                      : 'text-slate-700 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800'
                  }`}
                >
                  <div className="text-left truncate pr-2">
                    <p className="truncate font-bold">{f.name}</p>
                    <p className="text-[10px] text-slate-400 font-normal">{f.totalAcres} Acres • {f.location.split(',')[0]}</p>
                  </div>
                  {activeFarmId === f.id && <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 shrink-0" />}
                </button>
              ))}

              {isAdminOrChief && (
                <div className="border-t border-border mt-1 pt-1">
                  <button
                    onClick={() => {
                      setFarmMenuOpen(false);
                      onOpenFarmManagement();
                    }}
                    className="flex w-full items-center justify-center gap-1.5 rounded-xl bg-slate-50 py-2 text-xs font-bold text-slate-700 hover:bg-slate-100 dark:bg-slate-800 dark:text-slate-200 transition"
                  >
                    <Building2 className="h-3.5 w-3.5 text-emerald-600" />
                    <span>Open Farm Manager</span>
                  </button>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Live UTC+5 (12-Hour) Live Time Clock */}
        {currentTimeStr && (
          <div className="hidden xl:flex items-center gap-1.5 rounded-xl border border-border bg-slate-50/60 px-3 py-1 text-xs text-slate-600 dark:bg-slate-800/60 dark:text-slate-300">
            <Clock className="h-3.5 w-3.5 text-emerald-600" />
            <span className="font-mono font-bold text-slate-900 dark:text-white">{currentTimeStr}</span>
            <span className="text-[10px] text-slate-400 font-semibold">• PKT (UTC+5)</span>
          </div>
        )}
      </div>

      {/* Right Controls */}
      <div className="flex items-center gap-1.5 sm:gap-2">
        {/* Pending Update Approvals (Admin/Chief only) */}
        {isAdminOrChief && (
          <button
            onClick={onOpenApprovalsModal}
            className="relative flex h-9 w-9 items-center justify-center rounded-xl border border-border bg-slate-50 text-slate-600 hover:bg-slate-100 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700 transition"
            title="Pending Update Approvals"
          >
            <ShieldAlert className="h-4 w-4 text-amber-500" />
            {pendingCount > 0 && (
              <span className="absolute -top-1 -right-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-amber-500 px-1 text-[10px] font-bold text-white shadow-sm ring-2 ring-white dark:ring-slate-900 animate-pulse">
                {pendingCount}
              </span>
            )}
          </button>
        )}

        {/* Language Switcher */}
        <div className="relative" ref={langRef}>
          <button
            onClick={() => setLangMenuOpen(!langMenuOpen)}
            className="flex h-9 items-center gap-1 rounded-xl border border-border bg-slate-50 px-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700 transition"
            title="Language"
          >
            <Globe className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
            <span className="hidden sm:inline">
              {languages.find(l => l.code === language)?.native}
            </span>
          </button>

          {langMenuOpen && (
            <div
              className="absolute right-0 mt-2 w-36 rounded-2xl border border-border bg-white p-1.5 shadow-2xl dark:bg-slate-900 z-50 animate-in fade-in zoom-in-95"
              onClick={() => setLangMenuOpen(false)}
            >
              {languages.map(l => (
                <button
                  key={l.code}
                  onClick={() => setLanguage(l.code)}
                  className={`flex w-full items-center justify-between rounded-xl px-2.5 py-2 text-xs font-medium transition ${
                    language === l.code
                      ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300 font-bold'
                      : 'text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800'
                  }`}
                >
                  <span className="flex items-center gap-2">
                    <span>{l.flag}</span>
                    <span>{l.native}</span>
                  </span>
                  {language === l.code && <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Dark / Light Mode Toggle */}
        <button
          onClick={() => setMode(mode === 'dark' ? 'light' : 'dark')}
          className="flex h-9 w-9 items-center justify-center rounded-xl border border-border bg-slate-50 text-slate-600 hover:bg-slate-100 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700 transition"
          title={mode === 'dark' ? t.common.lightMode : t.common.darkMode}
        >
          {mode === 'dark' ? (
            <Sun className="h-4 w-4 text-amber-400" />
          ) : (
            <Moon className="h-4 w-4 text-slate-600" />
          )}
        </button>

        {/* Notifications Trigger */}
        <button
          onClick={onOpenNotifications}
          className="relative flex h-9 w-9 items-center justify-center rounded-xl border border-border bg-slate-50 text-slate-600 hover:bg-slate-100 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700 transition"
          title={t.common.notifications}
        >
          <Bell className="h-4 w-4 text-slate-700 dark:text-slate-200" />
          {unreadCount > 0 && (
            <span className="absolute -top-1 -right-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-rose-500 px-1 text-[10px] font-bold text-white shadow-sm ring-2 ring-white dark:ring-slate-900">
              {unreadCount}
            </span>
          )}
        </button>

        {/* User Profile & Account Menu (Avatar Support) */}
        <div className="relative" ref={userRef}>
          {isAuthenticated && currentUser ? (
            <button
              onClick={() => setUserMenuOpen(!userMenuOpen)}
              className="flex items-center gap-2 rounded-xl border border-border bg-slate-50 p-1.5 pr-2.5 text-xs font-medium hover:bg-slate-100 dark:bg-slate-800 dark:hover:bg-slate-700 transition"
            >
              {currentUser.avatar ? (
                <img
                  src={currentUser.avatar}
                  alt={currentUser.fullName}
                  className="h-6 w-6 rounded-lg object-cover border border-emerald-500"
                />
              ) : (
                <div
                  className="flex h-6 w-6 items-center justify-center rounded-lg font-bold text-white text-[11px] shadow-sm"
                  style={{ backgroundColor: activeColor.primary }}
                >
                  {currentUser.fullName.charAt(0)}
                </div>
              )}
              <div className="hidden text-left sm:block">
                <p className="font-bold text-slate-800 dark:text-slate-100 leading-tight">
                  {currentUser.fullName.split(' ')[0]}
                </p>
                <p className="text-[10px] text-slate-500 dark:text-slate-400 leading-none">
                  {currentUser.role.split(' ')[0]}
                </p>
              </div>
            </button>
          ) : (
            <button
              onClick={onOpenAuthModal}
              className="flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold text-white shadow-sm transition"
              style={{ backgroundColor: activeColor.primary }}
            >
              <UserIcon className="h-3.5 w-3.5" />
              <span>{t.common.login}</span>
            </button>
          )}

          {userMenuOpen && currentUser && (
            <div
              className="absolute right-0 mt-2 w-56 rounded-2xl border border-border bg-white p-2 shadow-2xl dark:bg-slate-900 z-50 animate-in fade-in zoom-in-95"
            >
              <div className="border-b border-border px-3 py-2 flex items-center gap-2.5">
                {currentUser.avatar ? (
                  <img
                    src={currentUser.avatar}
                    alt={currentUser.fullName}
                    className="h-9 w-9 rounded-xl object-cover border border-emerald-500 shrink-0"
                  />
                ) : (
                  <div
                    className="flex h-9 w-9 items-center justify-center rounded-xl font-bold text-white text-sm shadow-sm shrink-0"
                    style={{ backgroundColor: activeColor.primary }}
                  >
                    {currentUser.fullName.charAt(0)}
                  </div>
                )}
                <div className="truncate">
                  <p className="font-bold text-sm text-slate-900 dark:text-white truncate">
                    {currentUser.fullName}
                  </p>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 font-mono truncate">@{currentUser.username}</p>
                  <div className="mt-0.5 flex items-center gap-1 text-[10px] font-semibold text-emerald-600 dark:text-emerald-400">
                    <Shield className="h-3 w-3" />
                    <span>{currentUser.role}</span>
                  </div>
                </div>
              </div>

              <div className="py-1 space-y-0.5">
                <button
                  onClick={() => {
                    setUserMenuOpen(false);
                    onOpenProfileModal();
                  }}
                  className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800 transition"
                >
                  <SlidersHorizontal className="h-3.5 w-3.5 text-slate-500" />
                  <span>Profile & Settings</span>
                </button>

                {isAdminOrChief && (
                  <button
                    onClick={() => {
                      setUserMenuOpen(false);
                      onOpenFarmManagement();
                    }}
                    className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800 transition"
                  >
                    <Building2 className="h-3.5 w-3.5 text-emerald-600" />
                    <span>Multi-Farm Manager</span>
                  </button>
                )}

                <button
                  onClick={() => {
                    setUserMenuOpen(false);
                    onOpenAuthModal();
                  }}
                  className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800 transition"
                >
                  <UserIcon className="h-3.5 w-3.5 text-slate-500" />
                  <span>Switch Account</span>
                </button>

                <button
                  onClick={() => {
                    setUserMenuOpen(false);
                    logout();
                  }}
                  className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-xs font-semibold text-rose-600 hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-950/30 transition"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  <span>{t.common.logout}</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
