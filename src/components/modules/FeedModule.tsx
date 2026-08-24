'use client';

import React, { useState } from 'react';
import {
  UtensilsCrossed,
  Plus,
  Search,
  Scale,
  DollarSign,
  TrendingUp,
  Trash2,
  X,
  PieChart as PieIcon,
  CheckCircle2,
} from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import { useI18n } from '@/lib/i18n/context';
import { useTheme } from '@/lib/theme/context';
import { useData } from '@/lib/data/context';
import { FeedRation, DateRangeFilter } from '@/lib/types';
import { ViewToggle, ViewMode } from '../common/ViewToggle';
import { DateRangePicker } from '../common/DateRangePicker';
import { ExportButtons } from '../common/ExportButtons';
import { ExportColumn } from '@/lib/export';

export function FeedModule() {
  const { t } = useI18n();
  const { activeColor } = useTheme();
  const { feedRations, addFeedRation, deleteFeedRation } = useData();

  const [viewMode, setViewMode] = useState<ViewMode>('grid');
  const [searchQuery, setSearchQuery] = useState('');
  const [dateFilter, setDateFilter] = useState<DateRangeFilter>({ preset: 'all' });
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);

  // Form State
  const [formName, setFormName] = useState('');
  const [formTargetGroup, setFormTargetGroup] = useState('Lactating High Yield');
  const [formDryMatter, setFormDryMatter] = useState<number>(46.0);
  const [formConcentrate, setFormConcentrate] = useState<number>(7.0);
  const [formSilage, setFormSilage] = useState<number>(20.0);
  const [formGreenFodder, setFormGreenFodder] = useState<number>(18.0);
  const [formMineral, setFormMineral] = useState<number>(120.0);
  const [formCost, setFormCost] = useState<number>(550.0);
  const [formNotes, setFormNotes] = useState('');

  const filteredRations = feedRations.filter(r => {
    const matchSearch =
      r.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      r.targetGroup.toLowerCase().includes(searchQuery.toLowerCase()) ||
      r.notes?.toLowerCase().includes(searchQuery.toLowerCase());
    return matchSearch;
  });

  const exportColumns: ExportColumn[] = [
    { header: 'Ration Name', dataKey: 'name' },
    { header: 'Target Animal Group', dataKey: 'targetGroup' },
    { header: 'Dry Matter %', dataKey: 'dryMatterPercent' },
    { header: 'Concentrates (kg)', dataKey: 'concentrateKg' },
    { header: 'Corn Silage (kg)', dataKey: 'silageKg' },
    { header: 'Green Fodder (kg)', dataKey: 'greenFodderKg' },
    { header: 'Mineral Mix (g)', dataKey: 'mineralMixGram' },
    { header: 'Daily Cost / Head (PKR)', dataKey: 'dailyCostPerHead' },
  ];

  const handleSaveRation = (e: React.FormEvent) => {
    e.preventDefault();
    addFeedRation({
      name: formName,
      targetGroup: formTargetGroup,
      dryMatterPercent: Number(formDryMatter),
      concentrateKg: Number(formConcentrate),
      silageKg: Number(formSilage),
      greenFodderKg: Number(formGreenFodder),
      mineralMixGram: Number(formMineral),
      waterLiters: 60.0,
      dailyCostPerHead: Number(formCost),
      notes: formNotes,
      isActive: true,
    });

    setIsAddModalOpen(false);
    setFormName('');
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <div
              className="flex h-9 w-9 items-center justify-center rounded-xl text-white shadow-sm"
              style={{ backgroundColor: '#D97706' }}
            >
              <UtensilsCrossed className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white">
                {t.modules.feed}
              </h1>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {t.modules.feedDesc}
              </p>
            </div>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex flex-wrap items-center gap-2">
          <ViewToggle mode={viewMode} onChange={setViewMode} />
          <DateRangePicker value={dateFilter} onChange={setDateFilter} />
          <ExportButtons
            title="Saeed Dairies - Total Mixed Ration (TMR) Nutrition Specifications"
            subtitle="Feed formulations, dry matter ratios, and cost per head allocations"
            filename="saeed_dairies_feed_rations"
            columns={exportColumns}
            data={filteredRations}
          />
          <button
            onClick={() => setIsAddModalOpen(true)}
            className="flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold text-white shadow-md transition hover:opacity-95"
            style={{ backgroundColor: activeColor.primary }}
          >
            <Plus className="h-4 w-4" />
            <span>{t.feed.createRation}</span>
          </button>
        </div>
      </div>

      {/* Summary KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-border bg-white p-4 shadow-sm dark:bg-slate-900">
          <span className="text-[11px] font-bold text-slate-400 uppercase">Active TMR Formulations</span>
          <h3 className="mt-1 text-2xl font-black text-amber-600 dark:text-amber-400">
            {feedRations.length} <span className="text-sm font-semibold text-slate-400">Rations</span>
          </h3>
          <p className="mt-1 text-xs text-slate-500 font-medium">Customized for High Yield, Dry & Calves</p>
        </div>

        <div className="rounded-2xl border border-border bg-white p-4 shadow-sm dark:bg-slate-900">
          <span className="text-[11px] font-bold text-slate-400 uppercase">Avg Daily Cost / Head</span>
          <h3 className="mt-1 text-2xl font-black text-slate-900 dark:text-white">
            PKR 485 <span className="text-sm font-semibold text-slate-400">/ Day</span>
          </h3>
          <p className="mt-1 text-xs text-emerald-600 font-medium">High Yield: PKR 680 • Dry: PKR 350</p>
        </div>

        <div className="rounded-2xl border border-border bg-white p-4 shadow-sm dark:bg-slate-900">
          <span className="text-[11px] font-bold text-slate-400 uppercase">Daily Herd Feed Distributed</span>
          <h3 className="mt-1 text-2xl font-black text-emerald-600 dark:text-emerald-400">
            1,250 <span className="text-sm font-semibold text-slate-400">kg Fresh Weight</span>
          </h3>
          <p className="mt-1 text-xs text-slate-500 font-medium">TMR Mixer Wagon 2x Daily Batch</p>
        </div>
      </div>

      {/* Search Filter */}
      <div className="relative">
        <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
        <input
          type="text"
          value={searchQuery}
          onChange={e => setSearchQuery(e.target.value)}
          placeholder="Search ration name, target animal group, or nutrient details..."
          className="w-full rounded-2xl border border-border bg-white py-2 pl-9 pr-3 text-xs shadow-sm dark:bg-slate-900 text-slate-800 dark:text-slate-200"
        />
      </div>

      {/* Main View: Grid vs List */}
      {viewMode === 'grid' ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filteredRations.map(ration => (
            <div
              key={ration.id}
              className="rounded-3xl border border-border bg-white p-5 shadow-sm transition hover:shadow-md dark:bg-slate-900 card-hover-glow"
            >
              <div className="flex items-center justify-between">
                <span className="rounded-full bg-amber-50 px-2.5 py-1 text-xs font-bold text-amber-800 dark:bg-amber-950/60 dark:text-amber-300">
                  {ration.targetGroup}
                </span>
                <span className="rounded-md bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300">
                  PKR {ration.dailyCostPerHead}/day
                </span>
              </div>

              <h3 className="mt-3 text-base font-bold text-slate-900 dark:text-white">
                {ration.name}
              </h3>

              <div className="mt-4 grid grid-cols-2 gap-2 text-xs">
                <div className="rounded-xl border border-border bg-slate-50 p-2 dark:bg-slate-800/50">
                  <span className="text-[10px] text-slate-400 block">Concentrates</span>
                  <span className="font-bold text-slate-800 dark:text-slate-200">
                    {ration.concentrateKg} kg
                  </span>
                </div>
                <div className="rounded-xl border border-border bg-slate-50 p-2 dark:bg-slate-800/50">
                  <span className="text-[10px] text-slate-400 block">Corn Silage</span>
                  <span className="font-bold text-slate-800 dark:text-slate-200">
                    {ration.silageKg} kg
                  </span>
                </div>
                <div className="rounded-xl border border-border bg-slate-50 p-2 dark:bg-slate-800/50">
                  <span className="text-[10px] text-slate-400 block">Green Fodder</span>
                  <span className="font-bold text-slate-800 dark:text-slate-200">
                    {ration.greenFodderKg} kg
                  </span>
                </div>
                <div className="rounded-xl border border-border bg-slate-50 p-2 dark:bg-slate-800/50">
                  <span className="text-[10px] text-slate-400 block">Dry Matter %</span>
                  <span className="font-bold text-amber-600">
                    {ration.dryMatterPercent}%
                  </span>
                </div>
              </div>

              {ration.notes && (
                <p className="mt-3 text-[11px] text-slate-500 dark:text-slate-400 line-clamp-2">
                  {ration.notes}
                </p>
              )}

              <div className="mt-4 flex items-center justify-between border-t border-border pt-3 text-[10px] text-slate-400">
                <span>Created: {ration.createdAt}</span>
                <button
                  onClick={() => deleteFeedRation(ration.id)}
                  className="text-rose-500 hover:text-rose-700"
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
                  <th className="px-4 py-3.5">Ration Name</th>
                  <th className="px-4 py-3.5">Target Animal Group</th>
                  <th className="px-4 py-3.5">Concentrates</th>
                  <th className="px-4 py-3.5">Corn Silage</th>
                  <th className="px-4 py-3.5">Green Fodder</th>
                  <th className="px-4 py-3.5">DM %</th>
                  <th className="px-4 py-3.5">Cost / Head (PKR)</th>
                  <th className="px-4 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {filteredRations.map(ration => (
                  <tr key={ration.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/50 transition">
                    <td className="px-4 py-3 font-bold text-slate-900 dark:text-white">
                      {ration.name}
                    </td>
                    <td className="px-4 py-3 font-semibold">{ration.targetGroup}</td>
                    <td className="px-4 py-3">{ration.concentrateKg} kg</td>
                    <td className="px-4 py-3">{ration.silageKg} kg</td>
                    <td className="px-4 py-3">{ration.greenFodderKg} kg</td>
                    <td className="px-4 py-3 font-bold text-amber-600">{ration.dryMatterPercent}%</td>
                    <td className="px-4 py-3 font-bold text-emerald-600">PKR {ration.dailyCostPerHead}</td>
                    <td className="px-4 py-3 text-right">
                      <button
                        onClick={() => deleteFeedRation(ration.id)}
                        className="text-rose-500 hover:text-rose-700"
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

      {/* Add Ration Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm animate-in fade-in">
          <div className="w-full max-w-lg rounded-3xl border border-border bg-white p-6 shadow-2xl dark:bg-slate-900 animate-in zoom-in-95 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-border pb-4">
              <h3 className="font-bold text-lg text-slate-900 dark:text-white">
                {t.feed.createRation}
              </h3>
              <button
                onClick={() => setIsAddModalOpen(false)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSaveRation} className="mt-5 space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Ration Formulation Name *
                </label>
                <input
                  type="text"
                  required
                  value={formName}
                  onChange={e => setFormName(e.target.value)}
                  placeholder="e.g. TMR Peak Yield Lactating Formulation"
                  className="w-full rounded-xl border border-border bg-slate-50 px-3 py-2 text-xs dark:bg-slate-800 text-slate-800 dark:text-slate-200"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  {t.feed.targetGroup}
                </label>
                <select
                  value={formTargetGroup}
                  onChange={e => setFormTargetGroup(e.target.value)}
                  className="w-full rounded-xl border border-border bg-slate-50 px-3 py-2 text-xs dark:bg-slate-800 text-slate-800 dark:text-slate-200"
                >
                  <option value="Lactating High Yield">Lactating High Yield (25L+)</option>
                  <option value="Lactating Moderate">Lactating Moderate (15-25L)</option>
                  <option value="Dry & Maternity Cows">Dry & Maternity Cows</option>
                  <option value="Calves & Heifers">Calves & Heifers</option>
                  <option value="Bulls & Sires">Bulls & Sires</option>
                </select>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Concentrates (kg)
                  </label>
                  <input
                    type="number"
                    step="0.5"
                    value={formConcentrate}
                    onChange={e => setFormConcentrate(parseFloat(e.target.value))}
                    className="w-full rounded-xl border border-border bg-slate-50 px-3 py-2 text-xs dark:bg-slate-800 text-slate-800 dark:text-slate-200"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Silage (kg)
                  </label>
                  <input
                    type="number"
                    step="1"
                    value={formSilage}
                    onChange={e => setFormSilage(parseFloat(e.target.value))}
                    className="w-full rounded-xl border border-border bg-slate-50 px-3 py-2 text-xs dark:bg-slate-800 text-slate-800 dark:text-slate-200"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Green Fodder (kg)
                  </label>
                  <input
                    type="number"
                    step="1"
                    value={formGreenFodder}
                    onChange={e => setFormGreenFodder(parseFloat(e.target.value))}
                    className="w-full rounded-xl border border-border bg-slate-50 px-3 py-2 text-xs dark:bg-slate-800 text-slate-800 dark:text-slate-200"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Dry Matter %
                  </label>
                  <input
                    type="number"
                    step="0.5"
                    value={formDryMatter}
                    onChange={e => setFormDryMatter(parseFloat(e.target.value))}
                    className="w-full rounded-xl border border-border bg-slate-50 px-3 py-2 text-xs dark:bg-slate-800 text-slate-800 dark:text-slate-200"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Daily Cost / Head (PKR)
                  </label>
                  <input
                    type="number"
                    value={formCost}
                    onChange={e => setFormCost(parseFloat(e.target.value))}
                    className="w-full rounded-xl border border-border bg-slate-50 px-3 py-2 text-xs dark:bg-slate-800 text-slate-800 dark:text-slate-200"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Nutritional Notes / Ingredients
                </label>
                <input
                  type="text"
                  value={formNotes}
                  onChange={e => setFormNotes(e.target.value)}
                  placeholder="e.g. Cottonseed cake, bypass fat, DCP, yeast"
                  className="w-full rounded-xl border border-border bg-slate-50 px-3 py-2 text-xs dark:bg-slate-800 text-slate-800 dark:text-slate-200"
                />
              </div>

              <div className="flex justify-end gap-2 border-t border-border pt-4">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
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
