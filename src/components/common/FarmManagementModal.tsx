'use client';

import React, { useState, useEffect } from 'react';
import {
  Building2,
  Plus,
  Edit2,
  Trash2,
  X,
  CheckCircle2,
  MapPin,
  Phone,
  User,
  Layers,
  AlertTriangle,
} from 'lucide-react';
import { useI18n } from '@/lib/i18n/context';
import { useTheme } from '@/lib/theme/context';
import { useAuth } from '@/lib/auth/context';
import { useData } from '@/lib/data/context';
import { useModalDismiss } from '@/lib/hooks/useModalDismiss';
import { Farm } from '@/lib/types';

interface FarmManagementModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function FarmManagementModal({ isOpen, onClose }: FarmManagementModalProps) {
  const { t } = useI18n();
  const { activeColor } = useTheme();
  const { isAdminOrChief } = useAuth();
  const { farms, addFarm, updateFarm, deleteFarm, activeFarmId, setActiveFarmId } = useData();

  const { modalRef, handleBackdropClick } = useModalDismiss({ isOpen, onClose });

  const [isEditing, setIsEditing] = useState<Farm | null>(null);
  const [isAdding, setIsAdding] = useState(false);

  // Form State
  const [formName, setFormName] = useState('');
  const [formCode, setFormCode] = useState('');
  const [formLocation, setFormLocation] = useState('');
  const [formAcres, setFormAcres] = useState<number>(50);
  const [formManager, setFormManager] = useState('');
  const [formPhone, setFormPhone] = useState('');

  if (!isOpen) return null;

  const handleOpenAdd = () => {
    setIsEditing(null);
    setFormName('');
    setFormCode(`SD-${Math.random().toString(36).substring(2, 5).toUpperCase()}`);
    setFormLocation('Punjab, Pakistan');
    setFormAcres(50);
    setFormManager('Saeed Iqbal');
    setFormPhone('+92 300 1234567');
    setIsAdding(true);
  };

  const handleOpenEdit = (farm: Farm) => {
    setIsAdding(false);
    setIsEditing(farm);
    setFormName(farm.name);
    setFormCode(farm.code);
    setFormLocation(farm.location);
    setFormAcres(farm.totalAcres);
    setFormManager(farm.managerName);
    setFormPhone(farm.contactPhone);
  };

  const handleSaveFarm = (e: React.FormEvent) => {
    e.preventDefault();
    if (isEditing) {
      updateFarm(isEditing.id, {
        name: formName.trim(),
        code: formCode.trim().toUpperCase(),
        location: formLocation.trim(),
        totalAcres: Number(formAcres),
        managerName: formManager.trim(),
        contactPhone: formPhone.trim(),
      });
      setIsEditing(null);
    } else {
      addFarm({
        name: formName.trim(),
        code: formCode.trim().toUpperCase(),
        location: formLocation.trim(),
        totalAcres: Number(formAcres),
        managerName: formManager.trim(),
        contactPhone: formPhone.trim(),
      });
      setIsAdding(false);
    }
  };

  const handleDelete = (farm: Farm) => {
    if (farm.isPrimary) {
      alert('Cannot delete the primary headquarters farm.');
      return;
    }
    if (window.confirm(`Are you sure you want to delete "${farm.name}"? All livestock associated with this branch will remain in the database.`)) {
      deleteFarm(farm.id);
    }
  };

  return (
    <div
      onClick={handleBackdropClick}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm animate-in fade-in"
    >
      <div
        ref={modalRef}
        className="w-full max-w-2xl rounded-3xl border border-border bg-white p-6 shadow-2xl dark:bg-slate-900 animate-in zoom-in-95 max-h-[90vh] overflow-y-auto flex flex-col"
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-border pb-4">
          <div className="flex items-center gap-2.5">
            <div
              className="flex h-9 w-9 items-center justify-center rounded-xl text-white shadow-sm"
              style={{ backgroundColor: activeColor.primary }}
            >
              <Building2 className="h-5 w-5" />
            </div>
            <div>
              <h3 className="font-black text-lg text-slate-900 dark:text-white">
                Multi-Farm Management
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Register, edit, and manage multiple farm facilities across Pakistan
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

        {/* Action button */}
        {!isAdding && !isEditing && (
          <div className="mt-4 flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500">
              Active Branches ({farms.length})
            </span>
            {isAdminOrChief && (
              <button
                onClick={handleOpenAdd}
                className="flex items-center gap-1.5 rounded-xl px-3.5 py-1.5 text-xs font-bold text-white shadow-sm transition hover:opacity-95"
                style={{ backgroundColor: activeColor.primary }}
              >
                <Plus className="h-4 w-4" />
                <span>Add New Farm Facility</span>
              </button>
            )}
          </div>
        )}

        {/* Add/Edit Form */}
        {(isAdding || isEditing) && (
          <form onSubmit={handleSaveFarm} className="mt-4 rounded-2xl border border-border bg-slate-50 p-4 dark:bg-slate-800/60 space-y-3 text-xs">
            <div className="flex items-center justify-between border-b border-border pb-2">
              <h4 className="font-bold text-sm text-slate-900 dark:text-white">
                {isEditing ? `Edit Farm: ${isEditing.name}` : 'Register New Farm Branch'}
              </h4>
              <button
                type="button"
                onClick={() => {
                  setIsAdding(false);
                  setIsEditing(null);
                }}
                className="text-xs text-slate-400 hover:text-slate-700"
              >
                Cancel
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Farm Facility Name *</label>
                <input
                  type="text"
                  required
                  value={formName}
                  onChange={e => setFormName(e.target.value)}
                  placeholder="e.g. Saeed Dairies - Okara Breeding Unit"
                  className="w-full rounded-xl border border-border bg-white px-3 py-2 text-slate-800 dark:bg-slate-900 dark:text-slate-200"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Branch Code *</label>
                <input
                  type="text"
                  required
                  value={formCode}
                  onChange={e => setFormCode(e.target.value)}
                  placeholder="e.g. SD-OKR"
                  className="w-full rounded-xl border border-border bg-white px-3 py-2 text-slate-800 dark:bg-slate-900 dark:text-slate-200 uppercase font-mono"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Location / Address *</label>
                <input
                  type="text"
                  required
                  value={formLocation}
                  onChange={e => setFormLocation(e.target.value)}
                  placeholder="e.g. Okara Bypass, Punjab"
                  className="w-full rounded-xl border border-border bg-white px-3 py-2 text-slate-800 dark:bg-slate-900 dark:text-slate-200"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Total Acreage (Acres)</label>
                <input
                  type="number"
                  step="0.1"
                  required
                  value={formAcres}
                  onChange={e => setFormAcres(parseFloat(e.target.value))}
                  className="w-full rounded-xl border border-border bg-white px-3 py-2 text-slate-800 dark:bg-slate-900 dark:text-slate-200"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Manager in Charge</label>
                <input
                  type="text"
                  required
                  value={formManager}
                  onChange={e => setFormManager(e.target.value)}
                  placeholder="e.g. Dr. Tariq Mehmood"
                  className="w-full rounded-xl border border-border bg-white px-3 py-2 text-slate-800 dark:bg-slate-900 dark:text-slate-200"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Contact Phone</label>
                <input
                  type="text"
                  value={formPhone}
                  onChange={e => setFormPhone(e.target.value)}
                  placeholder="+92 300 1234567"
                  className="w-full rounded-xl border border-border bg-white px-3 py-2 text-slate-800 dark:bg-slate-900 dark:text-slate-200"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => {
                  setIsAdding(false);
                  setIsEditing(null);
                }}
                className="rounded-xl border border-border px-4 py-1.5 font-semibold text-slate-600 dark:text-slate-300"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-xl px-4 py-1.5 font-bold text-white shadow-md"
                style={{ backgroundColor: activeColor.primary }}
              >
                {isEditing ? 'Save Farm Updates' : 'Create Farm Facility'}
              </button>
            </div>
          </form>
        )}

        {/* List of Farms */}
        <div className="mt-4 space-y-3">
          {farms.map(farm => (
            <div
              key={farm.id}
              className={`rounded-2xl border p-4 transition ${
                activeFarmId === farm.id
                  ? 'border-emerald-500 bg-emerald-50/40 dark:bg-emerald-950/20 shadow-sm'
                  : 'border-border bg-slate-50/70 dark:bg-slate-800/40'
              }`}
            >
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="rounded bg-slate-200 px-2 py-0.5 text-[10px] font-mono font-bold text-slate-800 dark:bg-slate-700 dark:text-slate-200">
                      {farm.code}
                    </span>
                    <h4 className="font-bold text-sm text-slate-900 dark:text-white">
                      {farm.name}
                    </h4>
                    {farm.isPrimary && (
                      <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[9px] font-bold text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
                        HQ Main Branch
                      </span>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500 dark:text-slate-400 pt-1">
                    <span className="flex items-center gap-1">
                      <MapPin className="h-3.5 w-3.5 text-slate-400" />
                      {farm.location}
                    </span>
                    <span className="flex items-center gap-1">
                      <Layers className="h-3.5 w-3.5 text-slate-400" />
                      {farm.totalAcres} Acres
                    </span>
                    <span className="flex items-center gap-1">
                      <User className="h-3.5 w-3.5 text-slate-400" />
                      Manager: {farm.managerName}
                    </span>
                    <span className="flex items-center gap-1 font-mono">
                      <Phone className="h-3.5 w-3.5 text-slate-400" />
                      {farm.contactPhone}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
                  <button
                    onClick={() => setActiveFarmId(farm.id)}
                    className={`rounded-xl px-3 py-1.5 text-xs font-semibold transition ${
                      activeFarmId === farm.id
                        ? 'bg-emerald-600 text-white font-bold shadow-sm'
                        : 'border border-border bg-white text-slate-700 hover:bg-slate-100 dark:bg-slate-800 dark:text-slate-200'
                    }`}
                  >
                    {activeFarmId === farm.id ? 'Active Farm' : 'Switch Here'}
                  </button>

                  {isAdminOrChief && (
                    <>
                      <button
                        onClick={() => handleOpenEdit(farm)}
                        className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-200 dark:hover:bg-slate-700 transition"
                        title="Edit Farm"
                      >
                        <Edit2 className="h-4 w-4" />
                      </button>
                      {!farm.isPrimary && (
                        <button
                          onClick={() => handleDelete(farm)}
                          className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/40 transition"
                          title="Delete Farm"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      )}
                    </>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>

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
