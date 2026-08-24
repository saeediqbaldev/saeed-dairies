'use client';

import React, { useState, useEffect, useRef } from 'react';
import {
  X,
  User,
  Shield,
  Palette,
  Database,
  CheckCircle2,
  Lock,
  Phone,
  Mail,
  Download,
  Upload,
  Camera,
  Trash2,
  AlertCircle,
  Building2,
} from 'lucide-react';
import { useI18n } from '@/lib/i18n/context';
import { useTheme, THEME_PALETTES } from '@/lib/theme/context';
import { useAuth } from '@/lib/auth/context';
import { useData } from '@/lib/data/context';
import { useModalDismiss } from '@/lib/hooks/useModalDismiss';
import { createFullFarmBackup, downloadBackupFile, parseAndValidateBackup } from '@/lib/backup';

interface ProfileSettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenFarmManagement?: () => void;
}

export function ProfileSettingsModal({ isOpen, onClose, onOpenFarmManagement }: ProfileSettingsModalProps) {
  const { t } = useI18n();
  const { activeColor, setColorPalette, mode, setMode } = useTheme();
  const { currentUser, users, updateUserProfile, isAdminOrChief } = useAuth();
  const { getAllFarmDataSnapshot, restoreFullFarmData } = useData();

  const { modalRef, handleBackdropClick } = useModalDismiss({ isOpen, onClose });

  const [activeTab, setActiveTab] = useState<'profile' | 'appearance' | 'backup'>('profile');

  // Form Profile State
  const [fullName, setFullName] = useState('');
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [cnic, setCnic] = useState('');
  const [avatar, setAvatar] = useState<string | undefined>(undefined);
  const [avatarError, setAvatarError] = useState<string | null>(null);
  const [savedSuccess, setSavedSuccess] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  // Backup & Restore State
  const [isExporting, setIsExporting] = useState(false);
  const [restoreFile, setRestoreFile] = useState<File | null>(null);
  const [restoreReport, setRestoreReport] = useState<any>(null);
  const [restoreSuccess, setRestoreSuccess] = useState(false);

  useEffect(() => {
    if (currentUser) {
      setFullName(currentUser.fullName || '');
      setUsername(currentUser.username || '');
      setEmail(currentUser.email || '');
      setPhone(currentUser.phone || '');
      setCnic(currentUser.cnic || '');
      setAvatar(currentUser.avatar || undefined);
    }
  }, [currentUser, isOpen]);

  if (!isOpen || !currentUser) return null;

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    setAvatarError(null);
    const file = e.target.files?.[0];
    if (!file) return;

    // Allowed types: jpeg, jpg, png, webp
    const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
    if (!allowedTypes.includes(file.type)) {
      setAvatarError('Please upload a valid image file (.jpg, .jpeg, .png, or .webp).');
      return;
    }

    // Max 2MB (2 * 1024 * 1024 bytes)
    const maxBytes = 2 * 1024 * 1024;
    if (file.size > maxBytes) {
      setAvatarError(`Image size is ${(file.size / (1024 * 1024)).toFixed(2)} MB. Maximum allowed size is 2.0 MB.`);
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setAvatar(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleRemovePhoto = () => {
    setAvatar(undefined);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    updateUserProfile(currentUser.id, {
      fullName: fullName.trim(),
      username: username.trim(),
      email: email.trim(),
      phone: phone.trim(),
      cnic: cnic.trim(),
      avatar: avatar,
    });
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 2500);
  };

  const handleDownloadBackup = () => {
    setIsExporting(true);
    try {
      const dataSnapshot = getAllFarmDataSnapshot();
      const snapshot = createFullFarmBackup(dataSnapshot, users, currentUser);
      downloadBackupFile(snapshot);
    } catch (e) {
      alert('Failed to generate full farm backup snapshot.');
    } finally {
      setIsExporting(false);
    }
  };

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setRestoreFile(file);
    const text = await file.text();
    const result = parseAndValidateBackup(text);
    setRestoreReport(result);
  };

  const handleApplyRestore = () => {
    if (!restoreReport || !restoreReport.valid || !restoreReport.snapshot) {
      alert('Invalid backup schema.');
      return;
    }
    if (window.confirm('Restore will replace your current database records with this snapshot. Continue?')) {
      restoreFullFarmData(restoreReport.snapshot.data);
      setRestoreSuccess(true);
      setTimeout(() => {
        setRestoreSuccess(false);
        setRestoreFile(null);
        setRestoreReport(null);
      }, 2000);
    }
  };

  return (
    <div
      onClick={handleBackdropClick}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm animate-in fade-in"
    >
      <div
        ref={modalRef}
        className="w-full max-w-xl rounded-3xl border border-border bg-white p-6 shadow-2xl dark:bg-slate-900 animate-in zoom-in-95 max-h-[90vh] overflow-y-auto flex flex-col"
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-border pb-4">
          <div className="flex items-center gap-3">
            {avatar ? (
              <img
                src={avatar}
                alt={currentUser.fullName}
                className="h-11 w-11 rounded-2xl object-cover border-2 border-emerald-500 shadow-sm"
              />
            ) : (
              <div
                className="flex h-11 w-11 items-center justify-center rounded-2xl text-white font-bold text-base shadow-sm"
                style={{ backgroundColor: activeColor.primary }}
              >
                {currentUser.fullName.charAt(0)}
              </div>
            )}
            <div>
              <h3 className="font-black text-lg text-slate-900 dark:text-white">
                Profile & Account Settings
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Manage profile avatar, credentials, theme colors, and farm data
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

        {/* Navigation Tabs */}
        <div className="mt-4 flex border-b border-border text-xs font-bold gap-2">
          <button
            onClick={() => setActiveTab('profile')}
            className={`pb-2 px-3 transition border-b-2 ${
              activeTab === 'profile'
                ? 'border-emerald-600 text-emerald-600 dark:border-emerald-400 dark:text-emerald-400'
                : 'border-transparent text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'
            }`}
          >
            <span className="flex items-center gap-1.5">
              <User className="h-3.5 w-3.5" />
              <span>Personal Profile</span>
            </span>
          </button>

          <button
            onClick={() => setActiveTab('appearance')}
            className={`pb-2 px-3 transition border-b-2 ${
              activeTab === 'appearance'
                ? 'border-emerald-600 text-emerald-600 dark:border-emerald-400 dark:text-emerald-400'
                : 'border-transparent text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'
            }`}
          >
            <span className="flex items-center gap-1.5">
              <Palette className="h-3.5 w-3.5" />
              <span>Theme & Palette</span>
            </span>
          </button>

          {/* Backup tab is ONLY visible to Admin & Chief */}
          {isAdminOrChief && (
            <button
              onClick={() => setActiveTab('backup')}
              className={`pb-2 px-3 transition border-b-2 ${
                activeTab === 'backup'
                  ? 'border-emerald-600 text-emerald-600 dark:border-emerald-400 dark:text-emerald-400'
                  : 'border-transparent text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'
              }`}
            >
              <span className="flex items-center gap-1.5">
                <Database className="h-3.5 w-3.5" />
                <span>Backup & Migration</span>
                <span className="rounded bg-emerald-100 px-1 py-0.2 text-[9px] font-bold text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
                  Admin
                </span>
              </span>
            </button>
          )}
        </div>

        {/* Tab 1: Profile Details & Photo Upload */}
        {activeTab === 'profile' && (
          <form onSubmit={handleSaveProfile} className="mt-5 space-y-4 text-xs">
            {savedSuccess && (
              <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-3 font-semibold text-emerald-700 dark:border-emerald-900/50 dark:bg-emerald-950/40 dark:text-emerald-300">
                <CheckCircle2 className="h-4 w-4 shrink-0" />
                <span>Profile details and photo updated successfully!</span>
              </div>
            )}

            {avatarError && (
              <div className="flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 p-3 font-semibold text-rose-700 dark:border-rose-900/50 dark:bg-rose-950/40 dark:text-rose-300">
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span>{avatarError}</span>
              </div>
            )}

            {/* Profile Avatar Upload Section */}
            <div className="rounded-2xl border border-border bg-slate-50 p-4 dark:bg-slate-800/50">
              <label className="block font-bold text-slate-700 dark:text-slate-300 mb-2">
                Profile Photo (JPG, PNG, WEBP up to 2MB)
              </label>
              <div className="flex items-center gap-4">
                <div className="relative">
                  {avatar ? (
                    <img
                      src={avatar}
                      alt="Avatar Preview"
                      className="h-16 w-16 rounded-2xl object-cover border-2 border-emerald-500 shadow-md"
                    />
                  ) : (
                    <div
                      className="flex h-16 w-16 items-center justify-center rounded-2xl text-white font-bold text-xl shadow-md"
                      style={{ backgroundColor: activeColor.primary }}
                    >
                      {fullName.charAt(0) || 'S'}
                    </div>
                  )}
                </div>

                <div className="space-y-1.5 flex-1">
                  <input
                    type="file"
                    ref={fileInputRef}
                    accept="image/jpeg,image/jpg,image/png,image/webp"
                    onChange={handlePhotoUpload}
                    className="hidden"
                    id="profile-avatar-upload"
                  />
                  <div className="flex flex-wrap items-center gap-2">
                    <label
                      htmlFor="profile-avatar-upload"
                      className="cursor-pointer inline-flex items-center gap-1.5 rounded-xl border border-border bg-white px-3 py-1.5 font-bold text-slate-700 hover:bg-slate-100 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700 transition shadow-sm"
                    >
                      <Camera className="h-3.5 w-3.5 text-emerald-600" />
                      <span>Upload New Photo</span>
                    </label>

                    {avatar && (
                      <button
                        type="button"
                        onClick={handleRemovePhoto}
                        className="inline-flex items-center gap-1 rounded-xl px-2.5 py-1.5 font-semibold text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/30 transition"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        <span>Remove</span>
                      </button>
                    )}
                  </div>
                  <p className="text-[11px] text-slate-400">
                    Recommended dimensions: 400x400 square. Max file size: 2MB.
                  </p>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Full Name *
                </label>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={e => setFullName(e.target.value)}
                  className="w-full rounded-xl border border-border bg-slate-50 px-3 py-2 text-slate-800 dark:bg-slate-800 dark:text-slate-200"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Username *
                </label>
                <input
                  type="text"
                  required
                  value={username}
                  onChange={e => setUsername(e.target.value)}
                  className="w-full rounded-xl border border-border bg-slate-50 px-3 py-2 text-slate-800 dark:bg-slate-800 dark:text-slate-200"
                />
              </div>
            </div>

            {/* Locked Role Field */}
            <div>
              <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1 flex items-center justify-between">
                <span>Assigned System Role</span>
                <span className="text-[10px] font-normal text-slate-400 flex items-center gap-1">
                  <Lock className="h-3 w-3" /> Managed by System Admin
                </span>
              </label>
              <div className="flex items-center justify-between rounded-xl border border-border bg-slate-100 p-2.5 dark:bg-slate-800/80">
                <div className="flex items-center gap-2">
                  <Shield className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                  <span className="font-bold text-slate-800 dark:text-slate-200">
                    {currentUser.role}
                  </span>
                </div>
                <span className="rounded bg-slate-200 px-2 py-0.5 text-[10px] font-semibold text-slate-600 dark:bg-slate-700 dark:text-slate-300">
                  Read Only
                </span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Contact Phone
                </label>
                <input
                  type="text"
                  value={phone}
                  onChange={e => setPhone(e.target.value)}
                  placeholder="+92 300 1234567"
                  className="w-full rounded-xl border border-border bg-slate-50 px-3 py-2 text-slate-800 dark:bg-slate-800 dark:text-slate-200"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Email Address
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  placeholder="user@saeeddairies.com"
                  className="w-full rounded-xl border border-border bg-slate-50 px-3 py-2 text-slate-800 dark:bg-slate-800 dark:text-slate-200"
                />
              </div>
            </div>

            <div>
              <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                National ID / CNIC
              </label>
              <input
                type="text"
                value={cnic}
                onChange={e => setCnic(e.target.value)}
                placeholder="37405-1234567-1"
                className="w-full rounded-xl border border-border bg-slate-50 px-3 py-2 text-slate-800 dark:bg-slate-800 dark:text-slate-200"
              />
            </div>

            {/* Super Admin Quick Multi-Farm Link */}
            {isAdminOrChief && onOpenFarmManagement && (
              <div className="rounded-2xl border border-border bg-slate-50/80 p-3 flex items-center justify-between dark:bg-slate-800/40">
                <div className="flex items-center gap-2">
                  <Building2 className="h-4 w-4 text-emerald-600" />
                  <div>
                    <p className="font-bold text-slate-800 dark:text-slate-200">Manage Farm Facilities</p>
                    <p className="text-[11px] text-slate-400">Register new branches, acreage, and farm managers</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenFarmManagement();
                  }}
                  className="rounded-xl border border-border bg-white px-3 py-1.5 font-bold text-slate-700 hover:bg-slate-100 dark:bg-slate-800 dark:text-slate-200 transition text-xs shadow-sm"
                >
                  Open Farm Manager
                </button>
              </div>
            )}

            <div className="flex justify-end gap-2 border-t border-border pt-4">
              <button
                type="button"
                onClick={onClose}
                className="rounded-xl border border-border px-4 py-2 font-semibold text-slate-600 dark:text-slate-300"
              >
                Close
              </button>
              <button
                type="submit"
                className="rounded-xl px-5 py-2 font-bold text-white shadow-md transition hover:opacity-95"
                style={{ backgroundColor: activeColor.primary }}
              >
                Save Changes
              </button>
            </div>
          </form>
        )}

        {/* Tab 2: Theme & Color Palette */}
        {activeTab === 'appearance' && (
          <div className="mt-5 space-y-5 text-xs">
            <div>
              <label className="block font-bold text-slate-700 dark:text-slate-300 mb-2">
                Brand Palette Colors
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                {THEME_PALETTES.map(p => {
                  const isSelected = activeColor.id === p.id;
                  return (
                    <button
                      key={p.id}
                      onClick={() => setColorPalette(p.id)}
                      className={`flex items-center gap-2.5 rounded-2xl border p-2.5 text-left transition ${
                        isSelected
                          ? 'border-emerald-500 bg-emerald-50/50 shadow-sm ring-2 ring-emerald-500/20 dark:bg-emerald-950/40'
                          : 'border-border bg-slate-50 hover:bg-slate-100 dark:bg-slate-800/60 dark:hover:bg-slate-800'
                      }`}
                    >
                      <span
                        className="h-5 w-5 shrink-0 rounded-full shadow-sm"
                        style={{ backgroundColor: p.primary }}
                      />
                      <span className="font-bold text-slate-800 dark:text-slate-200 truncate">
                        {p.name}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <label className="block font-bold text-slate-700 dark:text-slate-300 mb-2">
                Display Mode
              </label>
              <div className="grid grid-cols-2 gap-3">
                <button
                  onClick={() => setMode('light')}
                  className={`rounded-2xl border p-3 font-bold text-center transition ${
                    mode === 'light'
                      ? 'border-emerald-500 bg-white text-emerald-700 shadow-md ring-2 ring-emerald-500/20'
                      : 'border-border bg-slate-50 text-slate-600 hover:bg-slate-100 dark:bg-slate-800 dark:text-slate-300'
                  }`}
                >
                  ☀️ Light Mode
                </button>
                <button
                  onClick={() => setMode('dark')}
                  className={`rounded-2xl border p-3 font-bold text-center transition ${
                    mode === 'dark'
                      ? 'border-emerald-500 bg-slate-800 text-emerald-400 shadow-md ring-2 ring-emerald-500/20'
                      : 'border-border bg-slate-50 text-slate-600 hover:bg-slate-100 dark:bg-slate-800 dark:text-slate-300'
                  }`}
                >
                  🌙 Dark Mode
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Tab 3: Backup & Migration (Admin/Chief Only) */}
        {activeTab === 'backup' && isAdminOrChief && (
          <div className="mt-5 space-y-4 text-xs">
            {restoreSuccess && (
              <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-3 font-semibold text-emerald-700 dark:border-emerald-900/50 dark:bg-emerald-950/40 dark:text-emerald-300">
                <CheckCircle2 className="h-4 w-4 shrink-0" />
                <span>100% Farm Data Restored and Hydrated!</span>
              </div>
            )}

            {/* Export Section */}
            <div className="rounded-2xl border border-border bg-slate-50 p-4 dark:bg-slate-800/60">
              <h4 className="font-bold text-sm text-slate-900 dark:text-white flex items-center gap-2">
                <Download className="h-4 w-4 text-emerald-600" />
                <span>Export 100% Farm Snapshot</span>
              </h4>
              <p className="text-slate-500 dark:text-slate-400 mt-1">
                Generates a complete encrypted `.json` backup of all 11 modules, livestock lineage, milk records, transactions, inventory, and users.
              </p>
              <button
                onClick={handleDownloadBackup}
                disabled={isExporting}
                className="mt-3 flex items-center gap-1.5 rounded-xl px-4 py-2 font-bold text-white shadow-md transition"
                style={{ backgroundColor: activeColor.primary }}
              >
                <Download className="h-4 w-4" />
                <span>{isExporting ? 'Generating...' : 'Download Full Farm JSON Snapshot'}</span>
              </button>
            </div>

            {/* Restore Section */}
            <div className="rounded-2xl border border-border bg-slate-50 p-4 dark:bg-slate-800/60">
              <h4 className="font-bold text-sm text-slate-900 dark:text-white flex items-center gap-2">
                <Upload className="h-4 w-4 text-sky-600" />
                <span>Restore & Migrate Farm Data</span>
              </h4>
              <p className="text-slate-500 dark:text-slate-400 mt-1">
                Select a valid Saeed Dairies `.json` backup file to restore farm state.
              </p>

              <input
                type="file"
                accept=".json"
                onChange={handleFileSelect}
                className="mt-3 block w-full text-xs text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:bg-emerald-50 file:text-emerald-700 hover:file:bg-emerald-100 dark:file:bg-emerald-950 dark:file:text-emerald-300"
              />

              {restoreReport && (
                <div className="mt-3 rounded-xl border border-slate-200 bg-white p-3 dark:border-slate-700 dark:bg-slate-900">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-slate-800 dark:text-slate-200">
                      {restoreReport.valid ? '✅ Valid Farm Snapshot' : '❌ Corrupted File'}
                    </span>
                  </div>

                  {restoreReport.valid && (
                    <button
                      onClick={handleApplyRestore}
                      className="mt-3 w-full rounded-xl bg-emerald-600 py-2 font-bold text-white shadow-md hover:bg-emerald-700 transition"
                    >
                      Apply 100% Database Restore
                    </button>
                  )}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
