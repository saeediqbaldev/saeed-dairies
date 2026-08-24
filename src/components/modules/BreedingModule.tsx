'use client';

import React, { useState, useMemo } from 'react';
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
} from 'lucide-react';
import { useI18n } from '@/lib/i18n/context';
import { useTheme } from '@/lib/theme/context';
import { useData } from '@/lib/data/context';
import { BreedingRecord, BreedingEventType, DateRangeFilter } from '@/lib/types';
import { ViewToggle, ViewMode } from '../common/ViewToggle';
import { DateRangePicker } from '../common/DateRangePicker';
import { ExportButtons } from '../common/ExportButtons';
import { ExportColumn } from '@/lib/export';

export function BreedingModule() {
  const { t } = useI18n();
  const { activeColor } = useTheme();
  const { breedingRecords, animals, addBreedingRecord, updateBreedingRecord, deleteBreedingRecord } = useData();

  // List view by default
  const [viewMode, setViewMode] = useState<ViewMode>('list');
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

  // Form State
  const [formAnimalId, setFormAnimalId] = useState(animals[0]?.id || '');
  const [formType, setFormType] = useState<BreedingEventType>('Artificial_Insemination');
  const [formSire, setFormSire] = useState('Semex Goldwyn (HF-9902)');
  const [formStraw, setFormStraw] = useState('CAN-9902-SX');
  const [formTech, setFormTech] = useState('Dr. Tariq Mehmood');
  const [formCalvingDate, setFormCalvingDate] = useState('');
  const [formPdStatus, setFormPdStatus] = useState('Confirmed_Pregnant');
  const [formNotes, setFormNotes] = useState('');

  const filteredRecords = useMemo(() => {
    return breedingRecords.filter(r => {
      const matchSearch =
        r.animalTag.toLowerCase().includes(searchQuery.toLowerCase()) ||
        r.sireDetails.toLowerCase().includes(searchQuery.toLowerCase()) ||
        r.technicianName.toLowerCase().includes(searchQuery.toLowerCase());
      const matchEvent = eventFilter === 'all' || r.eventType === eventFilter;
      return matchSearch && matchEvent;
    });
  }, [breedingRecords, searchQuery, eventFilter]);

  const totalPages = Math.ceil(filteredRecords.length / pageSize) || 1;
  const paginatedRecords = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return filteredRecords.slice(start, start + pageSize);
  }, [filteredRecords, currentPage, pageSize]);

  const exportColumns: ExportColumn[] = [
    { header: 'Event Date', dataKey: 'eventDate' },
    { header: 'Tag #', dataKey: 'animalTag' },
    { header: 'Event Type', dataKey: 'eventType' },
    { header: 'Sire / Semen Bull', dataKey: 'sireDetails' },
    { header: 'Semen Straw Code', dataKey: 'strawCode' },
    { header: 'AI Technician', dataKey: 'technicianName' },
    { header: 'Expected Calving', dataKey: 'expectedCalvingDate' },
    { header: 'PD Pregnancy Status', dataKey: 'pregnancyStatus' },
  ];

  const handleOpenAdd = () => {
    setFormAnimalId(animals[0]?.id || '');
    setFormType('Artificial_Insemination');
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
    setFormSire(rec.sireDetails);
    setFormStraw(rec.strawCode || '');
    setFormTech(rec.technicianName);
    setFormCalvingDate(rec.expectedCalvingDate || '');
    setFormPdStatus(rec.pregnancyStatus || 'Confirmed_Pregnant');
    setFormNotes(rec.notes || '');
  };

  const handleSaveAdd = (e: React.FormEvent) => {
    e.preventDefault();
    const selAnimal = animals.find(a => a.id === formAnimalId);
    if (!selAnimal) return;

    addBreedingRecord({
      animalId: selAnimal.id,
      animalTag: selAnimal.tagNumber,
      eventType: formType,
      eventDate: new Date().toISOString().slice(0, 10),
      sireDetails: formSire,
      strawCode: formStraw,
      technicianName: formTech,
      expectedCalvingDate: formCalvingDate,
      pregnancyStatus: formPdStatus,
      notes: formNotes,
    });
    setIsAddModalOpen(false);
  };

  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingRecord) return;

    updateBreedingRecord(editingRecord.id, {
      eventType: formType,
      sireDetails: formSire,
      strawCode: formStraw,
      technicianName: formTech,
      expectedCalvingDate: formCalvingDate,
      pregnancyStatus: formPdStatus,
      notes: formNotes,
    });

    setEditingRecord(null);
    if (viewingRecord?.id === editingRecord.id) {
      setViewingRecord({
        ...viewingRecord,
        eventType: formType,
        sireDetails: formSire,
        strawCode: formStraw,
        technicianName: formTech,
        expectedCalvingDate: formCalvingDate,
        pregnancyStatus: formPdStatus,
        notes: formNotes,
      });
    }
  };

  const handleDelete = (id: string) => {
    if (window.confirm('Delete this breeding event record?')) {
      deleteBreedingRecord(id);
      if (viewingRecord?.id === id) setViewingRecord(null);
      if (editingRecord?.id === id) setEditingRecord(null);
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
              <Dna className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white tracking-tight">
                {t.modules.breeding}
              </h1>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Heat cycle logs, AI semen straw tracking, and expected calving countdowns
              </p>
            </div>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex flex-wrap items-center gap-2">
          <ViewToggle mode={viewMode} onChange={setViewMode} />
          <DateRangePicker value={dateFilter} onChange={setDateFilter} />
          <ExportButtons
            title="Saeed Dairies - Breeding & Calving Master Register"
            subtitle="Artificial insemination logs, sire genetics, straw batch codes and expected calving dates"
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
            <span>{t.breeding.recordHeat}</span>
          </button>
        </div>
      </div>

      {/* Filter & Search */}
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
            placeholder="Search by animal tag, sire name, or AI technician..."
            className="w-full rounded-xl border border-border bg-slate-50 py-2 pl-9 pr-3 text-xs text-slate-800 dark:bg-slate-800 dark:text-slate-200"
          />
        </div>

        <div>
          <select
            value={eventFilter}
            onChange={e => {
              setEventFilter(e.target.value);
              setCurrentPage(1);
            }}
            className="w-full rounded-xl border border-border bg-slate-50 px-3 py-2 text-xs font-medium text-slate-800 dark:bg-slate-800 dark:text-slate-200"
          >
            <option value="all">All Breeding Events</option>
            <option value="Artificial_Insemination">Artificial Insemination (AI)</option>
            <option value="Heat_Observed">Heat Observed</option>
            <option value="Pregnancy_Check">Pregnancy Check (PD)</option>
            <option value="Calving">Calving Event</option>
          </select>
        </div>
      </div>

      {/* Main Content: LIST VIEW (Default) */}
      {viewMode === 'list' ? (
        <div className="overflow-hidden rounded-2xl border border-border bg-white shadow-sm dark:bg-slate-900">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-600 dark:text-slate-300">
              <thead className="border-b border-border bg-slate-50 text-[11px] font-bold text-slate-700 uppercase tracking-wider dark:bg-slate-800 dark:text-slate-300">
                <tr>
                  <th className="px-4 py-3">Event Date</th>
                  <th className="px-4 py-3">Animal Tag</th>
                  <th className="px-4 py-3">Event Type</th>
                  <th className="px-4 py-3">Sire / Semen Bull</th>
                  <th className="px-4 py-3">Straw Code</th>
                  <th className="px-4 py-3">Technician</th>
                  <th className="px-4 py-3">Expected Calving</th>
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
                    <td className="px-4 py-3 font-mono text-slate-500">{rec.eventDate}</td>
                    <td className="px-4 py-3 font-mono font-bold text-slate-900 dark:text-white">
                      {rec.animalTag}
                    </td>
                    <td className="px-4 py-3">
                      <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-bold dark:bg-slate-800">
                        {rec.eventType.replace(/_/g, ' ')}
                      </span>
                    </td>
                    <td className="px-4 py-3 font-semibold text-slate-800 dark:text-slate-200">
                      {rec.sireDetails}
                    </td>
                    <td className="px-4 py-3 font-mono text-slate-400">{rec.strawCode || '—'}</td>
                    <td className="px-4 py-3">{rec.technicianName}</td>
                    <td className="px-4 py-3 font-mono font-bold text-purple-600">
                      {rec.expectedCalvingDate || '—'}
                    </td>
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
                          title="Edit Record"
                          className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-emerald-600 dark:hover:bg-slate-800"
                        >
                          <Edit2 className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(rec.id)}
                          title="Delete Record"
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
            <div>Showing {paginatedRecords.length} of {filteredRecords.length} breeding records</div>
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
                    {rec.eventType.replace(/_/g, ' ')}
                  </span>
                </div>
                <h3 className="mt-2 text-base font-bold text-slate-900 dark:text-white">
                  {rec.sireDetails}
                </h3>
                <p className="text-xs text-slate-400">Straw: {rec.strawCode || 'LN2 Unit'}</p>

                {rec.expectedCalvingDate && (
                  <div className="mt-3 rounded-xl bg-purple-50 p-2.5 text-xs dark:bg-purple-950/40">
                    <span className="text-[10px] font-bold text-purple-700 dark:text-purple-300">Expected Calving Date:</span>
                    <p className="font-mono font-bold text-purple-900 dark:text-purple-100">{rec.expectedCalvingDate}</p>
                  </div>
                )}
              </div>

              <div className="mt-4 flex items-center justify-between border-t border-border pt-3 text-[11px] text-slate-400" onClick={e => e.stopPropagation()}>
                <span>Tech: {rec.technicianName}</span>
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
                  Breeding Record: {viewingRecord.animalTag}
                </h3>
                <p className="text-xs text-slate-500">{viewingRecord.eventType.replace(/_/g, ' ')} • {viewingRecord.eventDate}</p>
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
                <p className="font-bold text-sm text-slate-900 dark:text-white mt-0.5">{viewingRecord.sireDetails}</p>
              </div>
              <div className="rounded-xl bg-slate-50 p-3 dark:bg-slate-800">
                <span className="text-slate-400 text-[10px] uppercase font-bold">Semen Straw Code</span>
                <p className="font-mono font-bold text-sm text-slate-900 dark:text-white mt-0.5">{viewingRecord.strawCode || 'None'}</p>
              </div>
              <div className="rounded-xl bg-slate-50 p-3 dark:bg-slate-800">
                <span className="text-slate-400 text-[10px] uppercase font-bold">Expected Calving Date</span>
                <p className="font-mono font-bold text-sm text-purple-600 mt-0.5">{viewingRecord.expectedCalvingDate || 'Not set'}</p>
              </div>
              <div className="rounded-xl bg-slate-50 p-3 dark:bg-slate-800">
                <span className="text-slate-400 text-[10px] uppercase font-bold">AI Inseminator</span>
                <p className="font-semibold text-slate-900 dark:text-white mt-0.5">{viewingRecord.technicianName}</p>
              </div>
            </div>

            {viewingRecord.notes && (
              <div className="mt-4 rounded-xl border border-border p-3 text-xs text-slate-600 dark:text-slate-300">
                <span className="font-bold">Genetics Notes:</span> {viewingRecord.notes}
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
                Edit Breeding Record ({editingRecord.animalTag})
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
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Event Type</label>
                  <select
                    value={formType}
                    onChange={e => setFormType(e.target.value as BreedingEventType)}
                    className="w-full rounded-xl border border-border bg-slate-50 px-3 py-2 text-xs text-slate-800 dark:bg-slate-800 dark:text-slate-200"
                  >
                    <option value="Artificial_Insemination">Artificial Insemination</option>
                    <option value="Heat_Observed">Heat Observed</option>
                    <option value="Pregnancy_Check">Pregnancy Check</option>
                    <option value="Calving">Calving Event</option>
                  </select>
                </div>
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Sire / Bull *</label>
                  <input
                    type="text"
                    required
                    value={formSire}
                    onChange={e => setFormSire(e.target.value)}
                    className="w-full rounded-xl border border-border bg-slate-50 px-3 py-2 text-xs text-slate-800 dark:bg-slate-800 dark:text-slate-200"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Semen Straw Code</label>
                  <input
                    type="text"
                    value={formStraw}
                    onChange={e => setFormStraw(e.target.value)}
                    className="w-full rounded-xl border border-border bg-slate-50 px-3 py-2 text-xs text-slate-800 dark:bg-slate-800 dark:text-slate-200"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Expected Calving</label>
                  <input
                    type="date"
                    value={formCalvingDate}
                    onChange={e => setFormCalvingDate(e.target.value)}
                    className="w-full rounded-xl border border-border bg-slate-50 px-3 py-2 text-xs text-slate-800 dark:bg-slate-800 dark:text-slate-200"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">AI Technician</label>
                <input
                  type="text"
                  value={formTech}
                  onChange={e => setFormTech(e.target.value)}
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
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ADD RECORD MODAL */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm animate-in fade-in">
          <div className="w-full max-w-lg rounded-3xl border border-border bg-white p-6 shadow-2xl dark:bg-slate-900 animate-in zoom-in-95 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-border pb-4">
              <h3 className="font-bold text-base text-slate-900 dark:text-white">
                {t.breeding.recordHeat}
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
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Select Animal *</label>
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
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Event Type</label>
                  <select
                    value={formType}
                    onChange={e => setFormType(e.target.value as BreedingEventType)}
                    className="w-full rounded-xl border border-border bg-slate-50 px-3 py-2 text-xs text-slate-800 dark:bg-slate-800 dark:text-slate-200"
                  >
                    <option value="Artificial_Insemination">Artificial Insemination</option>
                    <option value="Heat_Observed">Heat Observed</option>
                    <option value="Pregnancy_Check">Pregnancy Check</option>
                    <option value="Calving">Calving Event</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Sire / Bull *</label>
                  <input
                    type="text"
                    required
                    value={formSire}
                    onChange={e => setFormSire(e.target.value)}
                    placeholder="e.g. Sahiwal Champion 101"
                    className="w-full rounded-xl border border-border bg-slate-50 px-3 py-2 text-xs text-slate-800 dark:bg-slate-800 dark:text-slate-200"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Straw Code</label>
                  <input
                    type="text"
                    value={formStraw}
                    onChange={e => setFormStraw(e.target.value)}
                    placeholder="e.g. CAN-9902"
                    className="w-full rounded-xl border border-border bg-slate-50 px-3 py-2 text-xs text-slate-800 dark:bg-slate-800 dark:text-slate-200"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Expected Calving</label>
                  <input
                    type="date"
                    value={formCalvingDate}
                    onChange={e => setFormCalvingDate(e.target.value)}
                    className="w-full rounded-xl border border-border bg-slate-50 px-3 py-2 text-xs text-slate-800 dark:bg-slate-800 dark:text-slate-200"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Technician</label>
                  <input
                    type="text"
                    value={formTech}
                    onChange={e => setFormTech(e.target.value)}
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
                  Save Breeding Record
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
