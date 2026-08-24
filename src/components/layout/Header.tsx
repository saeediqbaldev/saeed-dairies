'use client';

import React, { useState } from 'react';
import {
  Bell,
  Sun,
  Moon,
  Globe,
  Palette,
  User as UserIcon,
  LogOut,
  Shield,
  CheckCircle2,
  Menu,
  Database,
} from 'lucide-react';
import { useI18n } from '@/lib/i18n/context';
import { useTheme } from '@/lib/theme/context';
import { useAuth } from '@/lib/auth/context';
import { useData } from '@/lib/data/context';
import { Language } from '@/lib/i18n/types';

interface HeaderProps {
  onOpenNotifications: () => void;
  onOpenThemeModal: () => void;
  onOpenAuthModal: () => void;
  onOpenBackupModal?: () => void;
}

export function Header({
  onOpenNotifications,
  onOpenThemeModal,
  onOpenAuthModal,
  onOpenBackupModal,
}: HeaderProps) {
  const { t, language, setLanguage } = useI18n();
  const { mode, setMode, activeColor, toggleSidebar } = useTheme();
  const { currentUser, logout, isAuthenticated } = useAuth();
  const { notifications } = useData();

  const [langMenuOpen, setLangMenuOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);

  const unreadCount = notifications.filter(n => !n.isRead).length;

  const languages: { code: Language; label: string; native: string; flag: string }[] = [
    { code: 'en', label: 'English', native: 'English', flag: '🇬🇧' },
    { code: 'ur', label: 'Urdu', native: 'اردو', flag: '🇵🇰' },
    { code: 'ps', label: 'Pashto', native: 'پښتو', flag: '🇦🇫' },
  ];

  return (
    <header className="sticky top-0 z-30 flex h-16 w-full items-center justify-between border-b border-border bg-white/90 px-4 backdrop-blur-md dark:bg-slate-900/90 sm:px-6">
      {/* Left: Sidebar Toggle & Farm Brand on Mobile */}
      <div className="flex items-center gap-3">
        <button
          onClick={toggleSidebar}
          className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800 lg:hidden"
          title="Toggle Navigation"
        >
          <Menu className="h-5 w-5" />
        </button>

        <div className="flex items-center gap-2.5">
          <div
            className="flex h-9 w-9 items-center justify-center rounded-xl font-bold text-white shadow-md shadow-emerald-500/20"
            style={{ backgroundColor: activeColor.primary }}
          >
            <span className="text-base tracking-tighter">SD</span>
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="font-bold text-slate-900 dark:text-white tracking-tight sm:text-lg">
                {t.common.appName}
              </span>
              <span className="hidden rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-semibold text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300 sm:inline-block">
                PRO 2026
              </span>
            </div>
            <p className="hidden text-[11px] text-slate-500 dark:text-slate-400 md:block">
              {t.common.tagline}
            </p>
          </div>
        </div>
      </div>

      {/* Right Controls */}
      <div className="flex items-center gap-2 sm:gap-2.5">
        {/* Universal 100% Database Backup & Restore Trigger */}
        {onOpenBackupModal && (
          <button
            onClick={onOpenBackupModal}
            className="flex h-9 items-center gap-1.5 rounded-lg border border-border bg-slate-50 px-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700 transition"
            title="Export 100% Backup or Restore Database"
          >
            <Database className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
            <span className="hidden md:inline">Backup & Restore</span>
          </button>
        )}

        {/* Language Switcher */}
        <div className="relative">
          <button
            onClick={() => setLangMenuOpen(!langMenuOpen)}
            className="flex items-center gap-1.5 rounded-lg border border-border bg-slate-50 px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700 transition"
          >
            <Globe className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
            <span className="hidden sm:inline">
              {languages.find(l => l.code === language)?.native}
            </span>
          </button>

          {langMenuOpen && (
            <div
              className="absolute right-0 mt-2 w-36 rounded-xl border border-border bg-white p-1.5 shadow-xl dark:bg-slate-900 z-50 animate-in fade-in zoom-in-95"
              onClick={() => setLangMenuOpen(false)}
            >
              {languages.map(l => (
                <button
                  key={l.code}
                  onClick={() => setLanguage(l.code)}
                  className={`flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-xs font-medium transition ${
                    language === l.code
                      ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300 font-semibold'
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

        {/* Theme & Palette Customizer */}
        <button
          onClick={onOpenThemeModal}
          className="flex h-9 w-9 items-center justify-center rounded-lg border border-border bg-slate-50 text-slate-600 hover:bg-slate-100 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700 transition"
          title={t.common.theme}
        >
          <Palette className="h-4 w-4" style={{ color: activeColor.primary }} />
        </button>

        {/* Dark / Light Mode Toggle */}
        <button
          onClick={() => setMode(mode === 'dark' ? 'light' : 'dark')}
          className="flex h-9 w-9 items-center justify-center rounded-lg border border-border bg-slate-50 text-slate-600 hover:bg-slate-100 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700 transition"
          title={mode === 'dark' ? t.common.lightMode : t.common.darkMode}
        >
          {mode === 'dark' ? (
            <Sun className="h-4 w-4 text-amber-400" />
          ) : (
            <Moon className="h-4 w-4 text-slate-600" />
          )}
        </button>

        {/* Notifications & Activity Stream Trigger */}
        <button
          onClick={onOpenNotifications}
          className="relative flex h-9 w-9 items-center justify-center rounded-lg border border-border bg-slate-50 text-slate-600 hover:bg-slate-100 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700 transition"
          title={t.common.notifications}
        >
          <Bell className="h-4 w-4 text-slate-700 dark:text-slate-200" />
          {unreadCount > 0 && (
            <span className="absolute -top-1 -right-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-rose-500 px-1 text-[10px] font-bold text-white shadow-sm ring-2 ring-white dark:ring-slate-900">
              {unreadCount}
            </span>
          )}
        </button>

        {/* User Account / Login Button */}
        <div className="relative">
          {isAuthenticated && currentUser ? (
            <button
              onClick={() => setUserMenuOpen(!userMenuOpen)}
              className="flex items-center gap-2 rounded-lg border border-border bg-slate-50 p-1.5 pr-2.5 text-xs font-medium hover:bg-slate-100 dark:bg-slate-800 dark:hover:bg-slate-700 transition"
            >
              <div
                className="flex h-6 w-6 items-center justify-center rounded-md font-bold text-white text-[11px]"
                style={{ backgroundColor: activeColor.primary }}
              >
                {currentUser.fullName.charAt(0)}
              </div>
              <div className="hidden text-left sm:block">
                <p className="font-semibold text-slate-800 dark:text-slate-100 leading-tight">
                  {currentUser.username}
                </p>
                <p className="text-[10px] text-slate-500 dark:text-slate-400 leading-none">
                  {currentUser.role.split(' ')[0]}
                </p>
              </div>
            </button>
          ) : (
            <button
              onClick={onOpenAuthModal}
              className="flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold text-white shadow-sm transition"
              style={{ backgroundColor: activeColor.primary }}
            >
              <UserIcon className="h-3.5 w-3.5" />
              <span>{t.common.login}</span>
            </button>
          )}

          {userMenuOpen && currentUser && (
            <div
              className="absolute right-0 mt-2 w-56 rounded-xl border border-border bg-white p-2 shadow-xl dark:bg-slate-900 z-50 animate-in fade-in zoom-in-95"
              onClick={() => setUserMenuOpen(false)}
            >
              <div className="border-b border-border px-3 py-2">
                <p className="font-bold text-sm text-slate-900 dark:text-white">
                  {currentUser.fullName}
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400">@{currentUser.username}</p>
                <div className="mt-1 flex items-center gap-1 text-[11px] font-medium text-emerald-600 dark:text-emerald-400">
                  <Shield className="h-3 w-3" />
                  <span>{currentUser.role}</span>
                </div>
              </div>

              <div className="py-1">
                <button
                  onClick={onOpenAuthModal}
                  className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-xs text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
                >
                  <UserIcon className="h-3.5 w-3.5" />
                  <span>Switch User / Accounts</span>
                </button>
                <button
                  onClick={logout}
                  className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-xs text-rose-600 hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-950/30"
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
