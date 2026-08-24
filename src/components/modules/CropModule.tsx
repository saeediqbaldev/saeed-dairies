'use client';

import React, { useState } from 'react';
import {
  Sprout,
  Plus,
  Search,
  Calendar,
  MapPin,
  Trees,
  TrendingUp,
  Droplet,
  Trash2,
  X,
  CheckCircle2,
} from 'lucide-react';
import { useI18n } from '@/lib/i18n/context';
import { useTheme } from '@/lib/theme/context';
import { useData } from '@/lib/data/context';
import { CropField, DateRangeFilter } from '@/lib/types';
import { ViewToggle, ViewMode } from '../common/ViewToggle';
import { DateRangePicker } from '../common/DateRangePicker';
import { ExportButtons } from '../common/ExportButtons';
import { ExportColumn } from '@/lib/export';

export function CropModule() {
  const { t } = useI18n();
  const { activeColor } = useTheme();
  const { crops, addCropField, deleteCropField } = useData();

  const [viewMode, setViewMode] = useState<ViewMode>('grid');
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [dateFilter, setDateFilter] = useState<DateRangeFilter>({ preset: 'all' });
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);

  // Form State
  const [formName, setFormName] = useState('');
  const [formLocation, setFormLocation] = useState('North Sector');
  const [formAcres, setFormAcres] = useState<number>(10.0);
  const [formCropType, setFormCropType] = useState('Lucerne / Alfalfa (Multi-Cut)');
  const [formSoil, setFormSoil] = useState('Rich Loam');
  const [formSowingDate, setFormSowingDate] = useState('2026-06-01');
  const [formHarvestDate, setFormHarvestDate] = useState('2026-09-15');
  const [formEstYield, setFormEstYield] = useState<number>(60.0);
  const [formIrrigation, setFormIrrigation] = useState('Weekly Canal Water');
  const [formStatus, setFormStatus] = useState<any>('Growing');
  const [formCost, setFormCost] = useState<number>(75000);
  const [formNotes, setFormNotes] = useState('');

  const filteredCrops = crops.filter(c => {
    const matchSearch =
      c.fieldName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.cropType.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.location?.toLowerCase().includes(searchQuery.toLowerCase());

    const matchStatus = statusFilter === 'all' || c.status === statusFilter;
    return matchSearch && matchStatus;
  });

  const totalAcres = crops.reduce((sum, c) => sum + c.totalAcres, 0);
  const totalEstTons = crops.reduce((sum, c) => sum + c.estimatedYieldTons, 0);

  const exportColumns: ExportColumn[] = [
    { header: 'Field Plot', dataKey: 'fieldName' },
    { header: 'Acreage (Acres)', dataKey: 'totalAcres' },
    { header: 'Fodder Crop', dataKey: 'cropType' },
    { header: 'Soil Type', dataKey: 'soilType' },
    { header: 'Sowing Date', dataKey: 'sowingDate' },
    { header: 'Expected Harvest', dataKey: 'expectedHarvestDate' },
    { header: 'Est. Yield (Tons)', dataKey: 'estimatedYieldTons' },
    { header: 'Irrigation', dataKey: 'irrigationSchedule' },
    { header: 'Status', dataKey: 'status' },
  ];

  const handleSaveCrop = (e: React.FormEvent) => {
    e.preventDefault();
    addCropField({
      fieldName: formName,
      location: formLocation,
      totalAcres: Number(formAcres),
      cropType: formCropType,
      soilType: formSoil,
      sowingDate: formSowingDate,
      expectedHarvestDate: formHarvestDate,
      estimatedYieldTons: Number(formEstYield),
      irrigationSchedule: formIrrigation,
      status: formStatus,
      costIncurred: Number(formCost),
      notes: formNotes,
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
              style={{ backgroundColor: '#10B981' }}
            >
              <Sprout className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white">
                {t.modules.crops}
              </h1>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {t.modules.cropsDesc}
              </p>
            </div>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex flex-wrap items-center gap-2">
          <ViewToggle mode={viewMode} onChange={setViewMode} />
          <DateRangePicker value={dateFilter} onChange={setDateFilter} />
          <ExportButtons
            title="Saeed Dairies - Fodder Crop Cultivation & Harvest Plan"
            subtitle="Alfalfa, Corn Silage, Rhodes Grass fields, irrigation schedules and yield tonnage"
            filename="saeed_dairies_crops"
            columns={exportColumns}
            data={filteredCrops}
          />
          <button
            onClick={() => setIsAddModalOpen(true)}
            className="flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold text-white shadow-md transition hover:opacity-95"
            style={{ backgroundColor: activeColor.primary }}
          >
            <Plus className="h-4 w-4" />
            <span>{t.crops.addField}</span>
          </button>
        </div>
      </div>

      {/* 3 Metric Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-border bg-white p-4 shadow-sm dark:bg-slate-900">
          <span className="text-[11px] font-bold text-slate-400 uppercase">Cultivated Fodder Area</span>
          <h3 className="mt-1 text-2xl font-black text-emerald-600 dark:text-emerald-400">
            {totalAcres.toFixed(1)} <span className="text-sm font-semibold text-slate-400">Total Acres</span>
          </h3>
          <p className="mt-1 text-xs text-slate-500 font-medium">3 Dedicated Irrigated Plots</p>
        </div>

        <div className="rounded-2xl border border-border bg-white p-4 shadow-sm dark:bg-slate-900">
          <span className="text-[11px] font-bold text-slate-400 uppercase">Estimated Season Yield</span>
          <h3 className="mt-1 text-2xl font-black text-slate-900 dark:text-white">
            {totalEstTons.toFixed(0)} <span className="text-sm font-semibold text-slate-400">Tons Green Biomass</span>
          </h3>
          <p className="mt-1 text-xs text-emerald-600 font-medium">100% Farm Fodder Self-Sufficiency</p>
        </div>

        <div className="rounded-2xl border border-border bg-white p-4 shadow-sm dark:bg-slate-900">
          <span className="text-[11px] font-bold text-slate-400 uppercase">Upcoming Harvest</span>
          <h3 className="mt-1 text-2xl font-black text-amber-500">
            Aug 28 <span className="text-sm font-semibold text-slate-400">Plot 3 Rhodes</span>
          </h3>
          <p className="mt-1 text-xs text-slate-500 font-medium">55 Tons estimated for hay baling</p>
        </div>
      </div>

      {/* Search Bar */}
      <div className="relative">
        <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
        <input
          type="text"
          value={searchQuery}
          onChange={e => setSearchQuery(e.target.value)}
          placeholder="Search by field plot name, crop type, or location..."
          className="w-full rounded-2xl border border-border bg-white py-2 pl-9 pr-3 text-xs shadow-sm dark:bg-slate-900 text-slate-800 dark:text-slate-200"
        />
      </div>

      {/* Main View: Grid vs List */}
      {viewMode === 'grid' ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filteredCrops.map(crop => (
            <div
              key={crop.id}
              className="rounded-3xl border border-border bg-white p-5 shadow-sm transition hover:shadow-md dark:bg-slate-900 card-hover-glow flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between">
                  <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-bold text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300">
                    {crop.totalAcres} Acres
                  </span>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                      crop.status === 'Ready_To_Harvest'
                        ? 'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300'
                        : 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300'
                    }`}
                  >
                    {crop.status.replace('_', ' ')}
                  </span>
                </div>

                <h3 className="mt-3 text-base font-bold text-slate-900 dark:text-white">
                  {crop.fieldName}
                </h3>
                <p className="text-xs text-emerald-700 dark:text-emerald-400 font-semibold">
                  {crop.cropType}
                </p>

                <div className="mt-4 space-y-1.5 rounded-2xl bg-slate-50 p-3 text-xs dark:bg-slate-800/60">
                  <p className="text-slate-600 dark:text-slate-300">
                    <span className="font-semibold text-slate-400">Sowing Date:</span> {crop.sowingDate}
                  </p>
                  <p className="text-slate-600 dark:text-slate-300">
                    <span className="font-semibold text-slate-400">Expected Harvest:</span>{' '}
                    <span className="font-bold text-amber-600">{crop.expectedHarvestDate}</span>
                  </p>
                  <p className="text-slate-600 dark:text-slate-300">
                    <span className="font-semibold text-slate-400">Est. Biomass Yield:</span>{' '}
                    <span className="font-bold text-emerald-600">{crop.estimatedYieldTons} Tons</span>
                  </p>
                  <p className="text-slate-600 dark:text-slate-300">
                    <span className="font-semibold text-slate-400">Irrigation:</span>{' '}
                    {crop.irrigationSchedule || 'Canal / Tube-well'}
                  </p>
                </div>

                {crop.notes && (
                  <p className="mt-3 text-[11px] text-slate-500 dark:text-slate-400 line-clamp-2">
                    {crop.notes}
                  </p>
                )}
              </div>

              <div className="mt-4 flex items-center justify-between border-t border-border pt-3 text-[10px] text-slate-400">
                <span>Location: {crop.location || 'Farm Sector'}</span>
                <button
                  onClick={() => deleteCropField(crop.id)}
                  className="text-rose-500 hover:text-rose-700 p-1"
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
                  <th className="px-4 py-3.5">Field / Plot Name</th>
                  <th className="px-4 py-3.5">Acreage</th>
                  <th className="px-4 py-3.5">Fodder Crop Type</th>
                  <th className="px-4 py-3.5">Sowing Date</th>
                  <th className="px-4 py-3.5">Expected Harvest</th>
                  <th className="px-4 py-3.5">Est. Yield (Tons)</th>
                  <th className="px-4 py-3.5">Irrigation Plan</th>
                  <th className="px-4 py-3.5">Growth Status</th>
                  <th className="px-4 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {filteredCrops.map(crop => (
                  <tr key={crop.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/50 transition">
                    <td className="px-4 py-3 font-bold text-slate-900 dark:text-white">
                      {crop.fieldName}
                    </td>
                    <td className="px-4 py-3 font-semibold">{crop.totalAcres} Acres</td>
                    <td className="px-4 py-3 font-medium text-emerald-700 dark:text-emerald-400">
                      {crop.cropType}
                    </td>
                    <td className="px-4 py-3 font-mono">{crop.sowingDate}</td>
                    <td className="px-4 py-3 font-mono font-bold text-amber-600">
                      {crop.expectedHarvestDate}
                    </td>
                    <td className="px-4 py-3 font-bold text-emerald-600">{crop.estimatedYieldTons} Tons</td>
                    <td className="px-4 py-3">{crop.irrigationSchedule}</td>
                    <td className="px-4 py-3">
                      <span
                        className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                          crop.status === 'Ready_To_Harvest'
                            ? 'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300'
                            : 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300'
                        }`}
                      >
                        {crop.status.replace('_', ' ')}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button
                        onClick={() => deleteCropField(crop.id)}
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

      {/* Add Crop Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm animate-in fade-in">
          <div className="w-full max-w-lg rounded-3xl border border-border bg-white p-6 shadow-2xl dark:bg-slate-900 animate-in zoom-in-95 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-border pb-4">
              <h3 className="font-bold text-lg text-slate-900 dark:text-white">
                {t.crops.addField}
              </h3>
              <button
                onClick={() => setIsAddModalOpen(false)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSaveCrop} className="mt-5 space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Field / Plot Identifier *
                </label>
                <input
                  type="text"
                  required
                  value={formName}
                  onChange={e => setFormName(e.target.value)}
                  placeholder="e.g. Plot 4 - Berseem Clover (East Pivot)"
                  className="w-full rounded-xl border border-border bg-slate-50 px-3 py-2 text-xs dark:bg-slate-800 text-slate-800 dark:text-slate-200"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    {t.crops.acres} *
                  </label>
                  <input
                    type="number"
                    step="0.5"
                    required
                    value={formAcres}
                    onChange={e => setFormAcres(parseFloat(e.target.value))}
                    className="w-full rounded-xl border border-border bg-slate-50 px-3 py-2 text-xs dark:bg-slate-800 text-slate-800 dark:text-slate-200"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    {t.crops.cropType}
                  </label>
                  <select
                    value={formCropType}
                    onChange={e => setFormCropType(e.target.value)}
                    className="w-full rounded-xl border border-border bg-slate-50 px-3 py-2 text-xs dark:bg-slate-800 text-slate-800 dark:text-slate-200"
                  >
                    <option value="Lucerne / Alfalfa (Multi-Cut)">Lucerne / Alfalfa (Multi-Cut)</option>
                    <option value="Maize / Corn Silage (Pioneer 30Y87)">Maize / Corn Silage</option>
                    <option value="Rhodes Grass (Fine Cut Hay)">Rhodes Grass</option>
                    <option value="Berseem Clover (Winter Fodder)">Berseem Clover</option>
                    <option value="Sorghum / Sadabahar (High Sugar)">Sorghum / Sadabahar</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    {t.crops.sowingDate}
                  </label>
                  <input
                    type="date"
                    value={formSowingDate}
                    onChange={e => setFormSowingDate(e.target.value)}
                    className="w-full rounded-xl border border-border bg-slate-50 px-3 py-2 text-xs dark:bg-slate-800 text-slate-800 dark:text-slate-200"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    {t.crops.harvestDate}
                  </label>
                  <input
                    type="date"
                    value={formHarvestDate}
                    onChange={e => setFormHarvestDate(e.target.value)}
                    className="w-full rounded-xl border border-border bg-slate-50 px-3 py-2 text-xs dark:bg-slate-800 text-slate-800 dark:text-slate-200"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    {t.crops.estimatedYield}
                  </label>
                  <input
                    type="number"
                    value={formEstYield}
                    onChange={e => setFormEstYield(parseFloat(e.target.value))}
                    className="w-full rounded-xl border border-border bg-slate-50 px-3 py-2 text-xs dark:bg-slate-800 text-slate-800 dark:text-slate-200"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    {t.crops.irrigationSchedule}
                  </label>
                  <input
                    type="text"
                    value={formIrrigation}
                    onChange={e => setFormIrrigation(e.target.value)}
                    placeholder="Weekly Canal / Solar Tube-well"
                    className="w-full rounded-xl border border-border bg-slate-50 px-3 py-2 text-xs dark:bg-slate-800 text-slate-800 dark:text-slate-200"
                  />
                </div>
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
