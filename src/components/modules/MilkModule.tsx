'use client';

import React, { useState } from 'react';
import {
  Droplets,
  Plus,
  Search,
  Calendar,
  Thermometer,
  ShieldCheck,
  TrendingUp,
  X,
  Sparkles,
  Trash2,
} from 'lucide-react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
} from 'recharts';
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
  const { milkRecords, animals, addMilkRecord, deleteMilkRecord } = useData();

  const [viewMode, setViewMode] = useState<ViewMode>('grid');
  const [searchQuery, setSearchQuery] = useState('');
  const [shiftFilter, setShiftFilter] = useState<string>('all');
  const [dateFilter, setDateFilter] = useState<DateRangeFilter>({ preset: 'all' });
  const [isRecordModalOpen, setIsRecordModalOpen] = useState(false);

  // Form State
  const [formAnimalId, setFormAnimalId] = useState(animals[0]?.id || '');
  const [formShift, setFormShift] = useState<MilkShift>('Morning');
  const [formYield, setFormYield] = useState<number>(14.5);
  const [formFat, setFormFat] = useState<number>(4.5);
  const [formSnf, setFormSnf] = useState<number>(8.9);
  const [formProtein, setFormProtein] = useState<number>(3.5);
  const [formScc, setFormScc] = useState<number>(120);
  const [formSupervisor, setFormSupervisor] = useState('Muhammad Aslam');
  const [formNotes, setFormNotes] = useState('');

  const filteredRecords = milkRecords.filter(r => {
    const matchSearch =
      r.animalTag.toLowerCase().includes(searchQuery.toLowerCase()) ||
      r.supervisor?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      r.notes?.toLowerCase().includes(searchQuery.toLowerCase());

    const matchShift = shiftFilter === 'all' || r.shift === shiftFilter;
    return matchSearch && matchShift;
  });

  const totalYield = filteredRecords.reduce((sum, r) => sum + r.yieldLiters, 0);
  const avgFat = (
    filteredRecords.reduce((sum, r) => sum + (r.fatPercent || 0), 0) /
    (filteredRecords.length || 1)
  ).toFixed(2);
  const avgSnf = (
    filteredRecords.reduce((sum, r) => sum + (r.snfPercent || 0), 0) /
    (filteredRecords.length || 1)
  ).toFixed(2);

  // Lactation chart data per animal
  const lactationCurveData = [
    { day: 'Day 10', yield: 22, fat: 4.8 },
    { day: 'Day 30', yield: 34, fat: 4.4 },
    { day: 'Day 60', yield: 38, fat: 4.2 },
    { day: 'Day 90', yield: 36, fat: 4.3 },
    { day: 'Day 120', yield: 32, fat: 4.5 },
    { day: 'Day 180', yield: 28, fat: 4.7 },
    { day: 'Day 240', yield: 22, fat: 4.9 },
    { day: 'Day 300', yield: 16, fat: 5.2 },
  ];

  const exportColumns: ExportColumn[] = [
    { header: 'Date', dataKey: 'date' },
    { header: 'Animal Tag', dataKey: 'animalTag' },
    { header: 'Shift', dataKey: 'shift' },
    { header: 'Yield (Liters)', dataKey: 'yieldLiters' },
    { header: 'Fat %', dataKey: 'fatPercent' },
    { header: 'SNF %', dataKey: 'snfPercent' },
    { header: 'Protein %', dataKey: 'proteinPercent' },
    { header: 'SCC (k/ml)', dataKey: 'scc' },
    { header: 'Chilling Temp (°C)', dataKey: 'temperature' },
    { header: 'Supervisor', dataKey: 'supervisor' },
  ];

  const handleSaveMilk = (e: React.FormEvent) => {
    e.preventDefault();
    const selectedAnimal = animals.find(a => a.id === formAnimalId);
    if (!selectedAnimal) return;

    addMilkRecord({
      animalId: selectedAnimal.id,
      animalTag: selectedAnimal.tagNumber,
      date: new Date().toISOString().slice(0, 10),
      shift: formShift,
      yieldLiters: Number(formYield),
      fatPercent: Number(formFat),
      snfPercent: Number(formSnf),
      proteinPercent: Number(formProtein),
      scc: Number(formScc),
      temperature: 4.0,
      supervisor: formSupervisor,
      notes: formNotes,
    });

    setIsRecordModalOpen(false);
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <div
              className="flex h-9 w-9 items-center justify-center rounded-xl text-white shadow-sm"
              style={{ backgroundColor: '#0284C7' }}
            >
              <Droplets className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white">
                {t.modules.milk}
              </h1>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {t.modules.milkDesc}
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
            subtitle="Bulk milk production, fat percentage, SNF, and laboratory test metrics"
            filename="saeed_dairies_milk_records"
            columns={exportColumns}
            data={filteredRecords}
          />
          <button
            onClick={() => setIsRecordModalOpen(true)}
            className="flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold text-white shadow-md transition hover:opacity-95"
            style={{ backgroundColor: activeColor.primary }}
          >
            <Plus className="h-4 w-4" />
            <span>{t.milk.recordMilk}</span>
          </button>
        </div>
      </div>

      {/* 3 Metric Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-border bg-white p-4 shadow-sm dark:bg-slate-900">
          <span className="text-[11px] font-bold text-slate-400 uppercase">Filtered Yield</span>
          <h3 className="mt-1 text-2xl font-black text-slate-900 dark:text-white">
            {totalYield.toFixed(1)} <span className="text-sm font-semibold text-slate-400">Liters</span>
          </h3>
          <p className="mt-1 text-xs text-emerald-600 font-medium">
            Across {filteredRecords.length} recorded shift entries
          </p>
        </div>

        <div className="rounded-2xl border border-border bg-white p-4 shadow-sm dark:bg-slate-900">
          <span className="text-[11px] font-bold text-slate-400 uppercase">Average Butterfat</span>
          <h3 className="mt-1 text-2xl font-black text-sky-600 dark:text-sky-400">
            {avgFat}% <span className="text-sm font-semibold text-slate-400">Fat</span>
          </h3>
          <p className="mt-1 text-xs text-slate-500 font-medium">
            SNF Average: <span className="font-bold text-slate-700 dark:text-slate-300">{avgSnf}%</span>
          </p>
        </div>

        <div className="rounded-2xl border border-border bg-white p-4 shadow-sm dark:bg-slate-900">
          <span className="text-[11px] font-bold text-slate-400 uppercase">Chilling Bulk Tank</span>
          <h3 className="mt-1 text-2xl font-black text-emerald-600 dark:text-emerald-400">
            3.8°C <span className="text-sm font-semibold text-slate-400">Target 4°C</span>
          </h3>
          <p className="mt-1 text-xs text-slate-500 font-medium">
            Capacity: 2,500 L Tank • 82% Full
          </p>
        </div>
      </div>

      {/* Lactation Curve Analysis Chart */}
      <div className="rounded-3xl border border-border bg-white p-6 shadow-sm dark:bg-slate-900">
        <div className="flex items-center justify-between pb-4 border-b border-border">
          <div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              Standard Lactation Curve & Fat % Progression
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Days in Milk (DIM) yield curve optimization model
            </p>
          </div>
        </div>

        <div className="mt-5 h-60 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={lactationCurveData}>
              <CartesianGrid strokeDasharray="3 3" opacity={0.15} />
              <XAxis dataKey="day" tick={{ fontSize: 11 }} />
              <YAxis yAxisId="left" tick={{ fontSize: 11 }} />
              <YAxis yAxisId="right" orientation="right" tick={{ fontSize: 11 }} />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#0f172a',
                  borderRadius: '12px',
                  color: '#fff',
                  fontSize: '12px',
                }}
              />
              <Line
                yAxisId="left"
                type="monotone"
                dataKey="yield"
                stroke={activeColor.primary}
                strokeWidth={3}
                name="Yield (Liters)"
              />
              <Line
                yAxisId="right"
                type="monotone"
                dataKey="fat"
                stroke="#38BDF8"
                strokeWidth={2}
                strokeDasharray="4 4"
                name="Fat %"
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Search & Shift Filters */}
      <div className="grid grid-cols-1 gap-3 rounded-2xl border border-border bg-white p-3 shadow-sm dark:bg-slate-900 sm:grid-cols-3">
        <div className="relative sm:col-span-2">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            placeholder="Search by animal tag, shift supervisor, or quality notes..."
            className="w-full rounded-xl border border-border bg-slate-50 py-2 pl-9 pr-3 text-xs dark:bg-slate-800 text-slate-800 dark:text-slate-200"
          />
        </div>

        <div>
          <select
            value={shiftFilter}
            onChange={e => setShiftFilter(e.target.value)}
            className="w-full rounded-xl border border-border bg-slate-50 px-3 py-2 text-xs font-medium dark:bg-slate-800 text-slate-800 dark:text-slate-200"
          >
            <option value="all">All Shifts</option>
            <option value="Morning">Morning Shift</option>
            <option value="Evening">Evening Shift</option>
            <option value="Afternoon">Afternoon Shift</option>
          </select>
        </div>
      </div>

      {/* Main View: Grid vs List */}
      {viewMode === 'grid' ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
          {filteredRecords.map(record => (
            <div
              key={record.id}
              className="rounded-3xl border border-border bg-white p-5 shadow-sm transition hover:shadow-md dark:bg-slate-900 card-hover-glow"
            >
              <div className="flex items-center justify-between">
                <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-bold text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300">
                  {record.animalTag}
                </span>
                <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                  {record.shift}
                </span>
              </div>

              <div className="mt-4">
                <span className="text-[10px] text-slate-400 block">Milked Volume</span>
                <h3 className="text-2xl font-black text-slate-900 dark:text-white">
                  {record.yieldLiters} <span className="text-sm font-semibold text-slate-400">L</span>
                </h3>
              </div>

              <div className="mt-3 grid grid-cols-3 gap-1.5 rounded-xl bg-slate-50 p-2.5 text-center text-xs dark:bg-slate-800/60">
                <div>
                  <span className="block text-[10px] text-slate-400">Fat</span>
                  <span className="font-bold text-sky-600">{record.fatPercent}%</span>
                </div>
                <div>
                  <span className="block text-[10px] text-slate-400">SNF</span>
                  <span className="font-bold text-emerald-600">{record.snfPercent}%</span>
                </div>
                <div>
                  <span className="block text-[10px] text-slate-400">SCC</span>
                  <span className="font-bold text-slate-700 dark:text-slate-300">{record.scc}k</span>
                </div>
              </div>

              {record.notes && (
                <p className="mt-3 text-[11px] text-slate-500 dark:text-slate-400 line-clamp-2">
                  {record.notes}
                </p>
              )}

              <div className="mt-4 flex items-center justify-between border-t border-border pt-3 text-[10px] text-slate-400">
                <span>{record.date}</span>
                <button
                  onClick={() => deleteMilkRecord(record.id)}
                  className="text-rose-500 hover:text-rose-700"
                  title="Delete"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        /* List / Table View */
        <div className="overflow-hidden rounded-3xl border border-border bg-white shadow-sm dark:bg-slate-900">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-600 dark:text-slate-300">
              <thead className="border-b border-border bg-slate-50 text-[11px] font-bold text-slate-700 uppercase tracking-wider dark:bg-slate-800 dark:text-slate-300">
                <tr>
                  <th className="px-4 py-3.5">Date & Time</th>
                  <th className="px-4 py-3.5">Animal Tag</th>
                  <th className="px-4 py-3.5">Shift</th>
                  <th className="px-4 py-3.5">Yield (Liters)</th>
                  <th className="px-4 py-3.5">Fat %</th>
                  <th className="px-4 py-3.5">SNF %</th>
                  <th className="px-4 py-3.5">SCC (k/ml)</th>
                  <th className="px-4 py-3.5">Supervisor</th>
                  <th className="px-4 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {filteredRecords.map(record => (
                  <tr key={record.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/50 transition">
                    <td className="px-4 py-3 font-mono">{record.date}</td>
                    <td className="px-4 py-3 font-bold text-slate-900 dark:text-white">
                      {record.animalTag}
                    </td>
                    <td className="px-4 py-3">
                      <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                        {record.shift}
                      </span>
                    </td>
                    <td className="px-4 py-3 font-bold text-slate-900 dark:text-white">
                      {record.yieldLiters} L
                    </td>
                    <td className="px-4 py-3 font-semibold text-sky-600">{record.fatPercent}%</td>
                    <td className="px-4 py-3 font-semibold text-emerald-600">{record.snfPercent}%</td>
                    <td className="px-4 py-3">{record.scc}k</td>
                    <td className="px-4 py-3">{record.supervisor || 'Aslam'}</td>
                    <td className="px-4 py-3 text-right">
                      <button
                        onClick={() => deleteMilkRecord(record.id)}
                        className="rounded-lg p-1 text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/30"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Record Milk Modal */}
      {isRecordModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm animate-in fade-in">
          <div className="w-full max-w-lg rounded-3xl border border-border bg-white p-6 shadow-2xl dark:bg-slate-900 animate-in zoom-in-95 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-border pb-4">
              <h3 className="font-bold text-lg text-slate-900 dark:text-white">
                {t.milk.recordMilk}
              </h3>
              <button
                onClick={() => setIsRecordModalOpen(false)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSaveMilk} className="mt-5 space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Select Lactating Animal *
                </label>
                <select
                  value={formAnimalId}
                  onChange={e => setFormAnimalId(e.target.value)}
                  className="w-full rounded-xl border border-border bg-slate-50 px-3 py-2 text-xs dark:bg-slate-800 text-slate-800 dark:text-slate-200"
                >
                  {animals
                    .filter(a => a.stage === 'Lactating' || a.dailyAvgMilk > 0)
                    .map(a => (
                      <option key={a.id} value={a.id}>
                        {a.tagNumber} - {a.name || a.breed} (Avg: {a.dailyAvgMilk}L)
                      </option>
                    ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Shift *
                  </label>
                  <select
                    value={formShift}
                    onChange={e => setFormShift(e.target.value as any)}
                    className="w-full rounded-xl border border-border bg-slate-50 px-3 py-2 text-xs dark:bg-slate-800 text-slate-800 dark:text-slate-200"
                  >
                    <option value="Morning">Morning Shift (06:00 AM)</option>
                    <option value="Evening">Evening Shift (06:00 PM)</option>
                    <option value="Afternoon">Afternoon Shift (12:00 PM)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    {t.milk.yieldLiters} *
                  </label>
                  <input
                    type="number"
                    step="0.1"
                    required
                    value={formYield}
                    onChange={e => setFormYield(parseFloat(e.target.value))}
                    className="w-full rounded-xl border border-border bg-slate-50 px-3 py-2 text-xs dark:bg-slate-800 text-slate-800 dark:text-slate-200"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    {t.milk.fatPercent}
                  </label>
                  <input
                    type="number"
                    step="0.1"
                    value={formFat}
                    onChange={e => setFormFat(parseFloat(e.target.value))}
                    className="w-full rounded-xl border border-border bg-slate-50 px-3 py-2 text-xs dark:bg-slate-800 text-slate-800 dark:text-slate-200"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    {t.milk.snfPercent}
                  </label>
                  <input
                    type="number"
                    step="0.1"
                    value={formSnf}
                    onChange={e => setFormSnf(parseFloat(e.target.value))}
                    className="w-full rounded-xl border border-border bg-slate-50 px-3 py-2 text-xs dark:bg-slate-800 text-slate-800 dark:text-slate-200"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    SCC ('000/ml)
                  </label>
                  <input
                    type="number"
                    value={formScc}
                    onChange={e => setFormScc(parseInt(e.target.value))}
                    className="w-full rounded-xl border border-border bg-slate-50 px-3 py-2 text-xs dark:bg-slate-800 text-slate-800 dark:text-slate-200"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Quality Notes / Observations
                </label>
                <input
                  type="text"
                  value={formNotes}
                  onChange={e => setFormNotes(e.target.value)}
                  placeholder="e.g. Milk filter clean, chilled immediately"
                  className="w-full rounded-xl border border-border bg-slate-50 px-3 py-2 text-xs dark:bg-slate-800 text-slate-800 dark:text-slate-200"
                />
              </div>

              <div className="flex justify-end gap-2 border-t border-border pt-4">
                <button
                  type="button"
                  onClick={() => setIsRecordModalOpen(false)}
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
