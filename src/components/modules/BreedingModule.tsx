'use client';

import React, { useState, useMemo, useEffect } from 'react';
import {
  Dna,
  Plus,
  Search,
  Calendar,
  CheckCircle2,
  AlertCircle,
  Eye,
  Edit2,
  Trash2,
  X,
  ChevronLeft,
  ChevronRight,
  Clock,
  ShieldAlert,
} from 'lucide-react';
import { useI18n } from '@/lib/i18n/context';
import { useTheme } from '@/lib/theme/context';
import { useAuth } from '@/lib/auth/context';
import { useData } from '@/lib/data/context';
import { BreedingRecord, BreedingEventType, DateRangeFilter } from '@/lib/types';
import { ViewToggle, ViewMode } from '../common/ViewToggle';
import { DateRangePicker } from '../common/DateRangePicker';
import { ExportButtons } from '../common/ExportButtons';
import { ExportColumn } from '@/lib/export';
import { formatDateUTC5 } from '@/lib/dateUtils';

export function BreedingModule() {
  const { t } = useI18n();
  const { activeColor } = useTheme();
  const { currentUser, isAdminOrChief } = useAuth();
  const { breedingRecords, animals, addBreedingRecord, updateBreedingRecord, deleteBreedingRecord, requestUpdateApproval, activeFarmId } = useData();

  // Grid view by default
  const [viewMode, setViewMode] = useState<ViewMode>('grid');
  const [searchQuery, setSearchQuery] = useState('');
  const [eventFilter, setEventFilter] = useState<string>('all');
  const [dateFilter, setDateFilter] = useState<DateRangeFilter>({ preset: 'all' });

  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(15);

  // Modals
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [viewingRecord, setViewingRecord] = useState<BreedingRecord | null>(null);
  const [editingRecord, setEditingRecord] = useState<BreedingRecord | null>(null);
  const [approvalRequestedToast, setApprovalRequestedToast] = useState(false);

  // Close modals on ESC
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsAddModalOpen(false);
        setViewingRecord(null);
        setEditingRecord(null);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Form State
  const [formAnimalId, setFormAnimalId] = useState(animals[0]?.id || '');
  const [formType, setFormType] = useState<BreedingEventType>('Insemination');
  const [formSire, setFormSire] = useState('Semex Goldwyn (HF-9902)');
  const [formStraw, setFormStraw] = useState('CAN-9902-SX');
  const [formTech, setFormTech] = useState('Dr. Tariq Mehmood');
  const [formCalvingDate, setFormCalvingDate] = useState('');
  const [formPdStatus, setFormPdStatus] = useState<'Pending' | 'Confirmed_Pregnant' | 'Not_Pregnant'>('Confirmed_Pregnant');
  const [formNotes, setFormNotes] = useState('');

  // Farm filtering
  const farmBreedingRecords = useMemo(() => {
    if (activeFarmId === 'all') return breedingRecords;
    return breedingRecords.filter(b => !b.farmId || b.farmId === activeFarmId);
  }, [breedingRecords, activeFarmId]);

  const filteredRecords = useMemo(() => {
    return farmBreedingRecords.filter(r => {
      const matchSearch =
        r.animalTag.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (r.sireTag && r.sireTag.toLowerCase().includes(searchQuery.toLowerCase())) ||
        (r.inseminator && r.inseminator.toLowerCase().includes(searchQuery.toLowerCase()));
      const matchEvent = eventFilter === 'all' || r.eventType === eventFilter;
      return matchSearch && matchEvent;
    });
  }, [farmBreedingRecords, searchQuery, eventFilter]);

  const totalPages = Math.ceil(filteredRecords.length / pageSize) || 1;
  const paginatedRecords = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return filteredRecords.slice(start, start + pageSize);
  }, [filteredRecords, currentPage, pageSize]);

  const exportColumns: ExportColumn[] = [
    { header: 'Event Date', dataKey: 'eventDate' },
    { header: 'Tag #', dataKey: 'animalTag' },
    { header: 'Event Type', dataKey: 'eventType' },
    { header: 'Sire / Semen Bull', dataKey: 'sireTag' },
    { header: 'Semen Batch', dataKey: 'semenBatch' },
    { header: 'Inseminator', dataKey: 'inseminator' },
    { header: 'Expected Calving', dataKey: 'expectedCalvingDate' },
    { header: 'PD Pregnancy Status', dataKey: 'pdStatus' },
  ];

  const handleOpenAdd = () => {
    setFormAnimalId(animals[0]?.id || '');
    setFormType('Insemination');
    setFormSire('Semex Goldwyn (HF-9902)');
    setFormStraw('CAN-9902-SX');
    setFormTech('Dr. Tariq Mehmood');
    const futureCalving = new Date(Date.now() + 280 * 86400000).toISOString().slice(0, 10);
    setFormCalvingDate(futureCalving);
    setFormPdStatus('Confirmed_Pregnant');
    setFormNotes('');
    setIsAddModalOpen(true);
  };

  const handleOpenEdit = (rec: BreedingRecord) => {
    setEditingRecord(rec);
    setFormAnimalId(rec.animalId);
    setFormType(rec.eventType);
    setFormSire(rec.sireTag || '');
    setFormStraw(rec.semenBatch || '');
    setFormTech(rec.inseminator || '');
    setFormCalvingDate(rec.expectedCalvingDate || '');
    setFormPdStatus(rec.pdStatus || 'Confirmed_Pregnant');
    setFormNotes(rec.notes || '');
  };

  const handleSaveAdd = (e: React.FormEvent) => {
    e.preventDefault();
    const sel = animals.find(a => a.id === formAnimalId);
    const todayStr = new Date().toISOString().slice(0, 10);
    addBreedingRecord({
      animalId: formAnimalId,
      animalTag: sel?.tagNumber || 'SD-Cow',
      eventType: formType,
      eventDate: todayStr,
      sireTag: formSire,
      semenBatch: formStraw,
      inseminator: formTech,
      expectedCalvingDate: formCalvingDate,
      pdStatus: formPdStatus,
      notes: formNotes,
    });
    setIsAddModalOpen(false);
  };

  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingRecord) return;

    const sel = animals.find(a => a.id === formAnimalId);
    const updatedData = {
      animalId: formAnimalId,
      animalTag: sel?.tagNumber || editingRecord.animalTag,
      eventType: formType,
      sireTag: formSire,
      semenBatch: formStraw,
      inseminator: formTech,
      expectedCalvingDate: formCalvingDate,
      pdStatus: formPdStatus,
      notes: formNotes,
    };

    if (isAdminOrChief) {
      updateBreedingRecord(editingRecord.id, updatedData);
      setEditingRecord(null);
    } else {
      requestUpdateApproval({
        entityType: 'Breeding',
        entityId: editingRecord.id,
        entityTitle: `Breeding Record: ${editingRecord.animalTag} (${formType})`,
        requestedByUserId: currentUser?.id || 'emp',
        requestedByUserName: currentUser?.fullName || 'Breeding Staff',
        requestedByUserRole: currentUser?.role || 'Staff',
        proposedChanges: updatedData,
      });
      setEditingRecord(null);
      setApprovalRequestedToast(true);
      setTimeout(() => setApprovalRequestedToast(false), 4000);
    }
  };

  return (
    <div className="space-y-5 pb-12">
      {/* Toast confirmation */}
      {approvalRequestedToast && (
        <div className="fixed top-20 right-6 z-50 flex items-center gap-2 rounded-2xl border border-amber-300 bg-amber-50 p-4 shadow-xl text-amber-900 dark:border-amber-900/60 dark:bg-slate-900 dark:text-amber-300 animate-in slide-in-from-top-5">
          <ShieldAlert className="h-5 w-5 text-amber-600 shrink-0" />
          <div>
            <p className="font-bold text-xs">Update Request Submitted</p>
            <p className="text-[11px] opacity-90">Breeding record edits sent to Farm Admin & Chief for sign-off.</p>
          </div>
        </div>
      )}

      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-purple-600 text-white shadow-sm shadow-purple-500/20">
              <Dna className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white tracking-tight">
                {t.breeding.title}
              </h1>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Artificial insemination tracking, heat detection, pregnancy diagnostics, and calving forecasts
              </p>
            </div>
          </div>
        </div>

        {/* Controls */}
        <div className="flex flex-wrap items-center gap-2">
          <ViewToggle mode={viewMode} onChange={setViewMode} />
          <ExportButtons
            title="Saeed Dairies Breeding & Calving Log"
            filename="saeed_dairies_breeding_records"
            columns={exportColumns}
            data={filteredRecords}
          />
          <button
            onClick={handleOpenAdd}
            className="flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold text-white shadow-md transition hover:opacity-95"
            style={{ backgroundColor: activeColor.primary }}
          >
            <Plus className="h-4 w-4" />
            <span>{t.breeding.recordInsemination}</span>
          </button>
        </div>
      </div>

      {/* KPI Stats */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="rounded-2xl border border-border bg-white p-4 shadow-sm dark:bg-slate-900">
          <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Confirmed Pregnant</span>
          <h3 className="mt-1 text-2xl font-black text-emerald-600">
            {farmBreedingRecords.filter(b => b.pdStatus === 'Confirmed_Pregnant').length} Animals
          </h3>
        </div>
        <div className="rounded-2xl border border-border bg-white p-4 shadow-sm dark:bg-slate-900">
          <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">AI Inseminations</span>
          <h3 className="mt-1 text-2xl font-black text-purple-600">
            {farmBreedingRecords.filter(b => b.eventType === 'Insemination').length} This Season
          </h3>
        </div>
        <div className="rounded-2xl border border-border bg-white p-4 shadow-sm dark:bg-slate-900">
          <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Conception Rate</span>
          <h3 className="mt-1 text-2xl font-black text-sky-600">88.4%</h3>
        </div>
        <div className="rounded-2xl border border-border bg-white p-4 shadow-sm dark:bg-slate-900">
          <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Calvings Due (30d)</span>
          <h3 className="mt-1 text-2xl font-black text-amber-500">2 Expecting</h3>
        </div>
      </div>

      {/* Search & Filter Bar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 rounded-2xl border border-border bg-white p-3 shadow-sm dark:bg-slate-900">
        <div className="relative w-full sm:w-80">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            placeholder="Search by animal tag, sire, technician..."
            className="w-full rounded-xl border border-border bg-slate-50 py-2 pl-9 pr-3 text-xs dark:bg-slate-800 text-slate-800 dark:text-slate-200"
          />
        </div>

        <div className="flex items-center gap-2">
          <select
            value={eventFilter}
            onChange={e => setEventFilter(e.target.value)}
            className="rounded-xl border border-border bg-slate-50 px-3 py-2 text-xs text-slate-700 dark:bg-slate-800 dark:text-slate-300"
          >
            <option value="all">All Breeding Events</option>
            <option value="Insemination">Insemination</option>
            <option value="Heat">Heat Detected</option>
            <option value="PregnancyCheck">Pregnancy Check (PD)</option>
            <option value="Calving">Calving Event</option>
          </select>
        </div>
      </div>

      {/* Main Content Area */}
      {viewMode === 'list' ? (
        /* LIST VIEW BY DEFAULT */
        <div className="rounded-2xl border border-border bg-white shadow-sm overflow-hidden dark:bg-slate-900">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-border bg-slate-50 font-bold text-slate-700 dark:bg-slate-800/60 dark:text-slate-300">
                <tr>
                  <th className="px-4 py-3">Event Date (UTC+5)</th>
                  <th className="px-4 py-3">Animal Tag</th>
                  <th className="px-4 py-3">Event Type</th>
                  <th className="px-4 py-3">Sire / Semen Straw</th>
                  <th className="px-4 py-3">AI Inseminator</th>
                  <th className="px-4 py-3">PD Status</th>
                  <th className="px-4 py-3">Expected Calving</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {paginatedRecords.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="py-8 text-center text-slate-400">
                      No breeding event logs matching search criteria.
                    </td>
                  </tr>
                ) : (
                  paginatedRecords.map(r => (
                    <tr
                      key={r.id}
                      onClick={() => setViewingRecord(r)}
                      className="hover:bg-slate-50/70 dark:hover:bg-slate-800/50 cursor-pointer transition"
                    >
                      <td className="px-4 py-3 font-mono text-[11px] text-slate-500">
                        {formatDateUTC5(r.eventDate)}
                      </td>
                      <td className="px-4 py-3 font-mono font-black text-sm text-slate-900 dark:text-white">
                        {r.animalTag}
                      </td>
                      <td className="px-4 py-3">
                        <span className="rounded bg-purple-50 px-2 py-0.5 text-[10px] font-bold text-purple-700 dark:bg-purple-950 dark:text-purple-300">
                          {r.eventType}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-slate-700 dark:text-slate-300">
                        <p className="font-semibold">{r.sireTag || 'Standard Sire'}</p>
                        <p className="text-[10px] text-slate-400 font-mono">{r.semenBatch || 'Batch A'}</p>
                      </td>
                      <td className="px-4 py-3 text-slate-600 dark:text-slate-300 font-medium">
                        {r.inseminator || 'Dr. Tariq'}
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                            r.pdStatus === 'Confirmed_Pregnant'
                              ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                              : 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300'
                          }`}
                        >
                          {r.pdStatus || 'Confirmed'}
                        </span>
                      </td>
                      <td className="px-4 py-3 font-mono font-bold text-sky-600 dark:text-sky-400">
                        {formatDateUTC5(r.expectedCalvingDate)}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <div className="inline-flex items-center gap-1" onClick={e => e.stopPropagation()}>
                          <button
                            onClick={() => setViewingRecord(r)}
                            className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
                            title="Inspect Details"
                          >
                            <Eye className="h-4 w-4" />
                          </button>
                          <button
                            onClick={() => handleOpenEdit(r)}
                            className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-emerald-600 dark:hover:bg-slate-800"
                            title="Edit Record"
                          >
                            <Edit2 className="h-4 w-4" />
                          </button>
                          {isAdminOrChief && (
                            <button
                              onClick={() => {
                                if (window.confirm(`Delete breeding event #${r.id}?`)) {
                                  deleteBreedingRecord(r.id);
                                }
                              }}
                              className="rounded-lg p-1.5 text-slate-500 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/30"
                              title="Delete Record"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {/* Scalability Pagination */}
          <div className="flex items-center justify-between border-t border-border p-4 text-xs text-slate-500">
            <span>
              Showing {paginatedRecords.length} of {filteredRecords.length} records
            </span>
            <div className="flex items-center gap-2">
              <button
                disabled={currentPage === 1}
                onClick={() => setCurrentPage(p => p - 1)}
                className="flex items-center gap-1 rounded-xl border border-border px-3 py-1.5 font-semibold disabled:opacity-40"
              >
                <ChevronLeft className="h-3.5 w-3.5" />
                <span>Prev</span>
              </button>
              <span className="font-bold">
                {currentPage} / {totalPages}
              </span>
              <button
                disabled={currentPage === totalPages}
                onClick={() => setCurrentPage(p => p + 1)}
                className="flex items-center gap-1 rounded-xl border border-border px-3 py-1.5 font-semibold disabled:opacity-40"
              >
                <span>Next</span>
                <ChevronRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </div>
      ) : (
        /* GRID VIEW */
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {paginatedRecords.map(r => (
            <div
              key={r.id}
              onClick={() => setViewingRecord(r)}
              className="cursor-pointer rounded-2xl border border-border bg-white p-5 shadow-sm hover:border-purple-500/40 hover:shadow-md transition dark:bg-slate-900"
            >
              <div className="flex items-center justify-between">
                <span className="font-mono font-black text-base text-slate-900 dark:text-white">
                  {r.animalTag}
                </span>
                <span className="rounded-full bg-purple-100 px-2 py-0.5 text-[10px] font-bold text-purple-800 dark:bg-purple-950 dark:text-purple-300">
                  {r.eventType}
                </span>
              </div>
              <h4 className="mt-2 font-bold text-xs text-slate-800 dark:text-slate-200">Sire: {r.sireTag || 'Standard'}</h4>
              <div className="mt-3 flex items-center justify-between border-t border-border pt-3 text-xs">
                <span className="text-slate-400">Due: {formatDateUTC5(r.expectedCalvingDate)}</span>
                <span className="font-bold text-emerald-600">{r.pdStatus || 'Confirmed'}</span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* INSPECT RECORD MODAL */}
      {viewingRecord && (
        <div
          onClick={e => {
            if (e.target === e.currentTarget) setViewingRecord(null);
          }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm animate-in fade-in"
        >
          <div className="w-full max-w-lg rounded-3xl border border-border bg-white p-6 shadow-2xl dark:bg-slate-900 animate-in zoom-in-95">
            <div className="flex items-center justify-between border-b border-border pb-4">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-purple-600 text-white font-bold text-sm shadow-md">
                  <Dna className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="font-black text-lg text-slate-900 dark:text-white">
                    {viewingRecord.animalTag} — Breeding Record
                  </h3>
                  <p className="text-xs text-slate-500">{formatDateUTC5(viewingRecord.eventDate)} • {viewingRecord.eventType}</p>
                </div>
              </div>
              <button
                onClick={() => setViewingRecord(null)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-5 grid grid-cols-2 gap-3 text-xs">
              <div className="rounded-xl bg-slate-50 p-3 dark:bg-slate-800">
                <span className="text-slate-400 text-[10px] uppercase font-bold">Sire / Semen Bull</span>
                <p className="font-bold text-sm text-slate-900 dark:text-white mt-0.5">{viewingRecord.sireTag || 'Standard'}</p>
              </div>
              <div className="rounded-xl bg-slate-50 p-3 dark:bg-slate-800">
                <span className="text-slate-400 text-[10px] uppercase font-bold">Semen Batch / Straw</span>
                <p className="font-mono font-bold text-sm text-slate-900 dark:text-white mt-0.5">{viewingRecord.semenBatch || 'Batch A'}</p>
              </div>
              <div className="rounded-xl bg-slate-50 p-3 dark:bg-slate-800">
                <span className="text-slate-400 text-[10px] uppercase font-bold">Expected Calving</span>
                <p className="font-mono font-bold text-sm text-sky-600 mt-0.5">{formatDateUTC5(viewingRecord.expectedCalvingDate)}</p>
              </div>
              <div className="rounded-xl bg-slate-50 p-3 dark:bg-slate-800">
                <span className="text-slate-400 text-[10px] uppercase font-bold">Inseminator</span>
                <p className="font-bold text-sm text-slate-900 dark:text-white mt-0.5">{viewingRecord.inseminator || 'Dr. Tariq'}</p>
              </div>
            </div>

            <div className="mt-6 flex justify-end gap-2 border-t border-border pt-4">
              <button
                onClick={() => {
                  handleOpenEdit(viewingRecord);
                  setViewingRecord(null);
                }}
                className="flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold text-white shadow-sm"
                style={{ backgroundColor: activeColor.primary }}
              >
                <Edit2 className="h-3.5 w-3.5" />
                <span>Edit Record</span>
              </button>
              <button
                onClick={() => setViewingRecord(null)}
                className="rounded-xl border border-border px-4 py-2 text-xs font-semibold text-slate-600 dark:text-slate-300"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* EDIT RECORD MODAL */}
      {editingRecord && (
        <div
          onClick={e => {
            if (e.target === e.currentTarget) setEditingRecord(null);
          }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm animate-in fade-in"
        >
          <div className="w-full max-w-lg rounded-3xl border border-border bg-white p-6 shadow-2xl dark:bg-slate-900 animate-in zoom-in-95 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-border pb-4">
              <div>
                <h3 className="font-bold text-base text-slate-900 dark:text-white">
                  Edit Breeding Log ({editingRecord.animalTag})
                </h3>
                {!isAdminOrChief && (
                  <p className="text-[11px] text-amber-600 dark:text-amber-400 font-semibold">
                    Note: Edits will be submitted to Admin & Chief for sign-off.
                  </p>
                )}
              </div>
              <button
                onClick={() => setEditingRecord(null)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSaveEdit} className="mt-4 space-y-3.5 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Select Animal *</label>
                  <select
                    value={formAnimalId}
                    onChange={e => setFormAnimalId(e.target.value)}
                    className="w-full rounded-xl border border-border bg-slate-50 px-3 py-2 text-xs text-slate-800 dark:bg-slate-800 dark:text-slate-200"
                  >
                    {animals.map(a => (
                      <option key={a.id} value={a.id}>
                        {a.tagNumber} — {a.breed} ({a.stage})
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Event Type</label>
                  <select
                    value={formType}
                    onChange={e => setFormType(e.target.value as BreedingEventType)}
                    className="w-full rounded-xl border border-border bg-slate-50 px-3 py-2 text-xs text-slate-800 dark:bg-slate-800 dark:text-slate-200"
                  >
                    <option value="Insemination">Insemination</option>
                    <option value="Heat">Heat Detected</option>
                    <option value="PregnancyCheck">Pregnancy Check (PD)</option>
                    <option value="Calving">Calving Event</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Sire / Semen Bull</label>
                  <input
                    type="text"
                    value={formSire}
                    onChange={e => setFormSire(e.target.value)}
                    className="w-full rounded-xl border border-border bg-slate-50 px-3 py-2 text-xs text-slate-800 dark:bg-slate-800 dark:text-slate-200"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Semen Straw Code</label>
                  <input
                    type="text"
                    value={formStraw}
                    onChange={e => setFormStraw(e.target.value)}
                    className="w-full rounded-xl border border-border bg-slate-50 px-3 py-2 text-xs text-slate-800 dark:bg-slate-800 dark:text-slate-200"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">PD Status</label>
                  <select
                    value={formPdStatus}
                    onChange={e => setFormPdStatus(e.target.value as any)}
                    className="w-full rounded-xl border border-border bg-slate-50 px-3 py-2 text-xs text-slate-800 dark:bg-slate-800 dark:text-slate-200"
                  >
                    <option value="Confirmed_Pregnant">Confirmed Pregnant</option>
                    <option value="Pending">Pending Check</option>
                    <option value="Not_Pregnant">Not Pregnant</option>
                  </select>
                </div>
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Expected Calving Date</label>
                  <input
                    type="date"
                    value={formCalvingDate}
                    onChange={e => setFormCalvingDate(e.target.value)}
                    className="w-full rounded-xl border border-border bg-slate-50 px-3 py-2 text-xs text-slate-800 dark:bg-slate-800 dark:text-slate-200"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 border-t border-border pt-4">
                <button
                  type="button"
                  onClick={() => setEditingRecord(null)}
                  className="rounded-xl border border-border px-4 py-2 font-semibold text-slate-600 dark:text-slate-300"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-xl px-5 py-2 font-bold text-white shadow-md transition hover:opacity-95"
                  style={{ backgroundColor: activeColor.primary }}
                >
                  <span>{isAdminOrChief ? 'Save Changes' : 'Submit for Approval'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* RECORD INSEMINATION MODAL */}
      {isAddModalOpen && (
        <div
          onClick={e => {
            if (e.target === e.currentTarget) setIsAddModalOpen(false);
          }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm animate-in fade-in"
        >
          <div className="w-full max-w-lg rounded-3xl border border-border bg-white p-6 shadow-2xl dark:bg-slate-900 animate-in zoom-in-95 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-border pb-4">
              <h3 className="font-bold text-base text-slate-900 dark:text-white">
                {t.breeding.recordInsemination}
              </h3>
              <button
                onClick={() => setIsAddModalOpen(false)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSaveAdd} className="mt-4 space-y-3.5 text-xs">
              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Select Animal *</label>
                <select
                  value={formAnimalId}
                  onChange={e => setFormAnimalId(e.target.value)}
                  className="w-full rounded-xl border border-border bg-slate-50 px-3 py-2 text-xs text-slate-800 dark:bg-slate-800 dark:text-slate-200"
                >
                  {animals.map(a => (
                    <option key={a.id} value={a.id}>
                      {a.tagNumber} — {a.breed} ({a.stage})
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Sire / Semen Bull</label>
                  <input
                    type="text"
                    value={formSire}
                    onChange={e => setFormSire(e.target.value)}
                    placeholder="Semex Goldwyn"
                    className="w-full rounded-xl border border-border bg-slate-50 px-3 py-2 text-xs text-slate-800 dark:bg-slate-800 dark:text-slate-200"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Semen Straw Code</label>
                  <input
                    type="text"
                    value={formStraw}
                    onChange={e => setFormStraw(e.target.value)}
                    placeholder="CAN-9902"
                    className="w-full rounded-xl border border-border bg-slate-50 px-3 py-2 text-xs text-slate-800 dark:bg-slate-800 dark:text-slate-200"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">AI Inseminator</label>
                  <input
                    type="text"
                    value={formTech}
                    onChange={e => setFormTech(e.target.value)}
                    placeholder="Dr. Tariq"
                    className="w-full rounded-xl border border-border bg-slate-50 px-3 py-2 text-xs text-slate-800 dark:bg-slate-800 dark:text-slate-200"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Expected Calving Date</label>
                  <input
                    type="date"
                    value={formCalvingDate}
                    onChange={e => setFormCalvingDate(e.target.value)}
                    className="w-full rounded-xl border border-border bg-slate-50 px-3 py-2 text-xs text-slate-800 dark:bg-slate-800 dark:text-slate-200"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 border-t border-border pt-4">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="rounded-xl border border-border px-4 py-2 font-semibold text-slate-600 dark:text-slate-300"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-xl px-5 py-2 font-bold text-white shadow-md transition hover:opacity-95"
                  style={{ backgroundColor: activeColor.primary }}
                >
                  <span>Record Insemination</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
