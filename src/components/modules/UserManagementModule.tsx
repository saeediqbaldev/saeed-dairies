'use client';

import React, { useState, useEffect } from 'react';
import {
  ShieldCheck,
  UserPlus,
  Search,
  Lock,
  Unlock,
  CheckCircle2,
  XCircle,
  ToggleLeft,
  ToggleRight,
  Shield,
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
  Trash2,
  X,
} from 'lucide-react';
import { useI18n } from '@/lib/i18n/context';
import { useTheme } from '@/lib/theme/context';
import { useAuth } from '@/lib/auth/context';
import { UserAccount, ModuleAccessPermissions } from '@/lib/types';
import { useModalDismiss } from '@/lib/hooks/useModalDismiss';

export function UserManagementModule() {
  const { t } = useI18n();
  const { activeColor } = useTheme();
  const { users, addUser, updateUserPermissions, toggleUserStatus, deleteUser, currentUser, isAdminOrChief } =
    useAuth();

  const [selectedUser, setSelectedUser] = useState<UserAccount>(users[0]);
  const [isAddUserModalOpen, setIsAddUserModalOpen] = useState(false);

  // Close modals on ESC
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsAddUserModalOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Form State
  const [formUsername, setFormUsername] = useState('');
  const [formFullName, setFormFullName] = useState('');
  const [formRole, setFormRole] = useState('Farm Worker');
  const [formEmail, setFormEmail] = useState('');
  const [formPhone, setFormPhone] = useState('');

  const moduleDefinitions: {
    key: keyof ModuleAccessPermissions;
    name: string;
    icon: React.ElementType;
    desc: string;
  }[] = [
    { key: 'canAccessHerd', name: t.modules.herd, icon: Layers, desc: 'Animal registry, pedigree & group sheds' },
    { key: 'canAccessMilk', name: t.modules.milk, icon: Droplets, desc: 'Daily milking shifts & laboratory quality tests' },
    { key: 'canAccessHealth', name: t.modules.health, icon: HeartPulse, desc: 'Vaccine schedules & drug withdrawal safety' },
    { key: 'canAccessBreeding', name: t.modules.breeding, icon: Dna, desc: 'Heat detection, AI straw logs & calving countdowns' },
    { key: 'canAccessFeed', name: t.modules.feed, icon: UtensilsCrossed, desc: 'TMR formulations, silage & cost calculators' },
    { key: 'canAccessFinance', name: t.modules.finance, icon: CircleDollarSign, desc: 'Income, expense invoices & P&L reports' },
    { key: 'canAccessEmployees', name: t.modules.employees, icon: Users, desc: 'Staff directory & payroll salary slips' },
    { key: 'canAccessInventory', name: t.modules.inventory, icon: Package, desc: 'Feed warehouse, drug stock & low-stock alerts' },
    { key: 'canAccessCrops', name: t.modules.crops, icon: Sprout, desc: 'Fodder plot maps, sowing & harvest plans' },
    { key: 'canAccessAnalytics', name: t.modules.analytics, icon: BarChart3, desc: 'Executive intelligence & data trend charts' },
    { key: 'canAccessScoring', name: t.modules.scoring, icon: Award, desc: 'Body Condition Score (BCS) & conformation audits' },
  ];

  const handleToggleModule = (modKey: keyof ModuleAccessPermissions) => {
    if (!selectedUser) return;
    if (selectedUser.username === 'Saeeddev') {
      alert('Saeeddev (Super Admin) maintains unrestricted access to all 11 modules.');
      return;
    }

    const currentPerms = selectedUser.permissions;
    const updatedPerms: ModuleAccessPermissions = {
      ...currentPerms,
      [modKey]: !currentPerms[modKey],
    };

    updateUserPermissions(selectedUser.id, updatedPerms);
    setSelectedUser({ ...selectedUser, permissions: updatedPerms });
  };

  const handleGrantAll = () => {
    if (selectedUser.username === 'Saeeddev') return;
    const allTrue: ModuleAccessPermissions = {
      canAccessHerd: true,
      canAccessMilk: true,
      canAccessHealth: true,
      canAccessBreeding: true,
      canAccessFeed: true,
      canAccessFinance: true,
      canAccessEmployees: true,
      canAccessInventory: true,
      canAccessCrops: true,
      canAccessAnalytics: true,
      canAccessScoring: true,
    };
    updateUserPermissions(selectedUser.id, allTrue);
    setSelectedUser({ ...selectedUser, permissions: allTrue });
  };

  const handleRevokeAll = () => {
    if (selectedUser.username === 'Saeeddev') return;
    const allFalse: ModuleAccessPermissions = {
      canAccessHerd: false,
      canAccessMilk: false,
      canAccessHealth: false,
      canAccessBreeding: false,
      canAccessFeed: false,
      canAccessFinance: false,
      canAccessEmployees: false,
      canAccessInventory: false,
      canAccessCrops: false,
      canAccessAnalytics: false,
      canAccessScoring: false,
    };
    updateUserPermissions(selectedUser.id, allFalse);
    setSelectedUser({ ...selectedUser, permissions: allFalse });
  };

  const handleCreateUser = (e: React.FormEvent) => {
    e.preventDefault();
    addUser({
      username: formUsername.trim(),
      fullName: formFullName.trim(),
      role: formRole,
      email: formEmail,
      phone: formPhone,
      isActive: true,
      permissions: {
        canAccessHerd: true,
        canAccessMilk: formRole !== 'Accountant',
        canAccessHealth: formRole.includes('Vet') || formRole.includes('Manager'),
        canAccessBreeding: formRole.includes('Vet') || formRole.includes('Manager'),
        canAccessFeed: true,
        canAccessFinance: formRole === 'Accountant' || formRole.includes('Manager'),
        canAccessEmployees: formRole.includes('Manager'),
        canAccessInventory: true,
        canAccessCrops: true,
        canAccessAnalytics: formRole.includes('Manager'),
        canAccessScoring: true,
      },
    });

    setIsAddUserModalOpen(false);
    setFormUsername('');
    setFormFullName('');
    setFormEmail('');
    setFormPhone('');
  };

  if (!isAdminOrChief) {
    return (
      <div className="rounded-3xl border border-border bg-white p-8 text-center dark:bg-slate-900">
        <Lock className="mx-auto h-8 w-8 text-rose-500 mb-2" />
        <h3 className="font-bold text-base text-slate-900 dark:text-white">Admin Restricted Area</h3>
        <p className="text-xs text-slate-400 mt-1">Only Super Admin and Farm Managers can modify staff permissions.</p>
      </div>
    );
  }

  return (
    <div className="space-y-5 pb-12">
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5">
            <div
              className="flex h-9 w-9 items-center justify-center rounded-xl text-white shadow-sm"
              style={{ backgroundColor: activeColor.primary }}
            >
              <ShieldCheck className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white tracking-tight">
                {t.userManagement.title}
              </h1>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Staff member registration and granular module access control
              </p>
            </div>
          </div>
        </div>

        <button
          onClick={() => setIsAddUserModalOpen(true)}
          className="flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold text-white shadow-md transition hover:opacity-95"
          style={{ backgroundColor: activeColor.primary }}
        >
          <UserPlus className="h-4 w-4" />
          <span>{t.userManagement.addUser}</span>
        </button>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Left Column: Staff Directory */}
        <div className="rounded-3xl border border-border bg-white p-4 shadow-sm dark:bg-slate-900">
          <div className="border-b border-border pb-3">
            <h3 className="font-bold text-sm text-slate-900 dark:text-white">
              Staff Accounts ({users.length})
            </h3>
            <p className="text-xs text-slate-400">Select employee to manage permissions</p>
          </div>

          <div className="mt-3 space-y-1.5 max-h-[520px] overflow-y-auto pr-1">
            {users.map(u => {
              const isSelected = selectedUser?.id === u.id;
              return (
                <div
                  key={u.id}
                  onClick={() => setSelectedUser(u)}
                  className={`flex items-center justify-between rounded-2xl border p-3 cursor-pointer transition ${
                    isSelected
                      ? 'border-emerald-500 bg-emerald-50/70 dark:bg-emerald-950/40 shadow-sm'
                      : 'border-border bg-slate-50/70 hover:bg-slate-100 dark:bg-slate-800/40 dark:hover:bg-slate-800'
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div
                      className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl font-black text-white text-xs shadow-sm"
                      style={{ backgroundColor: isSelected ? activeColor.primary : '#64748b' }}
                    >
                      {u.fullName.charAt(0)}
                    </div>
                    <div className="truncate">
                      <p className="font-bold text-xs text-slate-900 dark:text-white truncate">
                        {u.fullName}
                      </p>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 font-mono truncate">
                        @{u.username} • {u.role}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-1 shrink-0 ml-2" onClick={e => e.stopPropagation()}>
                    <button
                      onClick={() => toggleUserStatus(u.id)}
                      title={u.isActive ? 'Active' : 'Disabled'}
                      className="rounded-lg p-1 text-slate-400 hover:text-slate-700"
                    >
                      {u.isActive ? (
                        <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                      ) : (
                        <XCircle className="h-4 w-4 text-slate-400" />
                      )}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right Column: Granular Module Access Toggles */}
        <div className="lg:col-span-2 rounded-3xl border border-border bg-white p-6 shadow-sm dark:bg-slate-900">
          {selectedUser ? (
            <div>
              {/* Selected User Header */}
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between pb-4 border-b border-border gap-3">
                <div className="flex items-center gap-3">
                  <div
                    className="flex h-10 w-10 items-center justify-center rounded-2xl text-white font-bold shadow-md"
                    style={{ backgroundColor: activeColor.primary }}
                  >
                    {selectedUser.fullName.charAt(0)}
                  </div>
                  <div>
                    <h3 className="font-black text-base text-slate-900 dark:text-white">
                      {selectedUser.fullName}
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      @{selectedUser.username} • {selectedUser.role} • {selectedUser.phone || 'No phone'}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={handleGrantAll}
                    className="rounded-xl border border-emerald-300 bg-emerald-50 px-3 py-1.5 text-xs font-bold text-emerald-700 hover:bg-emerald-100 dark:border-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-300 transition"
                  >
                    Grant All
                  </button>
                  <button
                    onClick={handleRevokeAll}
                    className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-bold text-rose-700 hover:bg-rose-100 dark:border-rose-900 dark:bg-rose-950/40 dark:text-rose-300 transition"
                  >
                    Revoke All
                  </button>
                </div>
              </div>

              {/* Toggles Grid */}
              <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-3">
                {moduleDefinitions.map(mod => {
                  const hasPerm = selectedUser.username === 'Saeeddev' || !!selectedUser.permissions[mod.key];
                  const ModIcon = mod.icon;

                  return (
                    <div
                      key={mod.key}
                      onClick={() => handleToggleModule(mod.key)}
                      className={`flex items-center justify-between rounded-2xl border p-3.5 cursor-pointer transition ${
                        hasPerm
                          ? 'border-emerald-500/50 bg-emerald-50/40 dark:bg-emerald-950/20'
                          : 'border-border bg-slate-50/50 opacity-60 dark:bg-slate-800/40'
                      }`}
                    >
                      <div className="flex items-start gap-2.5 min-w-0 pr-2">
                        <div
                          className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-xl text-white ${
                            hasPerm ? 'bg-emerald-600' : 'bg-slate-400'
                          }`}
                        >
                          <ModIcon className="h-4 w-4" />
                        </div>
                        <div>
                          <p className="font-bold text-xs text-slate-900 dark:text-white">
                            {mod.name}
                          </p>
                          <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-snug">
                            {mod.desc}
                          </p>
                        </div>
                      </div>

                      <div className="shrink-0">
                        {hasPerm ? (
                          <ToggleRight className="h-6 w-6 text-emerald-600 dark:text-emerald-400" />
                        ) : (
                          <ToggleLeft className="h-6 w-6 text-slate-400" />
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ) : (
            <div className="py-12 text-center text-xs text-slate-400">
              Select an employee from the directory to configure module permissions.
            </div>
          )}
        </div>
      </div>

      {/* ADD USER MODAL (ESC & Outside Click dismiss) */}
      {isAddUserModalOpen && (
        <div
          onClick={e => {
            if (e.target === e.currentTarget) setIsAddUserModalOpen(false);
          }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm animate-in fade-in"
        >
          <div className="w-full max-w-md rounded-3xl border border-border bg-white p-6 shadow-2xl dark:bg-slate-900 animate-in zoom-in-95">
            <div className="flex items-center justify-between border-b border-border pb-4">
              <h3 className="font-bold text-base text-slate-900 dark:text-white">
                {t.userManagement.addUser}
              </h3>
              <button
                onClick={() => setIsAddUserModalOpen(false)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleCreateUser} className="mt-4 space-y-3.5 text-xs">
              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Full Name *
                </label>
                <input
                  type="text"
                  required
                  value={formFullName}
                  onChange={e => setFormFullName(e.target.value)}
                  placeholder="e.g. Dr. Rashid Khan"
                  className="w-full rounded-xl border border-border bg-slate-50 px-3 py-2 text-xs dark:bg-slate-800 text-slate-800 dark:text-slate-200"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Username *
                  </label>
                  <input
                    type="text"
                    required
                    value={formUsername}
                    onChange={e => setFormUsername(e.target.value)}
                    placeholder="e.g. rashid_vet"
                    className="w-full rounded-xl border border-border bg-slate-50 px-3 py-2 text-xs dark:bg-slate-800 text-slate-800 dark:text-slate-200"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Role / Title
                  </label>
                  <select
                    value={formRole}
                    onChange={e => setFormRole(e.target.value)}
                    className="w-full rounded-xl border border-border bg-slate-50 px-3 py-2 text-xs dark:bg-slate-800 text-slate-800 dark:text-slate-200"
                  >
                    <option value="Farm Manager">Farm Manager</option>
                    <option value="Senior Veterinarian">Veterinarian</option>
                    <option value="Milking Supervisor">Milking Supervisor</option>
                    <option value="Accountant">Accountant</option>
                    <option value="Feed Specialist">Feed Specialist</option>
                    <option value="Farm Worker">Farm Worker</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Contact Phone
                  </label>
                  <input
                    type="text"
                    value={formPhone}
                    onChange={e => setFormPhone(e.target.value)}
                    placeholder="+92 300 1234567"
                    className="w-full rounded-xl border border-border bg-slate-50 px-3 py-2 text-xs dark:bg-slate-800 text-slate-800 dark:text-slate-200"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Email Address
                  </label>
                  <input
                    type="email"
                    value={formEmail}
                    onChange={e => setFormEmail(e.target.value)}
                    placeholder="name@saeeddairies.com"
                    className="w-full rounded-xl border border-border bg-slate-50 px-3 py-2 text-xs dark:bg-slate-800 text-slate-800 dark:text-slate-200"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 border-t border-border pt-4">
                <button
                  type="button"
                  onClick={() => setIsAddUserModalOpen(false)}
                  className="rounded-xl border border-border px-4 py-2 text-xs font-semibold text-slate-600 dark:text-slate-300"
                >
                  {t.common.cancel}
                </button>
                <button
                  type="submit"
                  className="rounded-xl px-5 py-2 text-xs font-bold text-white shadow-md"
                  style={{ backgroundColor: activeColor.primary }}
                >
                  {t.common.save}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
