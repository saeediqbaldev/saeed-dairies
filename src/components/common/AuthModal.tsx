'use client';

import React, { useState } from 'react';
import { X, Lock, User, KeyRound, ShieldAlert, CheckCircle2, Users } from 'lucide-react';
import { useI18n } from '@/lib/i18n/context';
import { useTheme } from '@/lib/theme/context';
import { useAuth } from '@/lib/auth/context';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function AuthModal({ isOpen, onClose }: AuthModalProps) {
  const { t } = useI18n();
  const { activeColor } = useTheme();
  const { login, users, currentUser } = useAuth();

  const [username, setUsername] = useState('Saeeddev');
  const [password, setPassword] = useState('Saeed@@2026');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    const res = login(username, password);
    if (res.success) {
      setSuccess(true);
      setTimeout(() => {
        setSuccess(false);
        onClose();
      }, 600);
    } else {
      setError(res.message || t.common.invalidCredentials);
    }
  };

  const handleQuickSwitch = (uName: string) => {
    setUsername(uName);
    setPassword(uName === 'Saeeddev' ? 'Saeed@@2026' : 'demo123');
    login(uName, uName === 'Saeeddev' ? 'Saeed@@2026' : 'demo123');
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm animate-in fade-in">
      <div className="w-full max-w-md rounded-3xl border border-border bg-white p-6 shadow-2xl dark:bg-slate-900 animate-in zoom-in-95">
        {/* Modal Header */}
        <div className="flex items-center justify-between border-b border-border pb-4">
          <div className="flex items-center gap-2.5">
            <div
              className="flex h-9 w-9 items-center justify-center rounded-xl text-white shadow-sm"
              style={{ backgroundColor: activeColor.primary }}
            >
              <Lock className="h-5 w-5" />
            </div>
            <div>
              <h3 className="font-bold text-base text-slate-900 dark:text-white">
                Saeed Dairies Security Login
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Sign in to manage farm records and access modules
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          {error && (
            <div className="flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs font-semibold text-rose-700 dark:border-rose-900/50 dark:bg-rose-950/40 dark:text-rose-300">
              <ShieldAlert className="h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {success && (
            <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs font-semibold text-emerald-700 dark:border-emerald-900/50 dark:bg-emerald-950/40 dark:text-emerald-300">
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              <span>{t.common.loginSuccess}</span>
            </div>
          )}

          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
              {t.common.username}
            </label>
            <div className="relative">
              <User className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
              <input
                type="text"
                value={username}
                onChange={e => setUsername(e.target.value)}
                placeholder="e.g. Saeeddev"
                required
                className="w-full rounded-xl border border-border bg-slate-50 py-2 pl-9 pr-3 text-xs dark:bg-slate-800 text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
              {t.common.password}
            </label>
            <div className="relative">
              <KeyRound className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
              <input
                type="password"
                value={password}
                onChange={e => setPassword(e.target.value)}
                placeholder="••••••••"
                required
                className="w-full rounded-xl border border-border bg-slate-50 py-2 pl-9 pr-3 text-xs dark:bg-slate-800 text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
              />
            </div>
          </div>

          <div className="rounded-xl border border-emerald-500/20 bg-emerald-50/50 p-2.5 text-[11px] text-emerald-800 dark:bg-emerald-950/30 dark:text-emerald-300">
            <p className="font-semibold">Default Super Admin Credentials:</p>
            <p className="font-mono mt-0.5">
              User: <span className="font-bold">Saeeddev</span> | Pass:{' '}
              <span className="font-bold">Saeed@@2026</span>
            </p>
          </div>

          <button
            type="submit"
            className="w-full rounded-xl py-2.5 text-xs font-bold text-white shadow-md transition hover:opacity-95"
            style={{ backgroundColor: activeColor.primary }}
          >
            {t.common.login}
          </button>
        </form>

        {/* Quick Demo Switcher */}
        <div className="mt-5 border-t border-border pt-4">
          <label className="block text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2">
            Quick Switch Active Account (Role Simulation)
          </label>
          <div className="grid grid-cols-2 gap-2">
            {users.map(u => {
              const isCurrent = currentUser?.id === u.id;
              return (
                <button
                  key={u.id}
                  onClick={() => handleQuickSwitch(u.username)}
                  className={`flex items-center gap-2 rounded-xl border p-2 text-left text-xs transition ${
                    isCurrent
                      ? 'border-emerald-500 bg-emerald-50 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300 font-bold'
                      : 'border-border bg-slate-50 text-slate-700 hover:bg-slate-100 dark:bg-slate-800 dark:text-slate-300'
                  }`}
                >
                  <div className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-slate-200 dark:bg-slate-700 text-[10px] font-bold">
                    {u.fullName.charAt(0)}
                  </div>
                  <div className="truncate">
                    <p className="truncate font-semibold leading-tight">{u.username}</p>
                    <p className="truncate text-[10px] opacity-75">{u.role.split(' ')[0]}</p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
