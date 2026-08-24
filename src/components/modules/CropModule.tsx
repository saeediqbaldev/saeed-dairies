'use client';

import React, { useState, useMemo } from 'react';
import {
  Sprout,
  Plus,
  Search,
  Calendar,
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
import { CropField, DateRangeFilter } from '@/lib/types';
import { ViewToggle, ViewMode } from '../common/ViewToggle';
import { DateRangePicker } from '../common/DateRangePicker';
import { ExportButtons } from '../common/ExportButtons';
import { ExportColumn } from '@/lib/export';

export function CropModule() {
  const { t } = useI18n();
  const { activeColor } = useTheme();
  const { crops, addCropField, updateCropField, deleteCropField } = useData();

  // List view by default
  const [viewMode, setViewMode] = useState<ViewMode>('list');
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [dateFilter, setDateFilter] = useState<DateRangeFilter>({ preset: 'all' });

  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(15);

  // Modals
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [viewingCrop, setViewingCrop] = useState<CropField | null>(null);
  const [editingCrop, setEditingCrop] = useState<CropField | null>(null);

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

  const filteredCrops = useMemo(() => {
    return crops.filter(c => {
      const matchSearch =
        c.fieldName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        c.cropType.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (c.location && c.location.toLowerCase().includes(searchQuery.toLowerCase()));
      const matchStatus = statusFilter === 'all' || c.status === statusFilter;
      return matchSearch && matchStatus;
    });
  }, [crops, searchQuery, statusFilter]);

  const totalPages = Math.ceil(filteredCrops.length / pageSize) || 1;
  const paginatedCrops = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return filteredCrops.slice(start, start + pageSize);
  }, [filteredCrops, currentPage, pageSize]);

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
    { header: 'Irrigation Plan', dataKey: 'irrigationSchedule' },
    { header: 'Status', dataKey: 'status' },
  ];

  const handleOpenAdd = () => {
    setFormName('');
    setFormLocation('North Sector');
    setFormAcres(10.0);
    setFormCropType('Lucerne / Alfalfa (Multi-Cut)');
    setFormSoil('Rich Loam');
    setFormSowingDate('2026-06-01');
    setFormHarvestDate('2026-09-15');
    setFormEstYield(60.0);
    setFormIrrigation('Weekly Canal Water');
    setFormStatus('Growing');
    setFormCost(75000);
    setFormNotes('');
    setIsAddModalOpen(true);
  };

  const handleOpenEdit = (crop: CropField) => {
    setEditingCrop(crop);
    setFormName(crop.fieldName);
    setFormLocation(crop.location || 'North Sector');
    setFormAcres(crop.totalAcres);
    setFormCropType(crop.cropType);
    setFormSoil(crop.soilType || 'Rich Loam');
    setFormSowingDate(crop.sowingDate);
    setFormHarvestDate(crop.expectedHarvestDate);
    setFormEstYield(crop.estimatedYieldTons);
    setFormIrrigation(crop.irrigationSchedule || 'Canal');
    setFormStatus(crop.status);
    setFormCost(crop.costIncurred || 50000);
    setFormNotes(crop.notes || '');
  };

  const handleSaveAdd = (e: React.FormEvent) => {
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
  };

  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingCrop) return;

    updateCropField(editingCrop.id, {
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

    setEditingCrop(null);
    if (viewingCrop?.id === editingCrop.id) {
      setViewingCrop({
        ...viewingCrop,
        fieldName: formName,
        location: formLocation,
        totalAcres: Number(formAcres),
        cropType: formCropType,
        sowingDate: formSowingDate,
        expectedHarvestDate: formHarvestDate,
        estimatedYieldTons: Number(formEstYield),
        irrigationSchedule: formIrrigation,
        status: formStatus,
        notes: formNotes,
      });
    }
  };

  const handleDelete = (id: string, name: string) => {
    if (window.confirm(`Delete field plot ${name}?`)) {
      deleteCropField(id);
      if (viewingCrop?.id === id) setViewingCrop(null);
      if (editingCrop?.id === id) setEditingCrop(null);
    }
  };

  return (
    <div className="space-y-5 pb-12">
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5">
            <div
              className="flex h-9 w-9 items-center justify-center rounded-xl text-white shadow-sm"
              style={{ backgroundColor: '#10B981' }}
            >
              <Sprout className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white tracking-tight">
                {t.modules.crops}
              </h1>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Fodder cultivation, alfalfa acreage, silage plots & harvest logs
              </p>
            </div>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex flex-wrap items-center gap-2">
          <ViewToggle mode={viewMode} onChange={setViewMode} />
          <DateRangePicker value={dateFilter} onChange={setDateFilter} />
          <ExportButtons
            title="Saeed Dairies - Fodder Crop Cultivation & Biomass Plan"
            subtitle="Alfalfa, Corn Silage, Rhodes Grass fields, irrigation schedules and yield tonnage"
            filename="saeed_dairies_crops"
            columns={exportColumns}
            data={filteredCrops}
          />
          <button
            onClick={handleOpenAdd}
            className="flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold text-white shadow-md transition hover:opacity-95"
            style={{ backgroundColor: activeColor.primary }}
          >
            <Plus className="h-4 w-4" />
            <span>{t.crops.addField}</span>
          </button>
        </div>
      </div>

      {/* Minimal Stat Bar */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        <div className="rounded-2xl border border-border bg-white p-3.5 shadow-sm dark:bg-slate-900">
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Total Fodder Area</span>
          <h3 className="mt-0.5 text-xl font-black text-emerald-600">{totalAcres.toFixed(1)} Acres</h3>
        </div>
        <div className="rounded-2xl border border-border bg-white p-3.5 shadow-sm dark:bg-slate-900">
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Est. Biomass Output</span>
          <h3 className="mt-0.5 text-xl font-black text-slate-900 dark:text-white">{totalEstTons.toFixed(0)} Tons</h3>
        </div>
        <div className="rounded-2xl border border-border bg-white p-3.5 shadow-sm dark:bg-slate-900">
          <span className="text-[10px] font-bold uppercase tracking-wider text-amber-500">Active Plots</span>
          <h3 className="mt-0.5 text-xl font-black text-amber-600">{crops.length} Plots</h3>
        </div>
      </div>

      {/* Search & Filter */}
      <div className="relative">
        <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
        <input
          type="text"
          value={searchQuery}
          onChange={e => {
            setSearchQuery(e.target.value);
            setCurrentPage(1);
          }}
          placeholder="Search by plot name, crop type, or location..."
          className="w-full rounded-2xl border border-border bg-white py-2 pl-9 pr-3 text-xs shadow-sm dark:bg-slate-900 text-slate-800 dark:text-slate-200"
        />
      </div>

      {/* Main Content: LIST VIEW (Default) */}
      {viewMode === 'list' ? (
        <div className="overflow-hidden rounded-2xl border border-border bg-white shadow-sm dark:bg-slate-900">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-600 dark:text-slate-300">
              <thead className="border-b border-border bg-slate-50 text-[11px] font-bold text-slate-700 uppercase tracking-wider dark:bg-slate-800 dark:text-slate-300">
                <tr>
                  <th className="px-4 py-3">Plot Identifier</th>
                  <th className="px-4 py-3">Acreage</th>
                  <th className="px-4 py-3">Fodder Crop</th>
                  <th className="px-4 py-3">Sowing Date</th>
                  <th className="px-4 py-3">Expected Harvest</th>
                  <th className="px-4 py-3">Est. Yield (Tons)</th>
                  <th className="px-4 py-3">Growth Status</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {paginatedCrops.map(crop => (
                  <tr
                    key={crop.id}
                    onClick={() => setViewingCrop(crop)}
                    className="cursor-pointer hover:bg-slate-50/80 dark:hover:bg-slate-800/50 transition"
                  >
                    <td className="px-4 py-3 font-bold text-slate-900 dark:text-white">
                      {crop.fieldName}
                    </td>
                    <td className="px-4 py-3 font-semibold">{crop.totalAcres} Acres</td>
                    <td className="px-4 py-3 font-medium text-emerald-700 dark:text-emerald-400">{crop.cropType}</td>
                    <td className="px-4 py-3 font-mono text-slate-500">{crop.sowingDate}</td>
                    <td className="px-4 py-3 font-mono font-bold text-amber-600">{crop.expectedHarvestDate}</td>
                    <td className="px-4 py-3 font-bold text-emerald-600">{crop.estimatedYieldTons} Tons</td>
                    <td className="px-4 py-3">
                      <span
                        className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                          crop.status === 'Ready_To_Harvest'
                            ? 'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300'
                            : 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300'
                        }`}
                      >
                        {crop.status.replace(/_/g, ' ')}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right" onClick={e => e.stopPropagation()}>
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          onClick={() => setViewingCrop(crop)}
                          title="View Plot Details"
                          className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800"
                        >
                          <Eye className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => handleOpenEdit(crop)}
                          title="Edit Plot"
                          className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-emerald-600 dark:hover:bg-slate-800"
                        >
                          <Edit2 className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(crop.id, crop.fieldName)}
                          title="Delete Plot"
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
            <div>Showing {paginatedCrops.length} of {filteredCrops.length} crop plots</div>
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
          {paginatedCrops.map(crop => (
            <div
              key={crop.id}
              onClick={() => setViewingCrop(crop)}
              className="cursor-pointer rounded-2xl border border-border bg-white p-5 shadow-sm transition hover:shadow-md dark:bg-slate-900 card-hover-glow flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between">
                  <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-bold text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300">
                    {crop.totalAcres} Acres
                  </span>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                      crop.status === 'Ready_To_Harvest'
                        ? 'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300'
                        : 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300'
                    }`}
                  >
                    {crop.status.replace(/_/g, ' ')}
                  </span>
                </div>
                <h3 className="mt-2 text-base font-bold text-slate-900 dark:text-white">
                  {crop.fieldName}
                </h3>
                <p className="text-xs text-emerald-600 font-semibold">{crop.cropType}</p>

                <div className="mt-3 rounded-xl bg-slate-50 p-2.5 text-xs dark:bg-slate-800/60 space-y-1">
                  <div className="flex justify-between">
                    <span className="text-slate-400">Harvest:</span>
                    <span className="font-bold text-amber-600">{crop.expectedHarvestDate}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Est. Yield:</span>
                    <span className="font-bold text-emerald-600">{crop.estimatedYieldTons} Tons</span>
                  </div>
                </div>
              </div>

              <div className="mt-4 flex items-center justify-between border-t border-border pt-3 text-[11px]" onClick={e => e.stopPropagation()}>
                <span className="text-slate-400">{crop.location || 'Farm Plot'}</span>
                <div className="flex items-center gap-2">
                  <button onClick={() => handleOpenEdit(crop)} className="text-emerald-600 hover:underline font-semibold">
                    Edit
                  </button>
                  <button onClick={() => handleDelete(crop.id, crop.fieldName)} className="text-rose-500 hover:text-rose-700">
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* FULL DETAILS VIEW MODAL */}
      {viewingCrop && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm animate-in fade-in">
          <div className="w-full max-w-xl rounded-3xl border border-border bg-white p-6 shadow-2xl dark:bg-slate-900 animate-in zoom-in-95 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-border pb-4">
              <div>
                <h3 className="font-black text-lg text-slate-900 dark:text-white">
                  {viewingCrop.fieldName}
                </h3>
                <p className="text-xs text-slate-500">{viewingCrop.cropType} • {viewingCrop.totalAcres} Acres</p>
              </div>
              <button
                onClick={() => setViewingCrop(null)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-5 grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs">
              <div className="rounded-xl bg-slate-50 p-3 dark:bg-slate-800">
                <span className="text-slate-400 text-[10px] uppercase font-bold">Estimated Yield</span>
                <p className="font-bold text-lg text-emerald-600 mt-0.5">{viewingCrop.estimatedYieldTons} Tons</p>
              </div>
              <div className="rounded-xl bg-slate-50 p-3 dark:bg-slate-800">
                <span className="text-slate-400 text-[10px] uppercase font-bold">Expected Harvest</span>
                <p className="font-bold text-base text-amber-600 mt-0.5">{viewingCrop.expectedHarvestDate}</p>
              </div>
              <div className="rounded-xl bg-slate-50 p-3 dark:bg-slate-800">
                <span className="text-slate-400 text-[10px] uppercase font-bold">Sowing Date</span>
                <p className="font-mono font-semibold text-slate-900 dark:text-white mt-0.5">{viewingCrop.sowingDate}</p>
              </div>
              <div className="rounded-xl bg-slate-50 p-3 dark:bg-slate-800">
                <span className="text-slate-400 text-[10px] uppercase font-bold">Irrigation Schedule</span>
                <p className="font-semibold text-slate-900 dark:text-white mt-0.5">{viewingCrop.irrigationSchedule || 'Canal Water'}</p>
              </div>
              <div className="rounded-xl bg-slate-50 p-3 dark:bg-slate-800">
                <span className="text-slate-400 text-[10px] uppercase font-bold">Soil Profile</span>
                <p className="font-semibold text-slate-900 dark:text-white mt-0.5">{viewingCrop.soilType || 'Loam'}</p>
              </div>
              <div className="rounded-xl bg-slate-50 p-3 dark:bg-slate-800">
                <span className="text-slate-400 text-[10px] uppercase font-bold">Sector Location</span>
                <p className="font-semibold text-slate-900 dark:text-white mt-0.5">{viewingCrop.location || 'Main Farm'}</p>
              </div>
            </div>

            <div className="mt-6 flex justify-end gap-2 border-t border-border pt-4">
              <button
                onClick={() => handleOpenEdit(viewingCrop)}
                className="flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold text-white shadow-sm"
                style={{ backgroundColor: activeColor.primary }}
              >
                <Edit2 className="h-3.5 w-3.5" />
                <span>Edit Plot</span>
              </button>
              <button
                onClick={() => setViewingCrop(null)}
                className="rounded-xl border border-border px-4 py-2 text-xs font-semibold text-slate-600 dark:text-slate-300"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* EDIT MODAL */}
      {editingCrop && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm animate-in fade-in">
          <div className="w-full max-w-lg rounded-3xl border border-border bg-white p-6 shadow-2xl dark:bg-slate-900 animate-in zoom-in-95 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-border pb-4">
              <h3 className="font-bold text-base text-slate-900 dark:text-white">
                Edit Crop Plot ({editingCrop.fieldName})
              </h3>
              <button
                onClick={() => setEditingCrop(null)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSaveEdit} className="mt-4 space-y-3.5 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Plot Name *</label>
                  <input
                    type="text"
                    required
                    value={formName}
                    onChange={e => setFormName(e.target.value)}
                    className="w-full rounded-xl border border-border bg-slate-50 px-3 py-2 text-xs text-slate-800 dark:bg-slate-800 dark:text-slate-200"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Acreage</label>
                  <input
                    type="number"
                    step="0.5"
                    value={formAcres}
                    onChange={e => setFormAcres(parseFloat(e.target.value))}
                    className="w-full rounded-xl border border-border bg-slate-50 px-3 py-2 text-xs text-slate-800 dark:bg-slate-800 dark:text-slate-200"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Crop Type</label>
                <input
                  type="text"
                  value={formCropType}
                  onChange={e => setFormCropType(e.target.value)}
                  className="w-full rounded-xl border border-border bg-slate-50 px-3 py-2 text-xs text-slate-800 dark:bg-slate-800 dark:text-slate-200"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Sowing Date</label>
                  <input
                    type="date"
                    value={formSowingDate}
                    onChange={e => setFormSowingDate(e.target.value)}
                    className="w-full rounded-xl border border-border bg-slate-50 px-3 py-2 text-xs text-slate-800 dark:bg-slate-800 dark:text-slate-200"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Harvest Date</label>
                  <input
                    type="date"
                    value={formHarvestDate}
                    onChange={e => setFormHarvestDate(e.target.value)}
                    className="w-full rounded-xl border border-border bg-slate-50 px-3 py-2 text-xs text-slate-800 dark:bg-slate-800 dark:text-slate-200"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Est. Yield (Tons)</label>
                  <input
                    type="number"
                    value={formEstYield}
                    onChange={e => setFormEstYield(parseFloat(e.target.value))}
                    className="w-full rounded-xl border border-border bg-slate-50 px-3 py-2 text-xs text-slate-800 dark:bg-slate-800 dark:text-slate-200"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Irrigation Schedule</label>
                  <input
                    type="text"
                    value={formIrrigation}
                    onChange={e => setFormIrrigation(e.target.value)}
                    className="w-full rounded-xl border border-border bg-slate-50 px-3 py-2 text-xs text-slate-800 dark:bg-slate-800 dark:text-slate-200"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 border-t border-border pt-4">
                <button
                  type="button"
                  onClick={() => setEditingCrop(null)}
                  className="rounded-xl border border-border px-4 py-2 font-semibold text-slate-600 dark:text-slate-300"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-xl px-5 py-2 font-bold text-white shadow-md"
                  style={{ backgroundColor: activeColor.primary }}
                >
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ADD MODAL */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm animate-in fade-in">
          <div className="w-full max-w-lg rounded-3xl border border-border bg-white p-6 shadow-2xl dark:bg-slate-900 animate-in zoom-in-95 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-border pb-4">
              <h3 className="font-bold text-base text-slate-900 dark:text-white">
                {t.crops.addField}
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
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Plot Name *</label>
                  <input
                    type="text"
                    required
                    value={formName}
                    onChange={e => setFormName(e.target.value)}
                    placeholder="Plot 4 - East Field"
                    className="w-full rounded-xl border border-border bg-slate-50 px-3 py-2 text-xs text-slate-800 dark:bg-slate-800 dark:text-slate-200"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Acreage</label>
                  <input
                    type="number"
                    step="0.5"
                    value={formAcres}
                    onChange={e => setFormAcres(parseFloat(e.target.value))}
                    className="w-full rounded-xl border border-border bg-slate-50 px-3 py-2 text-xs text-slate-800 dark:bg-slate-800 dark:text-slate-200"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Crop Type</label>
                <select
                  value={formCropType}
                  onChange={e => setFormCropType(e.target.value)}
                  className="w-full rounded-xl border border-border bg-slate-50 px-3 py-2 text-xs text-slate-800 dark:bg-slate-800 dark:text-slate-200"
                >
                  <option value="Lucerne / Alfalfa (Multi-Cut)">Lucerne / Alfalfa (Multi-Cut)</option>
                  <option value="Maize / Corn Silage (Pioneer 30Y87)">Maize / Corn Silage</option>
                  <option value="Rhodes Grass (Fine Cut Hay)">Rhodes Grass</option>
                  <option value="Berseem Clover (Winter Fodder)">Berseem Clover</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Sowing Date</label>
                  <input
                    type="date"
                    value={formSowingDate}
                    onChange={e => setFormSowingDate(e.target.value)}
                    className="w-full rounded-xl border border-border bg-slate-50 px-3 py-2 text-xs text-slate-800 dark:bg-slate-800 dark:text-slate-200"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Expected Harvest</label>
                  <input
                    type="date"
                    value={formHarvestDate}
                    onChange={e => setFormHarvestDate(e.target.value)}
                    className="w-full rounded-xl border border-border bg-slate-50 px-3 py-2 text-xs text-slate-800 dark:bg-slate-800 dark:text-slate-200"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Est. Yield (Tons)</label>
                  <input
                    type="number"
                    value={formEstYield}
                    onChange={e => setFormEstYield(parseFloat(e.target.value))}
                    className="w-full rounded-xl border border-border bg-slate-50 px-3 py-2 text-xs text-slate-800 dark:bg-slate-800 dark:text-slate-200"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Irrigation Schedule</label>
                  <input
                    type="text"
                    value={formIrrigation}
                    onChange={e => setFormIrrigation(e.target.value)}
                    placeholder="Weekly Canal"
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
                  className="rounded-xl px-5 py-2 font-bold text-white shadow-md"
                  style={{ backgroundColor: activeColor.primary }}
                >
                  Save Plot
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
