'use client';

import React, { useState, useMemo, useEffect } from 'react';
import {
  Droplets,
  Plus,
  Search,
  CheckCircle2,
  AlertCircle,
  Eye,
  Edit2,
  Trash2,
  X,
  ChevronLeft,
  ChevronRight,
  TrendingUp,
  ShieldAlert,
} from 'lucide-react';
import { useI18n } from '@/lib/i18n/context';
import { useTheme } from '@/lib/theme/context';
import { useAuth } from '@/lib/auth/context';
import { useData } from '@/lib/data/context';
import { MilkRecord, MilkShift, DateRangeFilter } from '@/lib/types';
import { ViewToggle, ViewMode } from '../common/ViewToggle';
import { DateRangePicker } from '../common/DateRangePicker';
import { ExportButtons } from '../common/ExportButtons';
import { ExportColumn } from '@/lib/export';

export function MilkModule() {
  const { t } = useI18n();
  const { activeColor } = useTheme();
  const { currentUser, isAdminOrChief } = useAuth();
  const { milkRecords, animals, addMilkRecord, updateMilkRecord, deleteMilkRecord, requestUpdateApproval, activeFarmId } = useData();

  // Grid view by default
  const [viewMode, setViewMode] = useState<ViewMode>('grid');
  const [searchQuery, setSearchQuery] = useState('');
  const [shiftFilter, setShiftFilter] = useState<string>('all');
  const [dateFilter, setDateFilter] = useState<DateRangeFilter>({ preset: 'all' });

  // Pagination for scaling
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(15);

  // Modals
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [viewingRecord, setViewingRecord] = useState<MilkRecord | null>(null);
  const [editingRecord, setEditingRecord] = useState<MilkRecord | null>(null);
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
  const [formShift, setFormShift] = useState<MilkShift>('Morning');
  const [formYield, setFormYield] = useState<number>(14.5);
  const [formFat, setFormFat] = useState<number>(4.6);
  const [formSnf, setFormSnf] = useState<number>(8.9);
  const [formProtein, setFormProtein] = useState<number>(3.4);
  const [formScc, setFormScc] = useState<number>(120);
  const [formTemp, setFormTemp] = useState<number>(3.8);
  const [formOperator, setFormOperator] = useState('Muhammad Aslam');
  const [formNotes, setFormNotes] = useState('');

  // Farm filtering
  const farmMilkRecords = useMemo(() => {
    if (activeFarmId === 'all') return milkRecords;
    return milkRecords.filter(m => !m.farmId || m.farmId === activeFarmId);
  }, [milkRecords, activeFarmId]);

  const filteredRecords = useMemo(() => {
    return farmMilkRecords.filter(r => {
      const matchSearch =
        r.animalTag.toLowerCase().includes(searchQuery.toLowerCase()) ||
        r.operatorName.toLowerCase().includes(searchQuery.toLowerCase());
      const matchShift = shiftFilter === 'all' || r.shift === shiftFilter;
      return matchSearch && matchShift;
    });
  }, [farmMilkRecords, searchQuery, shiftFilter]);

  const totalPages = Math.ceil(filteredRecords.length / pageSize) || 1;
  const paginatedRecords = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return filteredRecords.slice(start, start + pageSize);
  }, [filteredRecords, currentPage, pageSize]);

  const totalLitresToday = farmMilkRecords.reduce((sum, r) => sum + r.yieldLiters, 0);
  const avgFatContent = (farmMilkRecords.reduce((sum, r) => sum + (r.fatPercentage || 0), 0) / (farmMilkRecords.length || 1)).toFixed(1);

  const exportColumns: ExportColumn[] = [
    { header: 'Date', dataKey: 'date' },
    { header: 'Tag #', dataKey: 'animalTag' },
    { header: 'Shift', dataKey: 'shift' },
    { header: 'Yield (Liters)', dataKey: 'yieldLiters' },
    { header: 'Fat %', dataKey: 'fatPercentage' },
    { header: 'SNF %', dataKey: 'snfPercentage' },
    { header: 'Protein %', dataKey: 'proteinPercentage' },
    { header: 'SCC (k/ml)', dataKey: 'somaticCellCount' },
    { header: 'Milking Operator', dataKey: 'operatorName' },
  ];

  const handleOpenAdd = () => {
    setFormAnimalId(animals[0]?.id || '');
    setFormShift('Morning');
    setFormYield(14.5);
    setFormFat(4.6);
    setFormSnf(8.9);
    setFormProtein(3.4);
    setFormScc(120);
    setFormTemp(3.8);
    setFormOperator('Muhammad Aslam');
    setFormNotes('');
    setIsAddModalOpen(true);
  };

  const handleOpenEdit = (rec: MilkRecord) => {
    setEditingRecord(rec);
    setFormAnimalId(rec.animalId);
    setFormShift(rec.shift);
    setFormYield(rec.yieldLiters);
    setFormFat(rec.fatPercentage || 4.6);
    setFormSnf(rec.snfPercentage || 8.9);
    setFormProtein(rec.proteinPercentage || 3.4);
    setFormScc(rec.somaticCellCount || 120);
    setFormTemp(rec.temperatureCelsius || 3.8);
    setFormOperator(rec.operatorName);
    setFormNotes(rec.notes || '');
  };

  const handleSaveAdd = (e: React.FormEvent) => {
    e.preventDefault();
    const sel = animals.find(a => a.id === formAnimalId);
    addMilkRecord({
      animalId: formAnimalId,
      animalTag: sel?.tagNumber || 'SD-Cow',
      date: new Date().toISOString().slice(0, 10),
      shift: formShift,
      yieldLiters: Number(formYield),
      fatPercentage: Number(formFat),
      snfPercentage: Number(formSnf),
      proteinPercentage: Number(formProtein),
      somaticCellCount: Number(formScc),
      temperatureCelsius: Number(formTemp),
      operatorName: formOperator,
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
      shift: formShift,
      yieldLiters: Number(formYield),
      fatPercentage: Number(formFat),
      snfPercentage: Number(formSnf),
      proteinPercentage: Number(formProtein),
      somaticCellCount: Number(formScc),
      temperatureCelsius: Number(formTemp),
      operatorName: formOperator,
      notes: formNotes,
    };

    if (isAdminOrChief) {
      updateMilkRecord(editingRecord.id, updatedData);
      setEditingRecord(null);
    } else {
      requestUpdateApproval({
        entityType: 'Milk',
        entityId: editingRecord.id,
        entityTitle: `Milk Yield Log: ${editingRecord.animalTag} (${formShift})`,
        requestedByUserId: currentUser?.id || 'emp',
        requestedByUserName: currentUser?.fullName || 'Staff Member',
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
            <p className="text-[11px] opacity-90">Milk log modifications sent to Farm Admin & Chief for sign-off.</p>
          </div>
        </div>
      )}

      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-sky-500 text-white shadow-sm shadow-sky-500/20">
              <Droplets className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white tracking-tight">
                {t.milk.title}
              </h1>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Shift yield recording, fat/SNF laboratory tests, and bulk milk VAT management
              </p>
            </div>
          </div>
        </div>

        {/* Controls */}
        <div className="flex flex-wrap items-center gap-2">
          <ViewToggle mode={viewMode} onChange={setViewMode} />
          <ExportButtons
            title="Saeed Dairies Daily Milk Log"
            filename="saeed_dairies_milk_records"
            columns={exportColumns}
            data={filteredRecords}
          />
          <button
            onClick={handleOpenAdd}
            className="flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold text-white shadow-md transition hover:opacity-95"
            style={{ backgroundColor: activeColor.primary }}
          >
            <Plus className="h-4 w-4" />
            <span>{t.milk.recordMilk}</span>
          </button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="rounded-2xl border border-border bg-white p-4 shadow-sm dark:bg-slate-900">
          <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Total Recorded Yield</span>
          <h3 className="mt-1 text-2xl font-black text-slate-900 dark:text-white">{totalLitresToday.toFixed(1)} L</h3>
        </div>
        <div className="rounded-2xl border border-border bg-white p-4 shadow-sm dark:bg-slate-900">
          <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Average Fat %</span>
          <h3 className="mt-1 text-2xl font-black text-sky-600">{avgFatContent}%</h3>
        </div>
        <div className="rounded-2xl border border-border bg-white p-4 shadow-sm dark:bg-slate-900">
          <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Average SNF</span>
          <h3 className="mt-1 text-2xl font-black text-emerald-600">8.95%</h3>
        </div>
        <div className="rounded-2xl border border-border bg-white p-4 shadow-sm dark:bg-slate-900">
          <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Bulk Milk VAT Temp</span>
          <h3 className="mt-1 text-2xl font-black text-emerald-600">3.8 °C (Cold)</h3>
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
            placeholder="Search by animal tag, operator..."
            className="w-full rounded-xl border border-border bg-slate-50 py-2 pl-9 pr-3 text-xs dark:bg-slate-800 text-slate-800 dark:text-slate-200"
          />
        </div>

        <div className="flex items-center gap-2">
          <select
            value={shiftFilter}
            onChange={e => setShiftFilter(e.target.value)}
            className="rounded-xl border border-border bg-slate-50 px-3 py-2 text-xs text-slate-700 dark:bg-slate-800 dark:text-slate-300"
          >
            <option value="all">All Shifts</option>
            <option value="Morning">Morning Shift</option>
            <option value="Evening">Evening Shift</option>
            <option value="Afternoon">Afternoon Shift</option>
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
                  <th className="px-4 py-3">Date & Shift</th>
                  <th className="px-4 py-3">Animal Tag</th>
                  <th className="px-4 py-3">Yield Output</th>
                  <th className="px-4 py-3">Fat %</th>
                  <th className="px-4 py-3">SNF %</th>
                  <th className="px-4 py-3">SCC Quality</th>
                  <th className="px-4 py-3">Milking Operator</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {paginatedRecords.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="py-8 text-center text-slate-400">
                      No milk production logs matching search criteria.
                    </td>
                  </tr>
                ) : (
                  paginatedRecords.map(r => (
                    <tr
                      key={r.id}
                      onClick={() => setViewingRecord(r)}
                      className="hover:bg-slate-50/70 dark:hover:bg-slate-800/50 cursor-pointer transition"
                    >
                      <td className="px-4 py-3">
                        <span className="font-mono text-[11px] text-slate-500 block">{r.date}</span>
                        <span className="rounded bg-sky-50 px-2 py-0.5 text-[10px] font-bold text-sky-700 dark:bg-sky-950 dark:text-sky-300">
                          {r.shift}
                        </span>
                      </td>
                      <td className="px-4 py-3 font-mono font-black text-sm text-slate-900 dark:text-white">
                        {r.animalTag}
                      </td>
                      <td className="px-4 py-3 font-mono font-bold text-emerald-600 dark:text-emerald-400 text-sm">
                        {r.yieldLiters} Liters
                      </td>
                      <td className="px-4 py-3 font-mono text-slate-700 dark:text-slate-300">
                        {r.fatPercentage || 4.6}%
                      </td>
                      <td className="px-4 py-3 font-mono text-slate-700 dark:text-slate-300">
                        {r.snfPercentage || 8.9}%
                      </td>
                      <td className="px-4 py-3">
                        <span className="rounded-full bg-emerald-100 px-2 py-0.5 font-bold text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300 text-[10px]">
                          Grade A ({r.somaticCellCount || 120}k)
                        </span>
                      </td>
                      <td className="px-4 py-3 text-slate-600 dark:text-slate-300 font-medium">
                        {r.operatorName}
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
                                if (window.confirm(`Delete milk log #${r.id}?`)) {
                                  deleteMilkRecord(r.id);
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
              className="cursor-pointer rounded-2xl border border-border bg-white p-5 shadow-sm hover:border-sky-500/40 hover:shadow-md transition dark:bg-slate-900"
            >
              <div className="flex items-center justify-between">
                <span className="font-mono font-black text-base text-slate-900 dark:text-white">
                  {r.animalTag}
                </span>
                <span className="rounded-full bg-sky-100 px-2 py-0.5 text-[10px] font-bold text-sky-800 dark:bg-sky-950 dark:text-sky-300">
                  {r.shift}
                </span>
              </div>
              <div className="mt-3 flex items-baseline justify-between border-t border-border pt-3">
                <span className="text-xs text-slate-400">Shift Yield:</span>
                <span className="font-mono font-black text-lg text-emerald-600">{r.yieldLiters} Liters</span>
              </div>
              <div className="mt-2 grid grid-cols-2 gap-2 text-xs text-slate-500">
                <span>Fat: <strong className="text-slate-800 dark:text-slate-200">{r.fatPercentage || 4.6}%</strong></span>
                <span>SNF: <strong className="text-slate-800 dark:text-slate-200">{r.snfPercentage || 8.9}%</strong></span>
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
                <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-sky-500 text-white font-bold text-sm shadow-md">
                  <Droplets className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="font-black text-lg text-slate-900 dark:text-white">
                    {viewingRecord.animalTag} — Milk Yield
                  </h3>
                  <p className="text-xs text-slate-500">{viewingRecord.date} • {viewingRecord.shift} Shift</p>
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
                <span className="text-slate-400 text-[10px] uppercase font-bold">Yield Output</span>
                <p className="font-mono font-black text-lg text-emerald-600 mt-0.5">{viewingRecord.yieldLiters} Liters</p>
              </div>
              <div className="rounded-xl bg-slate-50 p-3 dark:bg-slate-800">
                <span className="text-slate-400 text-[10px] uppercase font-bold">Butterfat %</span>
                <p className="font-mono font-bold text-sm text-slate-900 dark:text-white mt-0.5">{viewingRecord.fatPercentage || 4.6}%</p>
              </div>
              <div className="rounded-xl bg-slate-50 p-3 dark:bg-slate-800">
                <span className="text-slate-400 text-[10px] uppercase font-bold">SNF Solids</span>
                <p className="font-mono font-bold text-sm text-slate-900 dark:text-white mt-0.5">{viewingRecord.snfPercentage || 8.9}%</p>
              </div>
              <div className="rounded-xl bg-slate-50 p-3 dark:bg-slate-800">
                <span className="text-slate-400 text-[10px] uppercase font-bold">VAT Temperature</span>
                <p className="font-mono font-bold text-sm text-slate-900 dark:text-white mt-0.5">{viewingRecord.temperatureCelsius || 3.8} °C</p>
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
                <span>Edit Log</span>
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

      {/* EDIT MILK LOG MODAL */}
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
                  Edit Milk Record ({editingRecord.animalTag})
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
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Animal Tag *</label>
                  <select
                    value={formAnimalId}
                    onChange={e => setFormAnimalId(e.target.value)}
                    className="w-full rounded-xl border border-border bg-slate-50 px-3 py-2 text-xs text-slate-800 dark:bg-slate-800 dark:text-slate-200"
                  >
                    {animals.map(a => (
                      <option key={a.id} value={a.id}>
                        {a.tagNumber} {a.name ? `(${a.name})` : ''} - {a.breed}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Collection Date</label>
                  <input
                    type="date"
                    value={formDate}
                    onChange={e => setFormDate(e.target.value)}
                    className="w-full rounded-xl border border-border bg-slate-50 px-3 py-2 text-xs text-slate-800 dark:bg-slate-800 dark:text-slate-200"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Shift</label>
                  <select
                    value={formShift}
                    onChange={e => setFormShift(e.target.value as MilkShift)}
                    className="w-full rounded-xl border border-border bg-slate-50 px-3 py-2 text-xs text-slate-800 dark:bg-slate-800 dark:text-slate-200"
                  >
                    <option value="Morning">Morning Shift</option>
                    <option value="Evening">Evening Shift</option>
                    <option value="Afternoon">Afternoon Shift</option>
                  </select>
                </div>
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Yield (Liters) *</label>
                  <input
                    type="number"
                    step="0.1"
                    required
                    value={formYield}
                    onChange={e => setFormYield(parseFloat(e.target.value) || 0)}
                    className="w-full rounded-xl border border-border bg-slate-50 px-3 py-2 text-xs text-slate-800 dark:bg-slate-800 dark:text-slate-200"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Fat %</label>
                  <input
                    type="number"
                    step="0.1"
                    value={formFat}
                    onChange={e => setFormFat(parseFloat(e.target.value) || 0)}
                    className="w-full rounded-xl border border-border bg-slate-50 px-3 py-2 text-xs text-slate-800 dark:bg-slate-800 dark:text-slate-200"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">SNF %</label>
                  <input
                    type="number"
                    step="0.1"
                    value={formSnf}
                    onChange={e => setFormSnf(parseFloat(e.target.value) || 0)}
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

      {/* RECORD MILK MODAL */}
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
                {t.milk.recordMilk}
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
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Shift</label>
                  <select
                    value={formShift}
                    onChange={e => setFormShift(e.target.value as MilkShift)}
                    className="w-full rounded-xl border border-border bg-slate-50 px-3 py-2 text-xs text-slate-800 dark:bg-slate-800 dark:text-slate-200"
                  >
                    <option value="Morning">Morning Shift</option>
                    <option value="Evening">Evening Shift</option>
                    <option value="Afternoon">Afternoon Shift</option>
                  </select>
                </div>
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Yield (Liters) *</label>
                  <input
                    type="number"
                    step="0.1"
                    required
                    value={formYield}
                    onChange={e => setFormYield(parseFloat(e.target.value))}
                    className="w-full rounded-xl border border-border bg-slate-50 px-3 py-2 text-xs text-slate-800 dark:bg-slate-800 dark:text-slate-200"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Fat %</label>
                  <input
                    type="number"
                    step="0.1"
                    value={formFat}
                    onChange={e => setFormFat(parseFloat(e.target.value))}
                    className="w-full rounded-xl border border-border bg-slate-50 px-3 py-2 text-xs text-slate-800 dark:bg-slate-800 dark:text-slate-200"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">SNF %</label>
                  <input
                    type="number"
                    step="0.1"
                    value={formSnf}
                    onChange={e => setFormSnf(parseFloat(e.target.value))}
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
                  <span>Record Milk Yield</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
