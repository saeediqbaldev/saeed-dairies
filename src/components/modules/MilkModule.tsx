'use client';

import React, { useState, useMemo } from 'react';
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
} from 'lucide-react';
import { useI18n } from '@/lib/i18n/context';
import { useTheme } from '@/lib/theme/context';
import { useData } from '@/lib/data/context';
import { MilkRecord, MilkShift, DateRangeFilter } from '@/lib/types';
import { ViewToggle, ViewMode } from '../common/ViewToggle';
import { DateRangePicker } from '../common/DateRangePicker';
import { ExportButtons } from '../common/ExportButtons';
import { ExportColumn } from '@/lib/export';

export function MilkModule() {
  const { t } = useI18n();
  const { activeColor } = useTheme();
  const { milkRecords, animals, addMilkRecord, updateMilkRecord, deleteMilkRecord } = useData();

  // List view by default
  const [viewMode, setViewMode] = useState<ViewMode>('list');
  const [searchQuery, setSearchQuery] = useState('');
  const [shiftFilter, setShiftFilter] = useState<string>('all');
  const [dateFilter, setDateFilter] = useState<DateRangeFilter>({ preset: 'all' });

  // Pagination for scaling to millions of entries
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(15);

  // Modals
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [viewingRecord, setViewingRecord] = useState<MilkRecord | null>(null);
  const [editingRecord, setEditingRecord] = useState<MilkRecord | null>(null);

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

  const filteredRecords = useMemo(() => {
    return milkRecords.filter(r => {
      const matchSearch =
        r.animalTag.toLowerCase().includes(searchQuery.toLowerCase()) ||
        r.operatorName.toLowerCase().includes(searchQuery.toLowerCase());
      const matchShift = shiftFilter === 'all' || r.shift === shiftFilter;
      return matchSearch && matchShift;
    });
  }, [milkRecords, searchQuery, shiftFilter]);

  const totalPages = Math.ceil(filteredRecords.length / pageSize) || 1;
  const paginatedRecords = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return filteredRecords.slice(start, start + pageSize);
  }, [filteredRecords, currentPage, pageSize]);

  const totalLitresToday = milkRecords.reduce((sum, r) => sum + r.yieldLiters, 0);
  const avgFatContent = (milkRecords.reduce((sum, r) => sum + (r.fatPercentage || 0), 0) / (milkRecords.length || 1)).toFixed(1);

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
    setFormFat(rec.fatPercentage || 4.5);
    setFormSnf(rec.snfPercentage || 8.8);
    setFormProtein(rec.proteinPercentage || 3.3);
    setFormScc(rec.somaticCellCount || 120);
    setFormTemp(rec.temperatureCelsius || 3.8);
    setFormOperator(rec.operatorName);
    setFormNotes(rec.notes || '');
  };

  const handleSaveAdd = (e: React.FormEvent) => {
    e.preventDefault();
    const selAnimal = animals.find(a => a.id === formAnimalId);
    if (!selAnimal) return;

    addMilkRecord({
      animalId: selAnimal.id,
      animalTag: selAnimal.tagNumber,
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

    updateMilkRecord(editingRecord.id, {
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

    setEditingRecord(null);
    if (viewingRecord?.id === editingRecord.id) {
      setViewingRecord({
        ...viewingRecord,
        shift: formShift,
        yieldLiters: Number(formYield),
        fatPercentage: Number(formFat),
        snfPercentage: Number(formSnf),
        proteinPercentage: Number(formProtein),
        somaticCellCount: Number(formScc),
        operatorName: formOperator,
        notes: formNotes,
      });
    }
  };

  const handleDelete = (id: string) => {
    if (window.confirm('Delete this milk recording entry?')) {
      deleteMilkRecord(id);
      if (viewingRecord?.id === id) setViewingRecord(null);
      if (editingRecord?.id === id) setEditingRecord(null);
    }
  };

  return (
    <div className="space-y-5 pb-12">
      {/* Header & Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5">
            <div
              className="flex h-9 w-9 items-center justify-center rounded-xl text-white shadow-sm"
              style={{ backgroundColor: activeColor.primary }}
            >
              <Droplets className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white tracking-tight">
                {t.modules.milk}
              </h1>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {milkRecords.length} production logs recorded • Click row for lab test details
              </p>
            </div>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex flex-wrap items-center gap-2">
          <ViewToggle mode={viewMode} onChange={setViewMode} />
          <DateRangePicker value={dateFilter} onChange={setDateFilter} />
          <ExportButtons
            title="Saeed Dairies - Daily Milk Yield & Quality Audit"
            subtitle="Morning, Evening & Afternoon shifts with fat % and somatic cell count"
            filename="saeed_dairies_milk_logs"
            columns={exportColumns}
            data={filteredRecords}
          />
          <button
            onClick={handleOpenAdd}
            className="flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold text-white shadow-md transition hover:opacity-95"
            style={{ backgroundColor: activeColor.primary }}
          >
            <Plus className="h-4 w-4" />
            <span>{t.milk.recordYield}</span>
          </button>
        </div>
      </div>

      {/* Minimal Stat Bar */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="rounded-2xl border border-border bg-white p-3.5 shadow-sm dark:bg-slate-900">
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Total Shift Yield</span>
          <p className="mt-0.5 text-xl font-black text-slate-900 dark:text-white">{totalLitresToday.toFixed(1)} L</p>
        </div>
        <div className="rounded-2xl border border-border bg-white p-3.5 shadow-sm dark:bg-slate-900">
          <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-600">Average Butterfat</span>
          <p className="mt-0.5 text-xl font-black text-emerald-600">{avgFatContent}%</p>
        </div>
        <div className="rounded-2xl border border-border bg-white p-3.5 shadow-sm dark:bg-slate-900">
          <span className="text-[10px] font-bold uppercase tracking-wider text-sky-600">Chilling Tank</span>
          <p className="mt-0.5 text-xl font-black text-sky-600">3.8°C <span className="text-xs font-normal text-slate-400">(Safe)</span></p>
        </div>
        <div className="rounded-2xl border border-border bg-white p-3.5 shadow-sm dark:bg-slate-900">
          <span className="text-[10px] font-bold uppercase tracking-wider text-purple-600">Avg Somatic Cells</span>
          <p className="mt-0.5 text-xl font-black text-purple-600">120k <span className="text-xs font-normal text-slate-400">(Grade A)</span></p>
        </div>
      </div>

      {/* Search & Filter */}
      <div className="grid grid-cols-1 gap-2.5 rounded-2xl border border-border bg-white p-2.5 shadow-sm dark:bg-slate-900 sm:grid-cols-3">
        <div className="relative sm:col-span-2">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={e => {
              setSearchQuery(e.target.value);
              setCurrentPage(1);
            }}
            placeholder="Search by animal tag # or milking operator..."
            className="w-full rounded-xl border border-border bg-slate-50 py-2 pl-9 pr-3 text-xs text-slate-800 dark:bg-slate-800 dark:text-slate-200"
          />
        </div>

        <div>
          <select
            value={shiftFilter}
            onChange={e => {
              setShiftFilter(e.target.value);
              setCurrentPage(1);
            }}
            className="w-full rounded-xl border border-border bg-slate-50 px-3 py-2 text-xs font-medium text-slate-800 dark:bg-slate-800 dark:text-slate-200"
          >
            <option value="all">All Shifts</option>
            <option value="Morning">Morning Shift</option>
            <option value="Evening">Evening Shift</option>
            <option value="Afternoon">Afternoon Shift</option>
          </select>
        </div>
      </div>

      {/* Main Content: LIST VIEW (Default) vs GRID */}
      {viewMode === 'list' ? (
        <div className="overflow-hidden rounded-2xl border border-border bg-white shadow-sm dark:bg-slate-900">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-600 dark:text-slate-300">
              <thead className="border-b border-border bg-slate-50 text-[11px] font-bold text-slate-700 uppercase tracking-wider dark:bg-slate-800 dark:text-slate-300">
                <tr>
                  <th className="px-4 py-3">Date</th>
                  <th className="px-4 py-3">Animal Tag</th>
                  <th className="px-4 py-3">Shift</th>
                  <th className="px-4 py-3">Yield (L)</th>
                  <th className="px-4 py-3">Butterfat %</th>
                  <th className="px-4 py-3">SNF %</th>
                  <th className="px-4 py-3">Operator</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {paginatedRecords.map(rec => (
                  <tr
                    key={rec.id}
                    onClick={() => setViewingRecord(rec)}
                    className="cursor-pointer hover:bg-slate-50/80 dark:hover:bg-slate-800/50 transition"
                  >
                    <td className="px-4 py-3 font-mono text-slate-500">{rec.date}</td>
                    <td className="px-4 py-3 font-mono font-bold text-slate-900 dark:text-white">
                      {rec.animalTag}
                    </td>
                    <td className="px-4 py-3">
                      <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-semibold dark:bg-slate-800">
                        {rec.shift}
                      </span>
                    </td>
                    <td className="px-4 py-3 font-bold text-emerald-600 dark:text-emerald-400">
                      {rec.yieldLiters} Liters
                    </td>
                    <td className="px-4 py-3 font-semibold">{rec.fatPercentage}%</td>
                    <td className="px-4 py-3 text-slate-400">{rec.snfPercentage}%</td>
                    <td className="px-4 py-3 text-slate-500">{rec.operatorName}</td>
                    <td className="px-4 py-3 text-right" onClick={e => e.stopPropagation()}>
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          onClick={() => setViewingRecord(rec)}
                          title="View Details"
                          className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800"
                        >
                          <Eye className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => handleOpenEdit(rec)}
                          title="Edit Yield"
                          className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-emerald-600 dark:hover:bg-slate-800"
                        >
                          <Edit2 className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(rec.id)}
                          title="Delete"
                          className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-slate-800"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          <div className="flex items-center justify-between border-t border-border px-4 py-3 text-xs text-slate-500">
            <div>Showing {paginatedRecords.length} of {filteredRecords.length} records</div>
            <div className="flex items-center gap-2">
              <button
                disabled={currentPage === 1}
                onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                className="rounded-lg border border-border p-1.5 disabled:opacity-30 hover:bg-slate-50 dark:hover:bg-slate-800"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <span className="font-semibold">Page {currentPage} of {totalPages}</span>
              <button
                disabled={currentPage >= totalPages}
                onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                className="rounded-lg border border-border p-1.5 disabled:opacity-30 hover:bg-slate-50 dark:hover:bg-slate-800"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      ) : (
        /* Grid View */
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {paginatedRecords.map(rec => (
            <div
              key={rec.id}
              onClick={() => setViewingRecord(rec)}
              className="cursor-pointer rounded-2xl border border-border bg-white p-5 shadow-sm transition hover:shadow-md dark:bg-slate-900 card-hover-glow flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between">
                  <span className="font-mono text-sm font-bold text-slate-900 dark:text-white">
                    {rec.animalTag}
                  </span>
                  <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[10px] font-bold dark:bg-slate-800">
                    {rec.shift}
                  </span>
                </div>
                <h3 className="mt-2 text-2xl font-black text-emerald-600 dark:text-emerald-400">
                  {rec.yieldLiters} <span className="text-xs font-semibold text-slate-400">Liters</span>
                </h3>
                <div className="mt-3 grid grid-cols-3 gap-1 rounded-xl bg-slate-50 p-2 text-center text-xs dark:bg-slate-800/60">
                  <div>
                    <span className="block text-[10px] text-slate-400">Fat</span>
                    <span className="font-bold">{rec.fatPercentage}%</span>
                  </div>
                  <div>
                    <span className="block text-[10px] text-slate-400">SNF</span>
                    <span className="font-bold">{rec.snfPercentage}%</span>
                  </div>
                  <div>
                    <span className="block text-[10px] text-slate-400">SCC</span>
                    <span className="font-bold text-sky-600">{rec.somaticCellCount}k</span>
                  </div>
                </div>
              </div>

              <div className="mt-4 flex items-center justify-between border-t border-border pt-3 text-[11px] text-slate-400" onClick={e => e.stopPropagation()}>
                <span>{rec.operatorName}</span>
                <div className="flex items-center gap-2">
                  <button onClick={() => handleOpenEdit(rec)} className="text-emerald-600 hover:underline font-semibold">
                    Edit
                  </button>
                  <button onClick={() => handleDelete(rec.id)} className="text-rose-500 hover:text-rose-700">
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* FULL DETAILS VIEW MODAL */}
      {viewingRecord && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm animate-in fade-in">
          <div className="w-full max-w-xl rounded-3xl border border-border bg-white p-6 shadow-2xl dark:bg-slate-900 animate-in zoom-in-95 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-border pb-4">
              <div>
                <h3 className="font-black text-lg text-slate-900 dark:text-white">
                  Milk Record: {viewingRecord.animalTag} ({viewingRecord.shift} Shift)
                </h3>
                <p className="text-xs text-slate-500">{viewingRecord.date} • Operator: {viewingRecord.operatorName}</p>
              </div>
              <button
                onClick={() => setViewingRecord(null)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-5 grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs">
              <div className="rounded-xl bg-slate-50 p-3 dark:bg-slate-800">
                <span className="text-slate-400 text-[10px] uppercase font-bold">Shift Yield</span>
                <p className="font-bold text-lg text-emerald-600 mt-0.5">{viewingRecord.yieldLiters} Liters</p>
              </div>
              <div className="rounded-xl bg-slate-50 p-3 dark:bg-slate-800">
                <span className="text-slate-400 text-[10px] uppercase font-bold">Butterfat %</span>
                <p className="font-bold text-lg text-slate-900 dark:text-white mt-0.5">{viewingRecord.fatPercentage}%</p>
              </div>
              <div className="rounded-xl bg-slate-50 p-3 dark:bg-slate-800">
                <span className="text-slate-400 text-[10px] uppercase font-bold">Solid Not Fat (SNF)</span>
                <p className="font-bold text-lg text-slate-900 dark:text-white mt-0.5">{viewingRecord.snfPercentage}%</p>
              </div>
              <div className="rounded-xl bg-slate-50 p-3 dark:bg-slate-800">
                <span className="text-slate-400 text-[10px] uppercase font-bold">Protein %</span>
                <p className="font-bold text-sm text-slate-900 dark:text-white mt-0.5">{viewingRecord.proteinPercentage}%</p>
              </div>
              <div className="rounded-xl bg-slate-50 p-3 dark:bg-slate-800">
                <span className="text-slate-400 text-[10px] uppercase font-bold">Somatic Cells</span>
                <p className="font-bold text-sm text-sky-600 mt-0.5">{viewingRecord.somaticCellCount}k / ml</p>
              </div>
              <div className="rounded-xl bg-slate-50 p-3 dark:bg-slate-800">
                <span className="text-slate-400 text-[10px] uppercase font-bold">Chilled Temp</span>
                <p className="font-bold text-sm text-slate-900 dark:text-white mt-0.5">{viewingRecord.temperatureCelsius || 3.8}°C</p>
              </div>
            </div>

            {viewingRecord.notes && (
              <div className="mt-4 rounded-xl border border-border p-3 text-xs text-slate-600 dark:text-slate-300">
                <span className="font-bold">Notes:</span> {viewingRecord.notes}
              </div>
            )}

            <div className="mt-6 flex justify-end gap-2 border-t border-border pt-4">
              <button
                onClick={() => handleOpenEdit(viewingRecord)}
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

      {/* EDIT MODAL */}
      {editingRecord && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm animate-in fade-in">
          <div className="w-full max-w-lg rounded-3xl border border-border bg-white p-6 shadow-2xl dark:bg-slate-900 animate-in zoom-in-95 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-border pb-4">
              <h3 className="font-bold text-base text-slate-900 dark:text-white">
                Edit Milk Yield ({editingRecord.animalTag})
              </h3>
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

              <div className="grid grid-cols-3 gap-3">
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
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">SCC (k/ml)</label>
                  <input
                    type="number"
                    value={formScc}
                    onChange={e => setFormScc(parseInt(e.target.value))}
                    className="w-full rounded-xl border border-border bg-slate-50 px-3 py-2 text-xs text-slate-800 dark:bg-slate-800 dark:text-slate-200"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Milking Operator</label>
                <input
                  type="text"
                  value={formOperator}
                  onChange={e => setFormOperator(e.target.value)}
                  className="w-full rounded-xl border border-border bg-slate-50 px-3 py-2 text-xs text-slate-800 dark:bg-slate-800 dark:text-slate-200"
                />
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
                  className="rounded-xl px-5 py-2 font-bold text-white shadow-md"
                  style={{ backgroundColor: activeColor.primary }}
                >
                  Save Updates
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* RECORD YIELD MODAL */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm animate-in fade-in">
          <div className="w-full max-w-lg rounded-3xl border border-border bg-white p-6 shadow-2xl dark:bg-slate-900 animate-in zoom-in-95 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-border pb-4">
              <h3 className="font-bold text-base text-slate-900 dark:text-white">
                {t.milk.recordYield}
              </h3>
              <button
                onClick={() => setIsAddModalOpen(false)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSaveAdd} className="mt-4 space-y-3.5 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Select Cow *</label>
                  <select
                    value={formAnimalId}
                    onChange={e => setFormAnimalId(e.target.value)}
                    className="w-full rounded-xl border border-border bg-slate-50 px-3 py-2 text-xs text-slate-800 dark:bg-slate-800 dark:text-slate-200"
                  >
                    {animals.map(a => (
                      <option key={a.id} value={a.id}>
                        {a.tagNumber} - {a.name || a.breed} ({a.stage})
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Milking Shift</label>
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
              </div>

              <div className="grid grid-cols-3 gap-3">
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
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Butterfat %</label>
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

              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Operator Name</label>
                <input
                  type="text"
                  value={formOperator}
                  onChange={e => setFormOperator(e.target.value)}
                  className="w-full rounded-xl border border-border bg-slate-50 px-3 py-2 text-xs text-slate-800 dark:bg-slate-800 dark:text-slate-200"
                />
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
                  className="rounded-xl px-5 py-2 font-bold text-white shadow-md"
                  style={{ backgroundColor: activeColor.primary }}
                >
                  Save Shift Yield
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
