'use client';

import React, { useState } from 'react';
import {
  Dna,
  Plus,
  Search,
  Calendar,
  Sparkles,
  Heart,
  Baby,
  Clock,
  Trash2,
  X,
  Award,
} from 'lucide-react';
import { useI18n } from '@/lib/i18n/context';
import { useTheme } from '@/lib/theme/context';
import { useData } from '@/lib/data/context';
import { BreedingRecord, BreedingEventType, PDStatus, DateRangeFilter } from '@/lib/types';
import { ViewToggle, ViewMode } from '../common/ViewToggle';
import { DateRangePicker } from '../common/DateRangePicker';
import { ExportButtons } from '../common/ExportButtons';
import { ExportColumn } from '@/lib/export';

export function BreedingModule() {
  const { t } = useI18n();
  const { activeColor } = useTheme();
  const { breedingRecords, animals, addBreedingRecord, deleteBreedingRecord } = useData();

  const [viewMode, setViewMode] = useState<ViewMode>('grid');
  const [searchQuery, setSearchQuery] = useState('');
  const [eventFilter, setEventFilter] = useState<string>('all');
  const [pdFilter, setPdFilter] = useState<string>('all');
  const [dateFilter, setDateFilter] = useState<DateRangeFilter>({ preset: 'all' });
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);

  // Form State
  const [formAnimalId, setFormAnimalId] = useState(animals[0]?.id || '');
  const [formEventType, setFormEventType] = useState<BreedingEventType>('Insemination');
  const [formSire, setFormSire] = useState('SAH-PRIZE-04');
  const [formSemenBatch, setFormSemenBatch] = useState('PK-SAH-ELITE-77');
  const [formInseminator, setFormInseminator] = useState('Dr. Tariq Mehmood');
  const [formPdStatus, setFormPdStatus] = useState<PDStatus>('Confirmed_Pregnant');
  const [formEcd, setFormEcd] = useState('2026-11-20');
  const [formCalfTag, setFormCalfTag] = useState('');
  const [formNotes, setFormNotes] = useState('');

  const filteredRecords = breedingRecords.filter(r => {
    const matchSearch =
      r.animalTag.toLowerCase().includes(searchQuery.toLowerCase()) ||
      r.sireTag?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      r.inseminator?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      r.notes?.toLowerCase().includes(searchQuery.toLowerCase());

    const matchEvent = eventFilter === 'all' || r.eventType === eventFilter;
    const matchPd = pdFilter === 'all' || r.pdStatus === pdFilter;

    return matchSearch && matchEvent && matchPd;
  });

  const exportColumns: ExportColumn[] = [
    { header: 'Date', dataKey: 'eventDate' },
    { header: 'Animal Tag', dataKey: 'animalTag' },
    { header: 'Event Type', dataKey: 'eventType' },
    { header: 'Sire Straw ID', dataKey: 'sireTag' },
    { header: 'Semen Batch', dataKey: 'semenBatch' },
    { header: 'AI Specialist', dataKey: 'inseminator' },
    { header: 'PD Status', dataKey: 'pdStatus' },
    { header: 'Expected Calving', dataKey: 'expectedCalvingDate' },
    { header: 'Notes', dataKey: 'notes' },
  ];

  const handleSaveBreeding = (e: React.FormEvent) => {
    e.preventDefault();
    const selAnimal = animals.find(a => a.id === formAnimalId);
    if (!selAnimal) return;

    addBreedingRecord({
      animalId: selAnimal.id,
      animalTag: selAnimal.tagNumber,
      eventType: formEventType,
      eventDate: new Date().toISOString().slice(0, 10),
      sireTag: formSire,
      semenBatch: formSemenBatch,
      inseminator: formInseminator,
      pdStatus: formEventType === 'Insemination' ? formPdStatus : undefined,
      expectedCalvingDate: formEventType === 'Insemination' ? formEcd : undefined,
      calfTag: formCalfTag,
      notes: formNotes,
    });

    setIsAddModalOpen(false);
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <div
              className="flex h-9 w-9 items-center justify-center rounded-xl text-white shadow-sm"
              style={{ backgroundColor: '#8B5CF6' }}
            >
              <Dna className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white">
                {t.modules.breeding}
              </h1>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {t.modules.breedingDesc}
              </p>
            </div>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex flex-wrap items-center gap-2">
          <ViewToggle mode={viewMode} onChange={setViewMode} />
          <DateRangePicker value={dateFilter} onChange={setDateFilter} />
          <ExportButtons
            title="Saeed Dairies - Herd Breeding & Genetics Record"
            subtitle="Heat cycles, Artificial Insemination records, PD checks and calving log"
            filename="saeed_dairies_breeding_records"
            columns={exportColumns}
            data={filteredRecords}
          />
          <button
            onClick={() => setIsAddModalOpen(true)}
            className="flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold text-white shadow-md transition hover:opacity-95"
            style={{ backgroundColor: activeColor.primary }}
          >
            <Plus className="h-4 w-4" />
            <span>{t.breeding.recordBreeding}</span>
          </button>
        </div>
      </div>

      {/* 3 Metric Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-border bg-white p-4 shadow-sm dark:bg-slate-900">
          <span className="text-[11px] font-bold text-slate-400 uppercase">Confirmed Gestating</span>
          <h3 className="mt-1 text-2xl font-black text-purple-600 dark:text-purple-400">
            {breedingRecords.filter(b => b.pdStatus === 'Confirmed_Pregnant').length}{' '}
            <span className="text-sm font-semibold text-slate-400">Pregnant Cows</span>
          </h3>
          <p className="mt-1 text-xs text-emerald-600 font-medium">92% First Service Conception Rate</p>
        </div>

        <div className="rounded-2xl border border-border bg-white p-4 shadow-sm dark:bg-slate-900">
          <span className="text-[11px] font-bold text-slate-400 uppercase">Calving Due This Month</span>
          <h3 className="mt-1 text-2xl font-black text-slate-900 dark:text-white">
            2 <span className="text-sm font-semibold text-slate-400">Cows Due</span>
          </h3>
          <p className="mt-1 text-xs text-amber-500 font-medium">SD-104 due in ~5 days (Aug 29)</p>
        </div>

        <div className="rounded-2xl border border-border bg-white p-4 shadow-sm dark:bg-slate-900">
          <span className="text-[11px] font-bold text-slate-400 uppercase">Genetics Semen Bank</span>
          <h3 className="mt-1 text-2xl font-black text-sky-600 dark:text-sky-400">
            42 <span className="text-sm font-semibold text-slate-400">Straws LN2</span>
          </h3>
          <p className="mt-1 text-xs text-slate-500 font-medium">Sahiwal Pure & Semex HF Strains</p>
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="grid grid-cols-1 gap-3 rounded-2xl border border-border bg-white p-3 shadow-sm dark:bg-slate-900 sm:grid-cols-4">
        <div className="relative sm:col-span-2">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            placeholder="Search by animal tag, sire, inseminator, or notes..."
            className="w-full rounded-xl border border-border bg-slate-50 py-2 pl-9 pr-3 text-xs dark:bg-slate-800 text-slate-800 dark:text-slate-200"
          />
        </div>

        <div>
          <select
            value={eventFilter}
            onChange={e => setEventFilter(e.target.value)}
            className="w-full rounded-xl border border-border bg-slate-50 px-3 py-2 text-xs font-medium dark:bg-slate-800 text-slate-800 dark:text-slate-200"
          >
            <option value="all">All Events</option>
            <option value="Insemination">Insemination (AI)</option>
            <option value="Heat">Heat Observed</option>
            <option value="PregnancyCheck">Pregnancy Check (PD)</option>
            <option value="Calving">Calving Recorded</option>
          </select>
        </div>

        <div>
          <select
            value={pdFilter}
            onChange={e => setPdFilter(e.target.value)}
            className="w-full rounded-xl border border-border bg-slate-50 px-3 py-2 text-xs font-medium dark:bg-slate-800 text-slate-800 dark:text-slate-200"
          >
            <option value="all">All PD Statuses</option>
            <option value="Confirmed_Pregnant">Confirmed Pregnant</option>
            <option value="Pending">Pending Check</option>
            <option value="Not_Pregnant">Open / Not Pregnant</option>
          </select>
        </div>
      </div>

      {/* Main View: Grid vs List */}
      {viewMode === 'grid' ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3">
          {filteredRecords.map(record => (
            <div
              key={record.id}
              className="rounded-3xl border border-border bg-white p-5 shadow-sm transition hover:shadow-md dark:bg-slate-900 card-hover-glow"
            >
              <div className="flex items-center justify-between">
                <span className="rounded-full bg-purple-50 px-2.5 py-1 text-xs font-bold text-purple-700 dark:bg-purple-950/60 dark:text-purple-300">
                  {record.animalTag}
                </span>
                <span
                  className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                    record.pdStatus === 'Confirmed_Pregnant'
                      ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300'
                      : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300'
                  }`}
                >
                  {record.eventType}
                </span>
              </div>

              <div className="mt-3">
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  {record.sireTag ? `Sire: ${record.sireTag}` : record.eventType}
                </h3>
                <p className="text-xs text-slate-400 font-mono">
                  Batch: {record.semenBatch || 'Natural Service'}
                </p>
              </div>

              <div className="mt-3 space-y-1.5 rounded-xl bg-slate-50 p-3 text-xs dark:bg-slate-800/60">
                <p className="text-slate-600 dark:text-slate-300">
                  <span className="font-semibold text-slate-400">AI Inseminator:</span> {record.inseminator || 'Dr. Tariq'}
                </p>
                {record.pdStatus && (
                  <p className="text-slate-600 dark:text-slate-300">
                    <span className="font-semibold text-slate-400">PD Status:</span>{' '}
                    <span className="font-bold text-emerald-600">{record.pdStatus.replace('_', ' ')}</span>
                  </p>
                )}
                {record.expectedCalvingDate && (
                  <p className="text-slate-600 dark:text-slate-300">
                    <span className="font-semibold text-slate-400">Expected Calving:</span>{' '}
                    <span className="font-bold text-purple-600">{record.expectedCalvingDate}</span>
                  </p>
                )}
                {record.calfTag && (
                  <p className="text-slate-600 dark:text-slate-300">
                    <span className="font-semibold text-slate-400">Offspring Tag:</span> {record.calfTag}
                  </p>
                )}
              </div>

              {record.notes && (
                <p className="mt-2.5 text-[11px] text-slate-500 dark:text-slate-400 line-clamp-2">
                  {record.notes}
                </p>
              )}

              <div className="mt-4 flex items-center justify-between border-t border-border pt-3 text-[10px] text-slate-400">
                <span>{record.eventDate}</span>
                <button
                  onClick={() => deleteBreedingRecord(record.id)}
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
                  <th className="px-4 py-3.5">Event Date</th>
                  <th className="px-4 py-3.5">Animal Tag</th>
                  <th className="px-4 py-3.5">Event Type</th>
                  <th className="px-4 py-3.5">Sire Straw</th>
                  <th className="px-4 py-3.5">Inseminator</th>
                  <th className="px-4 py-3.5">PD Diagnosis</th>
                  <th className="px-4 py-3.5">Expected Calving</th>
                  <th className="px-4 py-3.5">Notes</th>
                  <th className="px-4 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {filteredRecords.map(record => (
                  <tr key={record.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/50 transition">
                    <td className="px-4 py-3 font-mono">{record.eventDate}</td>
                    <td className="px-4 py-3 font-bold text-slate-900 dark:text-white">
                      {record.animalTag}
                    </td>
                    <td className="px-4 py-3">{record.eventType}</td>
                    <td className="px-4 py-3 font-semibold">{record.sireTag || '-'}</td>
                    <td className="px-4 py-3">{record.inseminator || '-'}</td>
                    <td className="px-4 py-3">
                      {record.pdStatus ? (
                        <span className="rounded bg-emerald-100 px-2 py-0.5 font-bold text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300">
                          {record.pdStatus.replace('_', ' ')}
                        </span>
                      ) : (
                        '-'
                      )}
                    </td>
                    <td className="px-4 py-3 font-bold text-purple-600">
                      {record.expectedCalvingDate || '-'}
                    </td>
                    <td className="px-4 py-3 text-[11px] text-slate-500 max-w-xs truncate">
                      {record.notes || '-'}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button
                        onClick={() => deleteBreedingRecord(record.id)}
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

      {/* Add Breeding Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm animate-in fade-in">
          <div className="w-full max-w-lg rounded-3xl border border-border bg-white p-6 shadow-2xl dark:bg-slate-900 animate-in zoom-in-95 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-border pb-4">
              <h3 className="font-bold text-lg text-slate-900 dark:text-white">
                {t.breeding.recordBreeding}
              </h3>
              <button
                onClick={() => setIsAddModalOpen(false)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSaveBreeding} className="mt-5 space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Select Cow / Dam *
                  </label>
                  <select
                    value={formAnimalId}
                    onChange={e => setFormAnimalId(e.target.value)}
                    className="w-full rounded-xl border border-border bg-slate-50 px-3 py-2 text-xs dark:bg-slate-800 text-slate-800 dark:text-slate-200"
                  >
                    {animals
                      .filter(a => a.gender === 'Female')
                      .map(a => (
                        <option key={a.id} value={a.id}>
                          {a.tagNumber} - {a.name || a.breed} ({a.stage})
                        </option>
                      ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Event Type
                  </label>
                  <select
                    value={formEventType}
                    onChange={e => setFormEventType(e.target.value as any)}
                    className="w-full rounded-xl border border-border bg-slate-50 px-3 py-2 text-xs dark:bg-slate-800 text-slate-800 dark:text-slate-200"
                  >
                    <option value="Insemination">Insemination (AI)</option>
                    <option value="Heat">Heat Observed</option>
                    <option value="PregnancyCheck">Pregnancy Check (PD)</option>
                    <option value="Calving">Calving Recorded</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Sire Straw / Bull Tag
                  </label>
                  <input
                    type="text"
                    value={formSire}
                    onChange={e => setFormSire(e.target.value)}
                    placeholder="e.g. SAH-PRIZE-04"
                    className="w-full rounded-xl border border-border bg-slate-50 px-3 py-2 text-xs dark:bg-slate-800 text-slate-800 dark:text-slate-200"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Semen Batch #
                  </label>
                  <input
                    type="text"
                    value={formSemenBatch}
                    onChange={e => setFormSemenBatch(e.target.value)}
                    placeholder="e.g. PK-SAH-ELITE-77"
                    className="w-full rounded-xl border border-border bg-slate-50 px-3 py-2 text-xs dark:bg-slate-800 text-slate-800 dark:text-slate-200"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    PD Status
                  </label>
                  <select
                    value={formPdStatus}
                    onChange={e => setFormPdStatus(e.target.value as any)}
                    className="w-full rounded-xl border border-border bg-slate-50 px-3 py-2 text-xs dark:bg-slate-800 text-slate-800 dark:text-slate-200"
                  >
                    <option value="Confirmed_Pregnant">Confirmed Pregnant</option>
                    <option value="Pending">Pending Diagnosis</option>
                    <option value="Not_Pregnant">Not Pregnant (Open)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Expected Calving Date
                  </label>
                  <input
                    type="date"
                    value={formEcd}
                    onChange={e => setFormEcd(e.target.value)}
                    className="w-full rounded-xl border border-border bg-slate-50 px-3 py-2 text-xs dark:bg-slate-800 text-slate-800 dark:text-slate-200"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Breeding Notes
                </label>
                <input
                  type="text"
                  value={formNotes}
                  onChange={e => setFormNotes(e.target.value)}
                  placeholder="e.g. Inseminated 12h after standing heat"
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
