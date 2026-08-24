'use client';

import React, { useState, useMemo } from 'react';
import {
  UtensilsCrossed,
  Plus,
  Search,
  Eye,
  Edit2,
  Trash2,
  X,
  ChevronLeft,
  ChevronRight,
  Scale,
  Sparkles,
} from 'lucide-react';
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
  const { feedRations, addFeedRation, updateFeedRation, deleteFeedRation } = useData();

  // Grid view by default
  const [viewMode, setViewMode] = useState<ViewMode>('grid');
  const [searchQuery, setSearchQuery] = useState('');
  const [targetFilter, setTargetFilter] = useState<string>('all');
  const [dateFilter, setDateFilter] = useState<DateRangeFilter>({ preset: 'all' });

  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(15);

  // Modals
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [viewingRation, setViewingRation] = useState<FeedRation | null>(null);
  const [editingRation, setEditingRation] = useState<FeedRation | null>(null);

  // Form State
  const [formName, setFormName] = useState('');
  const [formGroup, setFormGroup] = useState('High Lactation (>30L)');
  const [formDm, setFormDm] = useState<number>(23.5);
  const [formSilage, setFormSilage] = useState<number>(25.0);
  const [formConc, setFormConc] = useState<number>(9.5);
  const [formGreen, setFormGreen] = useState<number>(18.0);
  const [formMinerals, setFormMinerals] = useState<number>(0.25);
  const [formCost, setFormCost] = useState<number>(685);
  const [formNotes, setFormNotes] = useState('');

  const filteredRations = useMemo(() => {
    return feedRations.filter(r => {
      const matchSearch =
        r.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        r.targetGroup.toLowerCase().includes(searchQuery.toLowerCase());
      const matchTarget = targetFilter === 'all' || r.targetGroup === targetFilter;
      return matchSearch && matchTarget;
    });
  }, [feedRations, searchQuery, targetFilter]);

  const totalPages = Math.ceil(filteredRations.length / pageSize) || 1;
  const paginatedRations = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return filteredRations.slice(start, start + pageSize);
  }, [filteredRations, currentPage, pageSize]);

  const exportColumns: ExportColumn[] = [
    { header: 'Ration Name', dataKey: 'name' },
    { header: 'Target Herd Group', dataKey: 'targetGroup' },
    { header: 'Dry Matter Intake (kg DM)', dataKey: 'dryMatterKg' },
    { header: 'Corn Silage (kg)', dataKey: 'silageKg' },
    { header: 'Concentrate Feed (kg)', dataKey: 'concentrateKg' },
    { header: 'Green Fodder (kg)', dataKey: 'greenFodderKg' },
    { header: 'Daily Cost / Head (PKR)', dataKey: 'dailyCostPerHead' },
  ];

  const handleOpenAdd = () => {
    setFormName('Summer TMR High Yield Formula');
    setFormGroup('High Lactation (>30L)');
    setFormDm(23.5);
    setFormSilage(25.0);
    setFormConc(9.5);
    setFormGreen(18.0);
    setFormMinerals(0.25);
    setFormCost(685);
    setFormNotes('');
    setIsAddModalOpen(true);
  };

  const handleOpenEdit = (ration: FeedRation) => {
    setEditingRation(ration);
    setFormName(ration.name);
    setFormGroup(ration.targetGroup);
    setFormDm(ration.dryMatterKg);
    setFormSilage(ration.silageKg);
    setFormConc(ration.concentrateKg);
    setFormGreen(ration.greenFodderKg);
    setFormMinerals(ration.mineralsKg || 0.25);
    setFormCost(ration.dailyCostPerHead);
    setFormNotes(ration.notes || '');
  };

  const handleSaveAdd = (e: React.FormEvent) => {
    e.preventDefault();
    addFeedRation({
      name: formName,
      targetGroup: formGroup,
      dryMatterKg: Number(formDm),
      silageKg: Number(formSilage),
      concentrateKg: Number(formConc),
      greenFodderKg: Number(formGreen),
      mineralsKg: Number(formMinerals),
      dailyCostPerHead: Number(formCost),
      notes: formNotes,
    });
    setIsAddModalOpen(false);
  };

  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingRation) return;

    updateFeedRation(editingRation.id, {
      name: formName,
      targetGroup: formGroup,
      dryMatterKg: Number(formDm),
      silageKg: Number(formSilage),
      concentrateKg: Number(formConc),
      greenFodderKg: Number(formGreen),
      mineralsKg: Number(formMinerals),
      dailyCostPerHead: Number(formCost),
      notes: formNotes,
    });

    setEditingRation(null);
    if (viewingRation?.id === editingRation.id) {
      setViewingRation({
        ...viewingRation,
        name: formName,
        targetGroup: formGroup,
        dryMatterKg: Number(formDm),
        silageKg: Number(formSilage),
        concentrateKg: Number(formConc),
        greenFodderKg: Number(formGreen),
        dailyCostPerHead: Number(formCost),
        notes: formNotes,
      });
    }
  };

  const handleDelete = (id: string) => {
    if (window.confirm('Delete this TMR feed ration formulation?')) {
      deleteFeedRation(id);
      if (viewingRation?.id === id) setViewingRation(null);
      if (editingRation?.id === id) setEditingRation(null);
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
              style={{ backgroundColor: activeColor.primary }}
            >
              <UtensilsCrossed className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white tracking-tight">
                {t.modules.feed}
              </h1>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Total Mixed Ration (TMR) builder, dry matter % and daily feed costs
              </p>
            </div>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex flex-wrap items-center gap-2">
          <ViewToggle mode={viewMode} onChange={setViewMode} />
          <DateRangePicker value={dateFilter} onChange={setDateFilter} />
          <ExportButtons
            title="Saeed Dairies - Total Mixed Ration (TMR) Feed Formulations"
            subtitle="Dry matter intake, corn silage, concentrate ratio and cost per head"
            filename="saeed_dairies_feed_rations"
            columns={exportColumns}
            data={filteredRations}
          />
          <button
            onClick={handleOpenAdd}
            className="flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold text-white shadow-md transition hover:opacity-95"
            style={{ backgroundColor: activeColor.primary }}
          >
            <Plus className="h-4 w-4" />
            <span>{t.feed.createRation}</span>
          </button>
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
          placeholder="Search ration name or target group..."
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
                  <th className="px-4 py-3">Ration Name</th>
                  <th className="px-4 py-3">Target Group</th>
                  <th className="px-4 py-3">Dry Matter</th>
                  <th className="px-4 py-3">Corn Silage</th>
                  <th className="px-4 py-3">Concentrate Feed</th>
                  <th className="px-4 py-3">Green Fodder</th>
                  <th className="px-4 py-3">Daily Cost / Head</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {paginatedRations.map(ration => (
                  <tr
                    key={ration.id}
                    onClick={() => setViewingRation(ration)}
                    className="cursor-pointer hover:bg-slate-50/80 dark:hover:bg-slate-800/50 transition"
                  >
                    <td className="px-4 py-3 font-bold text-slate-900 dark:text-white">
                      {ration.name}
                    </td>
                    <td className="px-4 py-3">
                      <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300">
                        {ration.targetGroup}
                      </span>
                    </td>
                    <td className="px-4 py-3 font-semibold">{ration.dryMatterKg} kg DM</td>
                    <td className="px-4 py-3">{ration.silageKg} kg</td>
                    <td className="px-4 py-3">{ration.concentrateKg} kg</td>
                    <td className="px-4 py-3">{ration.greenFodderKg} kg</td>
                    <td className="px-4 py-3 font-bold text-emerald-600">PKR {ration.dailyCostPerHead}</td>
                    <td className="px-4 py-3 text-right" onClick={e => e.stopPropagation()}>
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          onClick={() => setViewingRation(ration)}
                          title="View Details"
                          className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800"
                        >
                          <Eye className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => handleOpenEdit(ration)}
                          title="Edit Formulation"
                          className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-emerald-600 dark:hover:bg-slate-800"
                        >
                          <Edit2 className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(ration.id)}
                          title="Delete Ration"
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
            <div>Showing {paginatedRations.length} of {filteredRations.length} formulations</div>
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
          {paginatedRations.map(ration => (
            <div
              key={ration.id}
              onClick={() => setViewingRation(ration)}
              className="cursor-pointer rounded-2xl border border-border bg-white p-5 shadow-sm transition hover:shadow-md dark:bg-slate-900 card-hover-glow flex flex-col justify-between"
            >
              <div>
                <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[10px] font-bold text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300">
                  {ration.targetGroup}
                </span>
                <h3 className="mt-2 text-base font-bold text-slate-900 dark:text-white">
                  {ration.name}
                </h3>
                <div className="mt-3 rounded-xl bg-slate-50 p-2.5 text-xs dark:bg-slate-800/60 space-y-1">
                  <div className="flex justify-between">
                    <span className="text-slate-400">Dry Matter:</span>
                    <span className="font-bold">{ration.dryMatterKg} kg DM</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Corn Silage:</span>
                    <span>{ration.silageKg} kg</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Concentrate:</span>
                    <span>{ration.concentrateKg} kg</span>
                  </div>
                </div>
              </div>

              <div className="mt-4 flex items-center justify-between border-t border-border pt-3 text-[11px]" onClick={e => e.stopPropagation()}>
                <span className="font-bold text-emerald-600">PKR {ration.dailyCostPerHead}/head</span>
                <div className="flex items-center gap-2">
                  <button onClick={() => handleOpenEdit(ration)} className="text-emerald-600 hover:underline font-semibold">
                    Edit
                  </button>
                  <button onClick={() => handleDelete(ration.id)} className="text-rose-500 hover:text-rose-700">
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* FULL DETAILS VIEW MODAL */}
      {viewingRation && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm animate-in fade-in">
          <div className="w-full max-w-xl rounded-3xl border border-border bg-white p-6 shadow-2xl dark:bg-slate-900 animate-in zoom-in-95 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-border pb-4">
              <div>
                <h3 className="font-black text-lg text-slate-900 dark:text-white">
                  {viewingRation.name}
                </h3>
                <p className="text-xs text-slate-500">Target Group: {viewingRation.targetGroup}</p>
              </div>
              <button
                onClick={() => setViewingRation(null)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-5 grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs">
              <div className="rounded-xl bg-slate-50 p-3 dark:bg-slate-800">
                <span className="text-slate-400 text-[10px] uppercase font-bold">Daily Cost / Head</span>
                <p className="font-bold text-lg text-emerald-600 mt-0.5">PKR {viewingRation.dailyCostPerHead}</p>
              </div>
              <div className="rounded-xl bg-slate-50 p-3 dark:bg-slate-800">
                <span className="text-slate-400 text-[10px] uppercase font-bold">Dry Matter Intake</span>
                <p className="font-bold text-sm text-slate-900 dark:text-white mt-0.5">{viewingRation.dryMatterKg} kg DM</p>
              </div>
              <div className="rounded-xl bg-slate-50 p-3 dark:bg-slate-800">
                <span className="text-slate-400 text-[10px] uppercase font-bold">Corn Silage</span>
                <p className="font-bold text-sm text-slate-900 dark:text-white mt-0.5">{viewingRation.silageKg} kg</p>
              </div>
              <div className="rounded-xl bg-slate-50 p-3 dark:bg-slate-800">
                <span className="text-slate-400 text-[10px] uppercase font-bold">Wanda Concentrate</span>
                <p className="font-bold text-sm text-slate-900 dark:text-white mt-0.5">{viewingRation.concentrateKg} kg</p>
              </div>
              <div className="rounded-xl bg-slate-50 p-3 dark:bg-slate-800">
                <span className="text-slate-400 text-[10px] uppercase font-bold">Green Fodder</span>
                <p className="font-bold text-sm text-slate-900 dark:text-white mt-0.5">{viewingRation.greenFodderKg} kg</p>
              </div>
              <div className="rounded-xl bg-slate-50 p-3 dark:bg-slate-800">
                <span className="text-slate-400 text-[10px] uppercase font-bold">Minerals Premix</span>
                <p className="font-bold text-sm text-slate-900 dark:text-white mt-0.5">{viewingRation.mineralsKg || 0.25} kg</p>
              </div>
            </div>

            {viewingRation.notes && (
              <div className="mt-4 rounded-xl border border-border p-3 text-xs text-slate-600 dark:text-slate-300">
                <span className="font-bold">Nutritionist Notes:</span> {viewingRation.notes}
              </div>
            )}

            <div className="mt-6 flex justify-end gap-2 border-t border-border pt-4">
              <button
                onClick={() => handleOpenEdit(viewingRation)}
                className="flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold text-white shadow-sm"
                style={{ backgroundColor: activeColor.primary }}
              >
                <Edit2 className="h-3.5 w-3.5" />
                <span>Edit Formulation</span>
              </button>
              <button
                onClick={() => setViewingRation(null)}
                className="rounded-xl border border-border px-4 py-2 text-xs font-semibold text-slate-600 dark:text-slate-300"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* EDIT MODAL */}
      {editingRation && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm animate-in fade-in">
          <div className="w-full max-w-lg rounded-3xl border border-border bg-white p-6 shadow-2xl dark:bg-slate-900 animate-in zoom-in-95 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-border pb-4">
              <h3 className="font-bold text-base text-slate-900 dark:text-white">
                Edit TMR Ration ({editingRation.name})
              </h3>
              <button
                onClick={() => setEditingRation(null)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSaveEdit} className="mt-4 space-y-3.5 text-xs">
              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Ration Name *</label>
                <input
                  type="text"
                  required
                  value={formName}
                  onChange={e => setFormName(e.target.value)}
                  className="w-full rounded-xl border border-border bg-slate-50 px-3 py-2 text-xs text-slate-800 dark:bg-slate-800 dark:text-slate-200"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Target Group</label>
                  <input
                    type="text"
                    value={formGroup}
                    onChange={e => setFormGroup(e.target.value)}
                    className="w-full rounded-xl border border-border bg-slate-50 px-3 py-2 text-xs text-slate-800 dark:bg-slate-800 dark:text-slate-200"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Daily Cost / Head (PKR)</label>
                  <input
                    type="number"
                    value={formCost}
                    onChange={e => setFormCost(parseFloat(e.target.value))}
                    className="w-full rounded-xl border border-border bg-slate-50 px-3 py-2 text-xs text-slate-800 dark:bg-slate-800 dark:text-slate-200"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Dry Matter (kg)</label>
                  <input
                    type="number"
                    step="0.1"
                    value={formDm}
                    onChange={e => setFormDm(parseFloat(e.target.value))}
                    className="w-full rounded-xl border border-border bg-slate-50 px-3 py-2 text-xs text-slate-800 dark:bg-slate-800 dark:text-slate-200"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Corn Silage (kg)</label>
                  <input
                    type="number"
                    step="0.5"
                    value={formSilage}
                    onChange={e => setFormSilage(parseFloat(e.target.value))}
                    className="w-full rounded-xl border border-border bg-slate-50 px-3 py-2 text-xs text-slate-800 dark:bg-slate-800 dark:text-slate-200"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Concentrate (kg)</label>
                  <input
                    type="number"
                    step="0.5"
                    value={formConc}
                    onChange={e => setFormConc(parseFloat(e.target.value))}
                    className="w-full rounded-xl border border-border bg-slate-50 px-3 py-2 text-xs text-slate-800 dark:bg-slate-800 dark:text-slate-200"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 border-t border-border pt-4">
                <button
                  type="button"
                  onClick={() => setEditingRation(null)}
                  className="rounded-xl border border-border px-4 py-2 font-semibold text-slate-600 dark:text-slate-300"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-xl px-5 py-2 font-bold text-white shadow-md"
                  style={{ backgroundColor: activeColor.primary }}
                >
                  Save Formulation
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* CREATE MODAL */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm animate-in fade-in">
          <div className="w-full max-w-lg rounded-3xl border border-border bg-white p-6 shadow-2xl dark:bg-slate-900 animate-in zoom-in-95 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-border pb-4">
              <h3 className="font-bold text-base text-slate-900 dark:text-white">
                {t.feed.createRation}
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
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Ration Name *</label>
                <input
                  type="text"
                  required
                  value={formName}
                  onChange={e => setFormName(e.target.value)}
                  placeholder="e.g. Summer TMR Lactation Mix"
                  className="w-full rounded-xl border border-border bg-slate-50 px-3 py-2 text-xs text-slate-800 dark:bg-slate-800 dark:text-slate-200"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Target Herd Group</label>
                  <input
                    type="text"
                    value={formGroup}
                    onChange={e => setFormGroup(e.target.value)}
                    placeholder="High Yielders / Dry"
                    className="w-full rounded-xl border border-border bg-slate-50 px-3 py-2 text-xs text-slate-800 dark:bg-slate-800 dark:text-slate-200"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Daily Cost / Head (PKR)</label>
                  <input
                    type="number"
                    value={formCost}
                    onChange={e => setFormCost(parseFloat(e.target.value))}
                    className="w-full rounded-xl border border-border bg-slate-50 px-3 py-2 text-xs text-slate-800 dark:bg-slate-800 dark:text-slate-200"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Dry Matter (kg)</label>
                  <input
                    type="number"
                    step="0.1"
                    value={formDm}
                    onChange={e => setFormDm(parseFloat(e.target.value))}
                    className="w-full rounded-xl border border-border bg-slate-50 px-3 py-2 text-xs text-slate-800 dark:bg-slate-800 dark:text-slate-200"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Silage (kg)</label>
                  <input
                    type="number"
                    step="0.5"
                    value={formSilage}
                    onChange={e => setFormSilage(parseFloat(e.target.value))}
                    className="w-full rounded-xl border border-border bg-slate-50 px-3 py-2 text-xs text-slate-800 dark:bg-slate-800 dark:text-slate-200"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Concentrate (kg)</label>
                  <input
                    type="number"
                    step="0.5"
                    value={formConc}
                    onChange={e => setFormConc(parseFloat(e.target.value))}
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
                  Save Formulation
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
