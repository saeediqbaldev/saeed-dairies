'use client';

import React, { useState, useMemo } from 'react';
import {
  HeartPulse,
  Plus,
  Search,
  AlertTriangle,
  CheckCircle2,
  Clock,
  Eye,
  Edit2,
  Trash2,
  X,
  ChevronLeft,
  ChevronRight,
  ShieldAlert,
} from 'lucide-react';
import { useI18n } from '@/lib/i18n/context';
import { useTheme } from '@/lib/theme/context';
import { useData } from '@/lib/data/context';
import { HealthRecord, HealthRecordType, DateRangeFilter } from '@/lib/types';
import { ViewToggle, ViewMode } from '../common/ViewToggle';
import { DateRangePicker } from '../common/DateRangePicker';
import { ExportButtons } from '../common/ExportButtons';
import { ExportColumn } from '@/lib/export';

export function HealthModule() {
  const { t } = useI18n();
  const { activeColor } = useTheme();
  const { healthRecords, animals, addHealthRecord, updateHealthRecord, deleteHealthRecord } = useData();

  // List view by default
  const [viewMode, setViewMode] = useState<ViewMode>('list');
  const [searchQuery, setSearchQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState<string>('all');
  const [dateFilter, setDateFilter] = useState<DateRangeFilter>({ preset: 'all' });

  // Pagination for high volume
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(15);

  // Modals
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [viewingRecord, setViewingRecord] = useState<HealthRecord | null>(null);
  const [editingRecord, setEditingRecord] = useState<HealthRecord | null>(null);

  // Form State
  const [formAnimalId, setFormAnimalId] = useState(animals[0]?.id || '');
  const [formType, setFormType] = useState<HealthRecordType>('Vaccination');
  const [formDisease, setFormDisease] = useState('FMD Booster (Foot & Mouth)');
  const [formMedication, setFormMedication] = useState('Aftovax 5ml SC');
  const [formDosage, setFormDosage] = useState('5 ml');
  const [formVet, setFormVet] = useState('Dr. Tariq Mehmood');
  const [formWithdrawal, setFormWithdrawal] = useState<number>(0);
  const [formCost, setFormCost] = useState<number>(450);
  const [formNotes, setFormNotes] = useState('');

  const filteredRecords = useMemo(() => {
    return healthRecords.filter(r => {
      const matchSearch =
        r.animalTag.toLowerCase().includes(searchQuery.toLowerCase()) ||
        r.disease.toLowerCase().includes(searchQuery.toLowerCase()) ||
        r.veterinarian.toLowerCase().includes(searchQuery.toLowerCase()) ||
        r.medication?.toLowerCase().includes(searchQuery.toLowerCase());
      const matchType = typeFilter === 'all' || r.type === typeFilter;
      return matchSearch && matchType;
    });
  }, [healthRecords, searchQuery, typeFilter]);

  const totalPages = Math.ceil(filteredRecords.length / pageSize) || 1;
  const paginatedRecords = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return filteredRecords.slice(start, start + pageSize);
  }, [filteredRecords, currentPage, pageSize]);

  const activeWithdrawals = healthRecords.filter(h => h.withdrawalDays > 0 && h.status === 'Ongoing');

  const exportColumns: ExportColumn[] = [
    { header: 'Date', dataKey: 'date' },
    { header: 'Tag #', dataKey: 'animalTag' },
    { header: 'Event Type', dataKey: 'type' },
    { header: 'Diagnosis / Disease', dataKey: 'disease' },
    { header: 'Medication Administered', dataKey: 'medication' },
    { header: 'Dosage', dataKey: 'dosage' },
    { header: 'Withdrawal (Days)', dataKey: 'withdrawalDays' },
    { header: 'Veterinarian', dataKey: 'veterinarian' },
    { header: 'Cost (PKR)', dataKey: 'cost' },
  ];

  const handleOpenAdd = () => {
    setFormAnimalId(animals[0]?.id || '');
    setFormType('Vaccination');
    setFormDisease('FMD Booster (Foot & Mouth)');
    setFormMedication('Aftovax 5ml SC');
    setFormDosage('5 ml');
    setFormVet('Dr. Tariq Mehmood');
    setFormWithdrawal(0);
    setFormCost(450);
    setFormNotes('');
    setIsAddModalOpen(true);
  };

  const handleOpenEdit = (rec: HealthRecord) => {
    setEditingRecord(rec);
    setFormAnimalId(rec.animalId);
    setFormType(rec.type);
    setFormDisease(rec.disease);
    setFormMedication(rec.medication || '');
    setFormDosage(rec.dosage || '');
    setFormVet(rec.veterinarian);
    setFormWithdrawal(rec.withdrawalDays || 0);
    setFormCost(rec.cost || 0);
    setFormNotes(rec.notes || '');
  };

  const handleSaveAdd = (e: React.FormEvent) => {
    e.preventDefault();
    const selAnimal = animals.find(a => a.id === formAnimalId);
    if (!selAnimal) return;

    const days = Number(formWithdrawal);
    const endDate = days > 0
      ? new Date(Date.now() + days * 86400000).toISOString().slice(0, 10)
      : undefined;

    addHealthRecord({
      animalId: selAnimal.id,
      animalTag: selAnimal.tagNumber,
      date: new Date().toISOString().slice(0, 10),
      type: formType,
      disease: formDisease,
      medication: formMedication,
      dosage: formDosage,
      withdrawalDays: days,
      withdrawalEndDate: endDate,
      veterinarian: formVet,
      cost: Number(formCost),
      status: days > 0 ? 'Ongoing' : 'Resolved',
      notes: formNotes,
    });
    setIsAddModalOpen(false);
  };

  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingRecord) return;

    const days = Number(formWithdrawal);
    const endDate = days > 0
      ? new Date(Date.now() + days * 86400000).toISOString().slice(0, 10)
      : undefined;

    updateHealthRecord(editingRecord.id, {
      type: formType,
      disease: formDisease,
      medication: formMedication,
      dosage: formDosage,
      withdrawalDays: days,
      withdrawalEndDate: endDate,
      veterinarian: formVet,
      cost: Number(formCost),
      notes: formNotes,
    });

    setEditingRecord(null);
    if (viewingRecord?.id === editingRecord.id) {
      setViewingRecord({
        ...viewingRecord,
        type: formType,
        disease: formDisease,
        medication: formMedication,
        dosage: formDosage,
        withdrawalDays: days,
        veterinarian: formVet,
        cost: Number(formCost),
        notes: formNotes,
      });
    }
  };

  const handleDelete = (id: string) => {
    if (window.confirm('Delete this veterinary health record?')) {
      deleteHealthRecord(id);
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
              <HeartPulse className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white tracking-tight">
                {t.modules.health}
              </h1>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Vaccines, clinical diagnostics & drug withdrawal countdowns
              </p>
            </div>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex flex-wrap items-center gap-2">
          <ViewToggle mode={viewMode} onChange={setViewMode} />
          <DateRangePicker value={dateFilter} onChange={setDateFilter} />
          <ExportButtons
            title="Saeed Dairies - Veterinary Health & Drug Withdrawal Log"
            subtitle="Vaccinations, clinical treatments, withdrawal windows and vet costs"
            filename="saeed_dairies_health_records"
            columns={exportColumns}
            data={filteredRecords}
          />
          <button
            onClick={handleOpenAdd}
            className="flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold text-white shadow-md transition hover:opacity-95"
            style={{ backgroundColor: activeColor.primary }}
          >
            <Plus className="h-4 w-4" />
            <span>{t.health.addRecord}</span>
          </button>
        </div>
      </div>

      {/* Active Drug Withdrawal Alert Banner if present */}
      {activeWithdrawals.length > 0 && (
        <div className="rounded-2xl border border-rose-300 bg-rose-50/80 p-4 dark:border-rose-900/60 dark:bg-rose-950/40">
          <div className="flex items-center gap-3">
            <ShieldAlert className="h-5 w-5 text-rose-600 shrink-0" />
            <div>
              <h4 className="font-bold text-xs sm:text-sm text-rose-900 dark:text-rose-200">
                CRITICAL MILK SAFETY: {activeWithdrawals.length} Active Drug Withdrawal Safety Lock(s)
              </h4>
              <p className="text-xs text-rose-700 dark:text-rose-300 mt-0.5">
                {activeWithdrawals.map(w => `${w.animalTag} (${w.withdrawalDays}d left, ${w.disease})`).join(' • ')}
              </p>
            </div>
          </div>
        </div>
      )}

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
            placeholder="Search by animal tag #, disease diagnosis, medicine, or veterinarian..."
            className="w-full rounded-xl border border-border bg-slate-50 py-2 pl-9 pr-3 text-xs text-slate-800 dark:bg-slate-800 dark:text-slate-200"
          />
        </div>

        <div>
          <select
            value={typeFilter}
            onChange={e => {
              setTypeFilter(e.target.value);
              setCurrentPage(1);
            }}
            className="w-full rounded-xl border border-border bg-slate-50 px-3 py-2 text-xs font-medium text-slate-800 dark:bg-slate-800 dark:text-slate-200"
          >
            <option value="all">All Clinical Types</option>
            <option value="Vaccination">Vaccination</option>
            <option value="Treatment">Treatment</option>
            <option value="Deworming">Deworming</option>
            <option value="Checkup">General Checkup</option>
          </select>
        </div>
      </div>

      {/* Main View: LIST VIEW (Default) */}
      {viewMode === 'list' ? (
        <div className="overflow-hidden rounded-2xl border border-border bg-white shadow-sm dark:bg-slate-900">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-600 dark:text-slate-300">
              <thead className="border-b border-border bg-slate-50 text-[11px] font-bold text-slate-700 uppercase tracking-wider dark:bg-slate-800 dark:text-slate-300">
                <tr>
                  <th className="px-4 py-3">Date</th>
                  <th className="px-4 py-3">Animal Tag</th>
                  <th className="px-4 py-3">Type</th>
                  <th className="px-4 py-3">Diagnosis / Vaccine</th>
                  <th className="px-4 py-3">Medication</th>
                  <th className="px-4 py-3">Withdrawal</th>
                  <th className="px-4 py-3">Veterinarian</th>
                  <th className="px-4 py-3">Cost</th>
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
                      <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-bold dark:bg-slate-800">
                        {rec.type}
                      </span>
                    </td>
                    <td className="px-4 py-3 font-semibold text-slate-800 dark:text-slate-200">
                      {rec.disease}
                    </td>
                    <td className="px-4 py-3 text-slate-500">{rec.medication || '—'}</td>
                    <td className="px-4 py-3">
                      {rec.withdrawalDays > 0 ? (
                        <span className="rounded-full bg-rose-100 px-2 py-0.5 text-[10px] font-bold text-rose-700 dark:bg-rose-950/60 dark:text-rose-300">
                          {rec.withdrawalDays}d Lock
                        </span>
                      ) : (
                        <span className="text-slate-400">0 days</span>
                      )}
                    </td>
                    <td className="px-4 py-3">{rec.veterinarian}</td>
                    <td className="px-4 py-3 font-bold">PKR {rec.cost}</td>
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
                    {rec.type}
                  </span>
                </div>
                <h3 className="mt-2 text-base font-bold text-slate-900 dark:text-white leading-snug">
                  {rec.disease}
                </h3>
                <p className="text-xs text-slate-400 mt-1">{rec.medication || 'Routine Procedure'}</p>

                <div className="mt-3 rounded-xl bg-slate-50 p-2.5 text-xs dark:bg-slate-800/60 space-y-1">
                  <div className="flex justify-between">
                    <span className="text-slate-400">Withdrawal:</span>
                    <span className={rec.withdrawalDays > 0 ? 'font-bold text-rose-600' : 'text-slate-400'}>
                      {rec.withdrawalDays > 0 ? `${rec.withdrawalDays} Days active` : '0 Days'}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Veterinarian:</span>
                    <span className="font-semibold">{rec.veterinarian}</span>
                  </div>
                </div>
              </div>

              <div className="mt-4 flex items-center justify-between border-t border-border pt-3 text-[11px] text-slate-400" onClick={e => e.stopPropagation()}>
                <span>PKR {rec.cost}</span>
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
                  {viewingRecord.disease} ({viewingRecord.animalTag})
                </h3>
                <p className="text-xs text-slate-500">{viewingRecord.date} • {viewingRecord.type}</p>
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
                <span className="text-slate-400 text-[10px] uppercase font-bold">Medication Administered</span>
                <p className="font-bold text-sm text-slate-900 dark:text-white mt-0.5">{viewingRecord.medication || 'None'}</p>
              </div>
              <div className="rounded-xl bg-slate-50 p-3 dark:bg-slate-800">
                <span className="text-slate-400 text-[10px] uppercase font-bold">Dosage</span>
                <p className="font-bold text-sm text-slate-900 dark:text-white mt-0.5">{viewingRecord.dosage || 'Standard'}</p>
              </div>
              <div className="rounded-xl bg-slate-50 p-3 dark:bg-slate-800">
                <span className="text-slate-400 text-[10px] uppercase font-bold">Withdrawal Period</span>
                <p className={`font-bold text-sm mt-0.5 ${viewingRecord.withdrawalDays > 0 ? 'text-rose-600' : 'text-slate-900 dark:text-white'}`}>
                  {viewingRecord.withdrawalDays > 0 ? `${viewingRecord.withdrawalDays} Days Remaining` : 'Safe / None'}
                </p>
              </div>
              <div className="rounded-xl bg-slate-50 p-3 dark:bg-slate-800">
                <span className="text-slate-400 text-[10px] uppercase font-bold">Veterinarian</span>
                <p className="font-semibold text-slate-900 dark:text-white mt-0.5">{viewingRecord.veterinarian}</p>
              </div>
            </div>

            {viewingRecord.notes && (
              <div className="mt-4 rounded-xl border border-border p-3 text-xs text-slate-600 dark:text-slate-300">
                <span className="font-bold">Clinical Notes:</span> {viewingRecord.notes}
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
                Edit Health Treatment ({editingRecord.animalTag})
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
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Clinical Type</label>
                  <select
                    value={formType}
                    onChange={e => setFormType(e.target.value as HealthRecordType)}
                    className="w-full rounded-xl border border-border bg-slate-50 px-3 py-2 text-xs text-slate-800 dark:bg-slate-800 dark:text-slate-200"
                  >
                    <option value="Vaccination">Vaccination</option>
                    <option value="Treatment">Treatment</option>
                    <option value="Deworming">Deworming</option>
                    <option value="Checkup">Checkup</option>
                  </select>
                </div>
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Diagnosis / Disease *</label>
                  <input
                    type="text"
                    required
                    value={formDisease}
                    onChange={e => setFormDisease(e.target.value)}
                    className="w-full rounded-xl border border-border bg-slate-50 px-3 py-2 text-xs text-slate-800 dark:bg-slate-800 dark:text-slate-200"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Medication Name</label>
                  <input
                    type="text"
                    value={formMedication}
                    onChange={e => setFormMedication(e.target.value)}
                    className="w-full rounded-xl border border-border bg-slate-50 px-3 py-2 text-xs text-slate-800 dark:bg-slate-800 dark:text-slate-200"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Dosage</label>
                  <input
                    type="text"
                    value={formDosage}
                    onChange={e => setFormDosage(e.target.value)}
                    className="w-full rounded-xl border border-border bg-slate-50 px-3 py-2 text-xs text-slate-800 dark:bg-slate-800 dark:text-slate-200"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Withdrawal (Days)</label>
                  <input
                    type="number"
                    value={formWithdrawal}
                    onChange={e => setFormWithdrawal(parseInt(e.target.value))}
                    className="w-full rounded-xl border border-border bg-slate-50 px-3 py-2 text-xs text-slate-800 dark:bg-slate-800 dark:text-slate-200"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Cost (PKR)</label>
                  <input
                    type="number"
                    value={formCost}
                    onChange={e => setFormCost(parseFloat(e.target.value))}
                    className="w-full rounded-xl border border-border bg-slate-50 px-3 py-2 text-xs text-slate-800 dark:bg-slate-800 dark:text-slate-200"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Veterinarian</label>
                  <input
                    type="text"
                    value={formVet}
                    onChange={e => setFormVet(e.target.value)}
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

      {/* RECORD ADD MODAL */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm animate-in fade-in">
          <div className="w-full max-w-lg rounded-3xl border border-border bg-white p-6 shadow-2xl dark:bg-slate-900 animate-in zoom-in-95 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-border pb-4">
              <h3 className="font-bold text-base text-slate-900 dark:text-white">
                {t.health.addRecord}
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
                        {a.tagNumber} - {a.name || a.breed}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Event Type</label>
                  <select
                    value={formType}
                    onChange={e => setFormType(e.target.value as HealthRecordType)}
                    className="w-full rounded-xl border border-border bg-slate-50 px-3 py-2 text-xs text-slate-800 dark:bg-slate-800 dark:text-slate-200"
                  >
                    <option value="Vaccination">Vaccination</option>
                    <option value="Treatment">Treatment</option>
                    <option value="Deworming">Deworming</option>
                    <option value="Checkup">Routine Checkup</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Diagnosis / Disease / Vaccine *</label>
                <input
                  type="text"
                  required
                  value={formDisease}
                  onChange={e => setFormDisease(e.target.value)}
                  placeholder="e.g. HS (Hemorrhagic Septicemia) Vaccine"
                  className="w-full rounded-xl border border-border bg-slate-50 px-3 py-2 text-xs text-slate-800 dark:bg-slate-800 dark:text-slate-200"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Medication Name</label>
                  <input
                    type="text"
                    value={formMedication}
                    onChange={e => setFormMedication(e.target.value)}
                    placeholder="e.g. Terramycin LA 20ml"
                    className="w-full rounded-xl border border-border bg-slate-50 px-3 py-2 text-xs text-slate-800 dark:bg-slate-800 dark:text-slate-200"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Dosage</label>
                  <input
                    type="text"
                    value={formDosage}
                    onChange={e => setFormDosage(e.target.value)}
                    placeholder="e.g. 20 ml IM"
                    className="w-full rounded-xl border border-border bg-slate-50 px-3 py-2 text-xs text-slate-800 dark:bg-slate-800 dark:text-slate-200"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Withdrawal (Days)</label>
                  <input
                    type="number"
                    value={formWithdrawal}
                    onChange={e => setFormWithdrawal(parseInt(e.target.value))}
                    className="w-full rounded-xl border border-border bg-slate-50 px-3 py-2 text-xs text-slate-800 dark:bg-slate-800 dark:text-slate-200"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Cost (PKR)</label>
                  <input
                    type="number"
                    value={formCost}
                    onChange={e => setFormCost(parseFloat(e.target.value))}
                    className="w-full rounded-xl border border-border bg-slate-50 px-3 py-2 text-xs text-slate-800 dark:bg-slate-800 dark:text-slate-200"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Veterinarian</label>
                  <input
                    type="text"
                    value={formVet}
                    onChange={e => setFormVet(e.target.value)}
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
                  Save Health Record
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
