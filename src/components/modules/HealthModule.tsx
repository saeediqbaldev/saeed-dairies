'use client';

import React, { useState, useMemo, useEffect } from 'react';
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
import { useAuth } from '@/lib/auth/context';
import { useData } from '@/lib/data/context';
import { HealthRecord, HealthType, DateRangeFilter } from '@/lib/types';
import { ViewToggle, ViewMode } from '../common/ViewToggle';
import { DateRangePicker } from '../common/DateRangePicker';
import { ExportButtons } from '../common/ExportButtons';
import { ExportColumn } from '@/lib/export';
import { formatDateUTC5 } from '@/lib/dateUtils';

export function HealthModule() {
  const { t } = useI18n();
  const { activeColor } = useTheme();
  const { currentUser, isAdminOrChief } = useAuth();
  const { healthRecords, animals, addHealthRecord, updateHealthRecord, deleteHealthRecord, requestUpdateApproval, activeFarmId } = useData();

  // Grid view by default
  const [viewMode, setViewMode] = useState<ViewMode>('grid');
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
  const [formType, setFormType] = useState<HealthType>('Vaccination');
  const [formDisease, setFormDisease] = useState('FMD Booster (Foot & Mouth)');
  const [formMedication, setFormMedication] = useState('Aftovax 5ml SC');
  const [formDosage, setFormDosage] = useState('5 ml');
  const [formVet, setFormVet] = useState('Dr. Tariq Mehmood');
  const [formWithdrawal, setFormWithdrawal] = useState<number>(0);
  const [formCost, setFormCost] = useState<number>(450);
  const [formNotes, setFormNotes] = useState('');

  // Farm filtering
  const farmHealthRecords = useMemo(() => {
    if (activeFarmId === 'all') return healthRecords;
    return healthRecords.filter(h => !h.farmId || h.farmId === activeFarmId);
  }, [healthRecords, activeFarmId]);

  const filteredRecords = useMemo(() => {
    return farmHealthRecords.filter(r => {
      const matchSearch =
        r.animalTag.toLowerCase().includes(searchQuery.toLowerCase()) ||
        r.disease.toLowerCase().includes(searchQuery.toLowerCase()) ||
        r.vetName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (r.medication && r.medication.toLowerCase().includes(searchQuery.toLowerCase()));
      const matchType = typeFilter === 'all' || r.type === typeFilter;
      return matchSearch && matchType;
    });
  }, [farmHealthRecords, searchQuery, typeFilter]);

  const totalPages = Math.ceil(filteredRecords.length / pageSize) || 1;
  const paginatedRecords = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return filteredRecords.slice(start, start + pageSize);
  }, [filteredRecords, currentPage, pageSize]);

  const activeWithdrawals = farmHealthRecords.filter(h => h.withdrawalDays > 0 && h.status === 'Ongoing');

  const exportColumns: ExportColumn[] = [
    { header: 'Diagnosis Date', dataKey: 'diagnosisDate' },
    { header: 'Tag #', dataKey: 'animalTag' },
    { header: 'Event Type', dataKey: 'type' },
    { header: 'Diagnosis / Disease', dataKey: 'disease' },
    { header: 'Medication Administered', dataKey: 'medication' },
    { header: 'Dosage', dataKey: 'dosage' },
    { header: 'Withdrawal (Days)', dataKey: 'withdrawalDays' },
    { header: 'Veterinarian', dataKey: 'vetName' },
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
    setFormVet(rec.vetName);
    setFormWithdrawal(rec.withdrawalDays);
    setFormCost(rec.cost);
    setFormNotes(rec.notes || '');
  };

  const handleSaveAdd = (e: React.FormEvent) => {
    e.preventDefault();
    const sel = animals.find(a => a.id === formAnimalId);
    const todayStr = new Date().toISOString().slice(0, 10);
    addHealthRecord({
      animalId: formAnimalId,
      animalTag: sel?.tagNumber || 'SD-Cow',
      type: formType,
      disease: formDisease,
      diagnosisDate: todayStr,
      treatmentDate: todayStr,
      medication: formMedication,
      dosage: formDosage,
      vetName: formVet,
      withdrawalDays: Number(formWithdrawal),
      cost: Number(formCost),
      status: 'Ongoing',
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
      type: formType,
      disease: formDisease,
      medication: formMedication,
      dosage: formDosage,
      vetName: formVet,
      withdrawalDays: Number(formWithdrawal),
      cost: Number(formCost),
      notes: formNotes,
    };

    if (isAdminOrChief) {
      updateHealthRecord(editingRecord.id, updatedData);
      setEditingRecord(null);
    } else {
      requestUpdateApproval({
        entityType: 'Health',
        entityId: editingRecord.id,
        entityTitle: `Veterinary Record: ${editingRecord.animalTag} (${formDisease})`,
        requestedByUserId: currentUser?.id || 'emp',
        requestedByUserName: currentUser?.fullName || 'Veterinary Staff',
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
            <p className="text-[11px] opacity-90">Medical record edits sent to Farm Admin & Chief for clinical review.</p>
          </div>
        </div>
      )}

      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-rose-500 text-white shadow-sm shadow-rose-500/20">
              <HeartPulse className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white tracking-tight">
                {t.health.title}
              </h1>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Veterinary treatments, vaccination schedules, and drug withdrawal withholding tracking
              </p>
            </div>
          </div>
        </div>

        {/* Controls */}
        <div className="flex flex-wrap items-center gap-2">
          <ViewToggle mode={viewMode} onChange={setViewMode} />
          <ExportButtons
            title="Saeed Dairies Veterinary Health Records"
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
            <span>{t.health.recordTreatment}</span>
          </button>
        </div>
      </div>

      {/* KPI Alert Cards */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="rounded-2xl border border-rose-200 bg-rose-50/60 p-4 shadow-sm dark:border-rose-900/40 dark:bg-rose-950/20">
          <span className="text-xs font-bold text-rose-700 dark:text-rose-400 uppercase tracking-wider">
            Active Milk Withholdings
          </span>
          <h3 className="mt-1 text-2xl font-black text-rose-600 dark:text-rose-300">
            {activeWithdrawals.length} Animals
          </h3>
        </div>
        <div className="rounded-2xl border border-border bg-white p-4 shadow-sm dark:bg-slate-900">
          <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Vaccinated This Month</span>
          <h3 className="mt-1 text-2xl font-black text-emerald-600">100% On Schedule</h3>
        </div>
        <div className="rounded-2xl border border-border bg-white p-4 shadow-sm dark:bg-slate-900">
          <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Total Health Events</span>
          <h3 className="mt-1 text-2xl font-black text-slate-900 dark:text-white">{farmHealthRecords.length} Cases</h3>
        </div>
        <div className="rounded-2xl border border-border bg-white p-4 shadow-sm dark:bg-slate-900">
          <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Vet Medical Costs</span>
          <h3 className="mt-1 text-2xl font-black text-slate-900 dark:text-white">
            PKR {farmHealthRecords.reduce((sum, h) => sum + h.cost, 0).toLocaleString()}
          </h3>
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
            placeholder="Search by animal tag, disease, medication, vet..."
            className="w-full rounded-xl border border-border bg-slate-50 py-2 pl-9 pr-3 text-xs dark:bg-slate-800 text-slate-800 dark:text-slate-200"
          />
        </div>

        <div className="flex items-center gap-2">
          <select
            value={typeFilter}
            onChange={e => setTypeFilter(e.target.value)}
            className="rounded-xl border border-border bg-slate-50 px-3 py-2 text-xs text-slate-700 dark:bg-slate-800 dark:text-slate-300"
          >
            <option value="all">All Health Events</option>
            <option value="Vaccination">Vaccination</option>
            <option value="Treatment">Treatment</option>
            <option value="Deworming">Deworming</option>
            <option value="Checkup">Routine Checkup</option>
            <option value="Surgery">Surgery</option>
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
                  <th className="px-4 py-3">Date (UTC+5)</th>
                  <th className="px-4 py-3">Animal Tag</th>
                  <th className="px-4 py-3">Type & Diagnosis</th>
                  <th className="px-4 py-3">Medication & Dosage</th>
                  <th className="px-4 py-3">Withdrawal Safety</th>
                  <th className="px-4 py-3">Veterinarian</th>
                  <th className="px-4 py-3">Cost (PKR)</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {paginatedRecords.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="py-8 text-center text-slate-400">
                      No clinical health records matching search criteria.
                    </td>
                  </tr>
                ) : (
                  paginatedRecords.map(r => (
                    <tr
                      key={r.id}
                      onClick={() => setViewingRecord(r)}
                      className="hover:bg-slate-50/70 dark:hover:bg-slate-800/50 cursor-pointer transition"
                    >
                      <td className="px-4 py-3 font-mono text-[11px] text-slate-500">
                        {formatDateUTC5(r.diagnosisDate)}
                      </td>
                      <td className="px-4 py-3 font-mono font-black text-sm text-slate-900 dark:text-white">
                        {r.animalTag}
                      </td>
                      <td className="px-4 py-3">
                        <span className="font-bold text-slate-800 dark:text-slate-200 block">{r.disease}</span>
                        <span className="rounded bg-slate-100 px-1.5 py-0.2 text-[9px] font-semibold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                          {r.type}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-slate-600 dark:text-slate-300">
                        <p className="font-semibold">{r.medication || '—'}</p>
                        <p className="text-[10px] text-slate-400 font-mono">{r.dosage}</p>
                      </td>
                      <td className="px-4 py-3">
                        {r.withdrawalDays > 0 ? (
                          <span className="rounded-full bg-rose-100 px-2 py-0.5 text-[10px] font-bold text-rose-700 dark:bg-rose-950 dark:text-rose-300 animate-pulse">
                            ⚠️ {r.withdrawalDays} Days Withheld
                          </span>
                        ) : (
                          <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
                            Safe for Supply
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-slate-600 dark:text-slate-300 font-medium">
                        {r.vetName}
                      </td>
                      <td className="px-4 py-3 font-mono font-bold text-slate-800 dark:text-slate-200">
                        PKR {r.cost.toLocaleString()}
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
                                if (window.confirm(`Delete clinical record #${r.id}?`)) {
                                  deleteHealthRecord(r.id);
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
              className="cursor-pointer rounded-2xl border border-border bg-white p-5 shadow-sm hover:border-rose-500/40 hover:shadow-md transition dark:bg-slate-900"
            >
              <div className="flex items-center justify-between">
                <span className="font-mono font-black text-base text-slate-900 dark:text-white">
                  {r.animalTag}
                </span>
                <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-bold text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                  {r.type}
                </span>
              </div>
              <h4 className="mt-2 font-bold text-xs text-slate-800 dark:text-slate-200">{r.disease}</h4>
              <div className="mt-3 flex items-center justify-between border-t border-border pt-3 text-xs">
                <span className="text-slate-400">{formatDateUTC5(r.diagnosisDate)}</span>
                <span className="font-mono font-bold text-slate-800 dark:text-slate-200">PKR {r.cost}</span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* INSPECT RECORD MODAL (ESC & Outside Click dismiss) */}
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
                <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-rose-500 text-white font-bold text-sm shadow-md">
                  <HeartPulse className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="font-black text-lg text-slate-900 dark:text-white">
                    {viewingRecord.animalTag} — {viewingRecord.disease}
                  </h3>
                  <p className="text-xs text-slate-500">{formatDateUTC5(viewingRecord.diagnosisDate)} • {viewingRecord.type}</p>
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
                <span className="text-slate-400 text-[10px] uppercase font-bold">Medication</span>
                <p className="font-bold text-sm text-slate-900 dark:text-white mt-0.5">{viewingRecord.medication || 'None'}</p>
              </div>
              <div className="rounded-xl bg-slate-50 p-3 dark:bg-slate-800">
                <span className="text-slate-400 text-[10px] uppercase font-bold">Dosage</span>
                <p className="font-bold text-sm text-slate-900 dark:text-white mt-0.5">{viewingRecord.dosage || 'Standard'}</p>
              </div>
              <div className="rounded-xl bg-slate-50 p-3 dark:bg-slate-800">
                <span className="text-slate-400 text-[10px] uppercase font-bold">Withdrawal Period</span>
                <p className="font-bold text-sm text-rose-600 mt-0.5">{viewingRecord.withdrawalDays} Days Withholding</p>
              </div>
              <div className="rounded-xl bg-slate-50 p-3 dark:bg-slate-800">
                <span className="text-slate-400 text-[10px] uppercase font-bold">Attending Vet</span>
                <p className="font-bold text-sm text-slate-900 dark:text-white mt-0.5">{viewingRecord.vetName}</p>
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

      {/* EDIT HEALTH MODAL (ESC & Outside Click dismiss) */}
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
                  Edit Clinical Record ({editingRecord.animalTag})
                </h3>
                {!isAdminOrChief && (
                  <p className="text-[11px] text-amber-600 dark:text-amber-400 font-semibold">
                    Note: Edits will be submitted to Admin & Chief for review.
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
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Event Type</label>
                  <select
                    value={formType}
                    onChange={e => setFormType(e.target.value as HealthType)}
                    className="w-full rounded-xl border border-border bg-slate-50 px-3 py-2 text-xs text-slate-800 dark:bg-slate-800 dark:text-slate-200"
                  >
                    <option value="Vaccination">Vaccination</option>
                    <option value="Treatment">Treatment</option>
                    <option value="Deworming">Deworming</option>
                    <option value="Checkup">Routine Checkup</option>
                    <option value="Surgery">Surgery</option>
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
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Medication</label>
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

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Withdrawal Days</label>
                  <input
                    type="number"
                    value={formWithdrawal}
                    onChange={e => setFormWithdrawal(parseInt(e.target.value) || 0)}
                    className="w-full rounded-xl border border-border bg-slate-50 px-3 py-2 text-xs text-slate-800 dark:bg-slate-800 dark:text-slate-200"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Cost (PKR)</label>
                  <input
                    type="number"
                    value={formCost}
                    onChange={e => setFormCost(parseFloat(e.target.value) || 0)}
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

      {/* RECORD TREATMENT MODAL (ESC & Outside Click dismiss) */}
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
                {t.health.recordTreatment}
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
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Event Type</label>
                  <select
                    value={formType}
                    onChange={e => setFormType(e.target.value as HealthType)}
                    className="w-full rounded-xl border border-border bg-slate-50 px-3 py-2 text-xs text-slate-800 dark:bg-slate-800 dark:text-slate-200"
                  >
                    <option value="Vaccination">Vaccination</option>
                    <option value="Treatment">Treatment</option>
                    <option value="Deworming">Deworming</option>
                    <option value="Checkup">Routine Checkup</option>
                    <option value="Surgery">Surgery</option>
                  </select>
                </div>
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Diagnosis / Disease *</label>
                  <input
                    type="text"
                    required
                    value={formDisease}
                    onChange={e => setFormDisease(e.target.value)}
                    placeholder="e.g. Mastitis, FMD"
                    className="w-full rounded-xl border border-border bg-slate-50 px-3 py-2 text-xs text-slate-800 dark:bg-slate-800 dark:text-slate-200"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Medication</label>
                  <input
                    type="text"
                    value={formMedication}
                    onChange={e => setFormMedication(e.target.value)}
                    placeholder="e.g. Ceftiofur 10ml"
                    className="w-full rounded-xl border border-border bg-slate-50 px-3 py-2 text-xs text-slate-800 dark:bg-slate-800 dark:text-slate-200"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Dosage</label>
                  <input
                    type="text"
                    value={formDosage}
                    onChange={e => setFormDosage(e.target.value)}
                    placeholder="e.g. 10 ml IM"
                    className="w-full rounded-xl border border-border bg-slate-50 px-3 py-2 text-xs text-slate-800 dark:bg-slate-800 dark:text-slate-200"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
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
                  <span>Log Health Treatment</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
