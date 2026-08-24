'use client';

import React, { useState, useRef } from 'react';
import {
  Download,
  Upload,
  Database,
  CheckCircle2,
  AlertTriangle,
  FileJson,
  X,
  RefreshCw,
  ShieldCheck,
  HardDrive,
  Info,
} from 'lucide-react';
import { useTheme } from '@/lib/theme/context';
import { useAuth } from '@/lib/auth/context';
import { useData } from '@/lib/data/context';
import {
  createFullFarmBackup,
  downloadBackupFile,
  parseAndValidateBackup,
  BackupSnapshot,
} from '@/lib/backup';

interface BackupRestoreModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function BackupRestoreModal({ isOpen, onClose }: BackupRestoreModalProps) {
  const { activeColor } = useTheme();
  const { users, currentUser } = useAuth();
  const { getAllFarmDataSnapshot, restoreFullFarmData } = useData();

  const [importStatus, setImportStatus] = useState<string | null>(null);
  const [importError, setImportError] = useState<string | null>(null);
  const [stagedBackup, setStagedBackup] = useState<BackupSnapshot | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!isOpen) return null;

  const currentSnapshot = getAllFarmDataSnapshot();
  const totalEntityCount = Object.values(currentSnapshot).reduce(
    (acc, arr) => acc + (Array.isArray(arr) ? arr.length : 0),
    users.length
  );

  const handleExportBackup = () => {
    const snapshot = createFullFarmBackup(currentSnapshot, users, currentUser);
    downloadBackupFile(snapshot);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setImportError(null);
    setImportStatus('Validating backup file integrity...');

    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result as string;
      const result = parseAndValidateBackup(content);

      if (!result.valid || !result.snapshot) {
        setImportError(result.error || 'Failed to parse JSON backup file.');
        setImportStatus(null);
        setStagedBackup(null);
      } else {
        setStagedBackup(result.snapshot);
        setImportStatus('Backup verified successfully! Ready to restore.');
      }
    };
    reader.readAsText(file);
  };

  const handleConfirmRestore = () => {
    if (!stagedBackup) return;

    try {
      restoreFullFarmData(stagedBackup.data);
      setImportStatus('Database successfully restored! All 11 modules updated.');
      setTimeout(() => {
        onClose();
        setStagedBackup(null);
        setImportStatus(null);
      }, 1500);
    } catch (e: any) {
      setImportError(`Restoration error: ${e.message}`);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm animate-in fade-in">
      <div className="w-full max-w-xl rounded-3xl border border-border bg-white p-6 shadow-2xl dark:bg-slate-900 animate-in zoom-in-95 max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-border pb-4">
          <div className="flex items-center gap-2.5">
            <div
              className="flex h-9 w-9 items-center justify-center rounded-xl text-white shadow-sm"
              style={{ backgroundColor: activeColor.primary }}
            >
              <Database className="h-5 w-5" />
            </div>
            <div>
              <h3 className="font-bold text-base text-slate-900 dark:text-white">
                Farm Database Backup & 100% Restore
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Export full farm snapshots and restore accounts seamlessly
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

        {/* Section 1: Export Snapshot */}
        <div className="mt-5 rounded-2xl border border-border bg-slate-50/70 p-4 dark:bg-slate-800/40">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h4 className="font-bold text-sm text-slate-900 dark:text-white flex items-center gap-1.5">
                <HardDrive className="h-4 w-4 text-emerald-600" />
                <span>Export 100% Farm Data</span>
              </h4>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                Generates an encrypted JSON archive containing all 11 modules, user profiles, health logs, milk records, transactions, and system settings ({totalEntityCount} records).
              </p>
            </div>
            <button
              onClick={handleExportBackup}
              className="shrink-0 flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold text-white shadow-sm hover:opacity-95 transition"
              style={{ backgroundColor: activeColor.primary }}
            >
              <Download className="h-4 w-4" />
              <span>Export JSON</span>
            </button>
          </div>
        </div>

        {/* Section 2: Import / Restore */}
        <div className="mt-5 space-y-3">
          <h4 className="font-bold text-sm text-slate-900 dark:text-white flex items-center gap-1.5">
            <Upload className="h-4 w-4 text-sky-600" />
            <span>Restore Farm Database</span>
          </h4>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Upload any previous `.json` backup file. The system will validate data integrity and restore all farm records instantly.
          </p>

          <input
            ref={fileInputRef}
            type="file"
            accept=".json"
            onChange={handleFileChange}
            className="hidden"
          />

          <div
            onClick={() => fileInputRef.current?.click()}
            className="border-2 border-dashed border-border hover:border-emerald-500/60 rounded-2xl p-6 text-center cursor-pointer transition bg-slate-50/50 dark:bg-slate-800/20"
          >
            <FileJson className="mx-auto h-8 w-8 text-slate-400 mb-2" />
            <p className="text-xs font-bold text-slate-700 dark:text-slate-200">
              Click to browse or drop your backup JSON file here
            </p>
            <p className="text-[11px] text-slate-400 mt-1">Accepts .json farm snapshots</p>
          </div>

          {importStatus && (
            <div className="flex items-center gap-2 rounded-xl bg-emerald-50 p-3 text-xs text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300">
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              <span>{importStatus}</span>
            </div>
          )}

          {importError && (
            <div className="flex items-center gap-2 rounded-xl bg-rose-50 p-3 text-xs text-rose-800 dark:bg-rose-950/40 dark:text-rose-300">
              <AlertTriangle className="h-4 w-4 shrink-0" />
              <span>{importError}</span>
            </div>
          )}

          {stagedBackup && (
            <div className="rounded-2xl border border-emerald-300 bg-emerald-50/40 p-4 dark:bg-emerald-950/30 text-xs space-y-2">
              <div className="flex items-center justify-between font-bold text-emerald-900 dark:text-emerald-200">
                <span>Backup Archive Info</span>
                <span>Version: {stagedBackup.meta?.version}</span>
              </div>
              <div className="grid grid-cols-2 gap-2 text-[11px] text-slate-600 dark:text-slate-300">
                <p>Created: {new Date(stagedBackup.meta?.exportDate).toLocaleString()}</p>
                <p>Exported By: {stagedBackup.meta?.exportedBy}</p>
                <p>Animals: {stagedBackup.data?.animals?.length || 0}</p>
                <p>Milk Records: {stagedBackup.data?.milkRecords?.length || 0}</p>
                <p>Financial Txns: {stagedBackup.data?.transactions?.length || 0}</p>
                <p>Inventory SKUs: {stagedBackup.data?.inventory?.length || 0}</p>
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setStagedBackup(null)}
                  className="rounded-xl border border-border px-3 py-1.5 text-xs text-slate-600 dark:text-slate-300"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleConfirmRestore}
                  className="rounded-xl bg-emerald-600 px-4 py-1.5 text-xs font-bold text-white shadow-sm hover:bg-emerald-700 transition"
                >
                  Confirm & Apply Restore
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="mt-6 flex justify-end border-t border-border pt-4">
          <button
            onClick={onClose}
            className="rounded-xl border border-border px-4 py-2 text-xs font-semibold text-slate-600 dark:text-slate-300"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
