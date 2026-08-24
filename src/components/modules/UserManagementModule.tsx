'use client';

import React, { useState } from 'react';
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

export function UserManagementModule() {
  const { t } = useI18n();
  const { activeColor } = useTheme();
  const { users, addUser, updateUserPermissions, toggleUserStatus, deleteUser, currentUser } =
    useAuth();

  const [selectedUser, setSelectedUser] = useState<UserAccount>(users[0]);
  const [isAddUserModalOpen, setIsAddUserModalOpen] = useState(false);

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
      username: formUsername,
      fullName: formFullName,
      role: formRole,
      email: formEmail,
      phone: formPhone,
      isActive: true,
      permissions: {
        canAccessHerd: true,
        canAccessMilk: true,
        canAccessHealth: false,
        canAccessBreeding: false,
        canAccessFeed: false,
        canAccessFinance: false,
        canAccessEmployees: false,
        canAccessInventory: true,
        canAccessCrops: false,
        canAccessAnalytics: false,
        canAccessScoring: false,
      },
    });

    setIsAddUserModalOpen(false);
    setFormUsername('');
    setFormFullName('');
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex items-center gap-2">
          <div
            className="flex h-9 w-9 items-center justify-center rounded-xl text-white shadow-sm"
            style={{ backgroundColor: activeColor.primary }}
          >
            <ShieldCheck className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white">
              {t.userManagement.title}
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {t.userManagement.subtitle}
            </p>
          </div>
        </div>

        <button
          onClick={() => setIsAddUserModalOpen(true)}
          className="flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold text-white shadow-md transition hover:opacity-95 self-start sm:self-auto"
          style={{ backgroundColor: activeColor.primary }}
        >
          <UserPlus className="h-4 w-4" />
          <span>{t.userManagement.addUser}</span>
        </button>
      </div>

      {/* Super Admin Notice Banner */}
      <div className="rounded-3xl border border-emerald-500/30 bg-emerald-50/70 p-4 dark:bg-emerald-950/30">
        <div className="flex items-center gap-3">
          <Shield className="h-5 w-5 text-emerald-700 dark:text-emerald-400 shrink-0" />
          <p className="text-xs text-emerald-900 dark:text-emerald-200">
            <span className="font-bold">Super Admin Security Note: </span>
            {t.userManagement.superAdminNote}
          </p>
        </div>
      </div>

      {/* Main Grid: User List on Left & Module Access Toggles on Right */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Users Directory */}
        <div className="space-y-3">
          <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider">
            Registered Farm Logins ({users.length})
          </h3>

          <div className="space-y-2">
            {users.map(u => {
              const isSelected = selectedUser?.id === u.id;
              const isSuper = u.username === 'Saeeddev';

              return (
                <div
                  key={u.id}
                  onClick={() => setSelectedUser(u)}
                  className={`group cursor-pointer rounded-2xl border p-3.5 transition ${
                    isSelected
                      ? 'border-emerald-500 bg-white shadow-md ring-2 ring-emerald-500/20 dark:bg-slate-900'
                      : 'border-border bg-white hover:bg-slate-50 dark:bg-slate-900 dark:hover:bg-slate-800/60'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div
                        className="flex h-9 w-9 items-center justify-center rounded-xl font-bold text-white text-xs"
                        style={{ backgroundColor: isSuper ? activeColor.primary : '#64748B' }}
                      >
                        {u.fullName.charAt(0)}
                      </div>
                      <div>
                        <div className="flex items-center gap-1.5">
                          <h4 className="font-bold text-sm text-slate-900 dark:text-white leading-tight">
                            {u.fullName}
                          </h4>
                          {isSuper && (
                            <span className="rounded bg-emerald-100 px-1.5 py-0.2 text-[9px] font-bold text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
                              SUPER ADMIN
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-slate-400 font-mono">@{u.username}</p>
                      </div>
                    </div>

                    <span
                      className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                        u.isActive
                          ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                          : 'bg-slate-200 text-slate-600'
                      }`}
                    >
                      {u.isActive ? 'Active' : 'Disabled'}
                    </span>
                  </div>

                  <div className="mt-3 flex items-center justify-between border-t border-border pt-2 text-[11px] text-slate-500">
                    <span>{u.role}</span>
                    <span>
                      {Object.values(u.permissions).filter(Boolean).length} / 11 Modules Enabled
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right Column: 11 Module Access Toggles for Selected User */}
        <div className="lg:col-span-2 rounded-3xl border border-border bg-white p-6 shadow-sm dark:bg-slate-900">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between pb-4 border-b border-border gap-3">
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  Access Permissions for: <span className="text-emerald-600">{selectedUser?.fullName}</span>
                </h3>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                @{selectedUser?.username} • {selectedUser?.role}
              </p>
            </div>

            {selectedUser?.username !== 'Saeeddev' && (
              <div className="flex items-center gap-2">
                <button
                  onClick={handleGrantAll}
                  className="rounded-xl border border-border bg-slate-50 px-3 py-1.5 text-xs font-semibold text-emerald-700 hover:bg-emerald-50 dark:bg-slate-800 dark:text-emerald-400 transition"
                >
                  {t.userManagement.grantAll}
                </button>
                <button
                  onClick={handleRevokeAll}
                  className="rounded-xl border border-border bg-slate-50 px-3 py-1.5 text-xs font-semibold text-rose-600 hover:bg-rose-50 dark:bg-slate-800 dark:text-rose-400 transition"
                >
                  {t.userManagement.revokeAll}
                </button>
              </div>
            )}
          </div>

          {/* 11 Granular Module Switches */}
          <div className="mt-5 divide-y divide-border">
            {moduleDefinitions.map(mod => {
              const Icon = mod.icon;
              const hasPerm =
                selectedUser?.username === 'Saeeddev'
                  ? true
                  : !!selectedUser?.permissions[mod.key];

              return (
                <div
                  key={mod.key}
                  className="flex items-center justify-between py-3.5 hover:bg-slate-50/50 dark:hover:bg-slate-800/30 px-2 rounded-xl transition"
                >
                  <div className="flex items-center gap-3">
                    <div
                      className={`flex h-8 w-8 items-center justify-center rounded-xl transition ${
                        hasPerm
                          ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300'
                          : 'bg-slate-100 text-slate-400 dark:bg-slate-800'
                      }`}
                    >
                      <Icon className="h-4 w-4" />
                    </div>
                    <div>
                      <h4 className="font-bold text-xs sm:text-sm text-slate-900 dark:text-white">
                        {mod.name}
                      </h4>
                      <p className="text-[11px] text-slate-400">{mod.desc}</p>
                    </div>
                  </div>

                  {/* Toggle Switch */}
                  <button
                    disabled={selectedUser?.username === 'Saeeddev'}
                    onClick={() => handleToggleModule(mod.key)}
                    className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                      hasPerm ? 'bg-emerald-600' : 'bg-slate-300 dark:bg-slate-700'
                    } ${selectedUser?.username === 'Saeeddev' ? 'opacity-80 cursor-not-allowed' : ''}`}
                  >
                    <span
                      className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-md ring-0 transition duration-200 ease-in-out ${
                        hasPerm ? 'translate-x-5' : 'translate-x-0'
                      }`}
                    />
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Add User Modal */}
      {isAddUserModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm animate-in fade-in">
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

            <form onSubmit={handleCreateUser} className="mt-5 space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Full Name *
                </label>
                <input
                  type="text"
                  required
                  value={formFullName}
                  onChange={e => setFormFullName(e.target.value)}
                  placeholder="e.g. Rashid Ahmad"
                  className="w-full rounded-xl border border-border bg-slate-50 px-3 py-2 text-xs dark:bg-slate-800 text-slate-800 dark:text-slate-200"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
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
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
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
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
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
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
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
