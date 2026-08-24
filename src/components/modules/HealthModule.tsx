'use client';

import React, { useState } from 'react';
import {
  HeartPulse,
  Plus,
  Search,
  AlertOctagon,
  Calendar,
  Stethoscope,
  Clock,
  CheckCircle2,
  Trash2,
  X,
  AlertTriangle,
} from 'lucide-react';
import { useI18n } from '@/lib/i18n/context';
import { useTheme } from '@/lib/theme/context';
import { useData } from '@/lib/data/context';
import { HealthRecord, HealthType, HealthStatus, DateRangeFilter } from '@/lib/types';
import { ViewToggle, ViewMode } from '../common/ViewToggle';
import { DateRangePicker } from '../common/DateRangePicker';
import { ExportButtons } from '../common/ExportButtons';
import { ExportColumn } from '@/lib/export';

export function HealthModule() {
  const { t } = useI18n();
  const { activeColor } = useTheme();
  const { healthRecords, animals, addHealthRecord, deleteHealthRecord } = useData();

  const [viewMode, setViewMode] = useState<ViewMode>('grid');
  const [searchQuery, setSearchQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [dateFilter, setDateFilter] = useState<DateRangeFilter>({ preset: 'all' });
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);

  // Form State
  const [formAnimalId, setFormAnimalId] = useState(animals[0]?.id || '');
  const [formType, setFormType] = useState<HealthType>('Treatment');
  const [formDisease, setFormDisease] = useState('');
  const [formMedication, setFormMedication] = useState('');
  const [formDosage, setFormDosage] = useState('');
  const [formWithdrawalDays, setFormWithdrawalDays] = useState<number>(0);
  const [formVetName, setFormVetName] = useState('Dr. Tariq Mehmood');
  const [formCost, setFormCost] = useState<number>(2500);
  const [formStatus, setFormStatus] = useState<HealthStatus>('Ongoing');
  const [formNotes, setFormNotes] = useState('');

  const filteredRecords = healthRecords.filter(r => {
    const matchSearch =
      r.animalTag.toLowerCase().includes(searchQuery.toLowerCase()) ||
      r.disease.toLowerCase().includes(searchQuery.toLowerCase()) ||
      r.medication?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      r.vetName.toLowerCase().includes(searchQuery.toLowerCase());

    const matchType = typeFilter === 'all' || r.type === typeFilter;
    const matchStatus = statusFilter === 'all' || r.status === statusFilter;

    return matchSearch && matchType && matchStatus;
  });

  const activeWithdrawals = healthRecords.filter(
    h => h.withdrawalDays > 0 && h.status === 'Ongoing'
  );

  const exportColumns: ExportColumn[] = [
    { header: 'Date', dataKey: 'treatmentDate' },
    { header: 'Animal Tag', dataKey: 'animalTag' },
    { header: 'Type', dataKey: 'type' },
    { header: 'Disease / Diagnosis', dataKey: 'disease' },
    { header: 'Medication', dataKey: 'medication' },
    { header: 'Dosage', dataKey: 'dosage' },
    { header: 'Withdrawal (Days)', dataKey: 'withdrawalDays' },
    { header: 'Veterinarian', dataKey: 'vetName' },
    { header: 'Cost (PKR)', dataKey: 'cost' },
    { header: 'Status', dataKey: 'status' },
  ];

  const handleSaveHealth = (e: React.FormEvent) => {
    e.preventDefault();
    const selAnimal = animals.find(a => a.id === formAnimalId);
    if (!selAnimal) return;

    const withdrawEnd =
      formWithdrawalDays > 0
        ? new Date(Date.now() + formWithdrawalDays * 86400000).toISOString().slice(0, 10)
        : undefined;

    addHealthRecord({
      animalId: selAnimal.id,
      animalTag: selAnimal.tagNumber,
      type: formType,
      disease: formDisease,
      diagnosisDate: new Date().toISOString().slice(0, 10),
      treatmentDate: new Date().toISOString().slice(0, 10),
      medication: formMedication,
      dosage: formDosage,
      withdrawalDays: Number(formWithdrawalDays),
      withdrawalEndDate: withdrawEnd,
      vetName: formVetName,
      cost: Number(formCost),
      status: formStatus,
      notes: formNotes,
    });

    setIsAddModalOpen(false);
    setFormDisease('');
    setFormMedication('');
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-rose-500 text-white shadow-sm shadow-rose-500/20">
              <HeartPulse className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white">
                {t.modules.health}
              </h1>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {t.modules.healthDesc}
              </p>
            </div>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex flex-wrap items-center gap-2">
          <ViewToggle mode={viewMode} onChange={setViewMode} />
          <DateRangePicker value={dateFilter} onChange={setDateFilter} />
          <ExportButtons
            title="Saeed Dairies - Veterinary Health & Treatment Registry"
            subtitle="Vaccinations, disease logs, veterinary costs, and drug withdrawal tracking"
            filename="saeed_dairies_health_records"
            columns={exportColumns}
            data={filteredRecords}
          />
          <button
            onClick={() => setIsAddModalOpen(true)}
            className="flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold text-white shadow-md transition hover:opacity-95"
            style={{ backgroundColor: activeColor.primary }}
          >
            <Plus className="h-4 w-4" />
            <span>{t.health.recordHealth}</span>
          </button>
        </div>
      </div>

      {/* Drug Withdrawal Safety Warning Banner */}
      {activeWithdrawals.length > 0 && (
        <div className="rounded-3xl border border-rose-300 bg-rose-50 p-5 dark:border-rose-900/60 dark:bg-rose-950/40">
          <div className="flex items-start gap-3.5">
            <div className="rounded-xl bg-rose-500 p-2 text-white shadow-md">
              <AlertOctagon className="h-5 w-5" />
            </div>
            <div className="flex-1">
              <h3 className="font-bold text-sm text-rose-900 dark:text-rose-200">
                Active Drug Withdrawal Safety Alert ({activeWithdrawals.length} Animals)
              </h3>
              <p className="mt-1 text-xs text-rose-800/90 dark:text-rose-300">
                Milk or meat from treated animals must be withheld from the bulk storage tank during the active withdrawal safety period.
              </p>

              <div className="mt-3 flex flex-wrap gap-2">
                {activeWithdrawals.map(w => (
                  <span
                    key={w.id}
                    className="inline-flex items-center gap-1.5 rounded-full bg-rose-200/80 px-3 py-1 text-xs font-bold text-rose-900 dark:bg-rose-900 dark:text-rose-100"
                  >
                    <span>{w.animalTag}</span>
                    <span>• {w.disease}</span>
                    <span>• Ends: {w.withdrawalEndDate}</span>
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Filter & Search Bar */}
      <div className="grid grid-cols-1 gap-3 rounded-2xl border border-border bg-white p-3 shadow-sm dark:bg-slate-900 sm:grid-cols-4">
        <div className="relative sm:col-span-2">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            placeholder="Search by animal tag, disease, medication, or veterinarian..."
            className="w-full rounded-xl border border-border bg-slate-50 py-2 pl-9 pr-3 text-xs dark:bg-slate-800 text-slate-800 dark:text-slate-200"
          />
        </div>

        <div>
          <select
            value={typeFilter}
            onChange={e => setTypeFilter(e.target.value)}
            className="w-full rounded-xl border border-border bg-slate-50 px-3 py-2 text-xs font-medium dark:bg-slate-800 text-slate-800 dark:text-slate-200"
          >
            <option value="all">All Health Types</option>
            <option value="Vaccination">Vaccination</option>
            <option value="Treatment">Treatment</option>
            <option value="Deworming">Deworming</option>
            <option value="Checkup">Routine Checkup</option>
          </select>
        </div>

        <div>
          <select
            value={statusFilter}
            onChange={e => setStatusFilter(e.target.value)}
            className="w-full rounded-xl border border-border bg-slate-50 px-3 py-2 text-xs font-medium dark:bg-slate-800 text-slate-800 dark:text-slate-200"
          >
            <option value="all">All Statuses</option>
            <option value="Ongoing">Ongoing Treatment</option>
            <option value="Resolved">Resolved / Healthy</option>
            <option value="Scheduled">Scheduled</option>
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
                <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-bold text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300">
                  {record.animalTag}
                </span>
                <span
                  className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                    record.status === 'Ongoing'
                      ? 'bg-rose-100 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300'
                      : 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300'
                  }`}
                >
                  {record.status}
                </span>
              </div>

              <div className="mt-3">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                  {record.type}
                </span>
                <h3 className="text-base font-bold text-slate-900 dark:text-white leading-snug">
                  {record.disease}
                </h3>
              </div>

              <div className="mt-3 space-y-1.5 rounded-xl bg-slate-50 p-3 text-xs dark:bg-slate-800/60">
                <p className="text-slate-600 dark:text-slate-300">
                  <span className="font-semibold text-slate-400">Drug:</span> {record.medication || 'N/A'}
                </p>
                <p className="text-slate-600 dark:text-slate-300">
                  <span className="font-semibold text-slate-400">Dosage:</span> {record.dosage || 'Standard'}
                </p>
                <p className="text-slate-600 dark:text-slate-300">
                  <span className="font-semibold text-slate-400">Vet:</span> {record.vetName}
                </p>
                <p className="text-slate-600 dark:text-slate-300">
                  <span className="font-semibold text-slate-400">Cost:</span> PKR {record.cost.toLocaleString()}
                </p>
              </div>

              {record.withdrawalDays > 0 && (
                <div className="mt-3 flex items-center gap-1.5 rounded-lg bg-rose-50 px-2.5 py-1.5 text-[11px] font-bold text-rose-700 dark:bg-rose-950/40 dark:text-rose-300">
                  <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
                  <span>Withdrawal: {record.withdrawalDays} days (Ends: {record.withdrawalEndDate})</span>
                </div>
              )}

              <div className="mt-4 flex items-center justify-between border-t border-border pt-3 text-[10px] text-slate-400">
                <span>{record.treatmentDate}</span>
                <button
                  onClick={() => deleteHealthRecord(record.id)}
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
                  <th className="px-4 py-3.5">Date</th>
                  <th className="px-4 py-3.5">Animal Tag</th>
                  <th className="px-4 py-3.5">Type</th>
                  <th className="px-4 py-3.5">Disease / Diagnosis</th>
                  <th className="px-4 py-3.5">Medication & Dose</th>
                  <th className="px-4 py-3.5">Withdrawal</th>
                  <th className="px-4 py-3.5">Veterinarian</th>
                  <th className="px-4 py-3.5">Cost</th>
                  <th className="px-4 py-3.5">Status</th>
                  <th className="px-4 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {filteredRecords.map(record => (
                  <tr key={record.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/50 transition">
                    <td className="px-4 py-3 font-mono">{record.treatmentDate}</td>
                    <td className="px-4 py-3 font-bold text-slate-900 dark:text-white">
                      {record.animalTag}
                    </td>
                    <td className="px-4 py-3">{record.type}</td>
                    <td className="px-4 py-3 font-semibold text-slate-800 dark:text-slate-200">
                      {record.disease}
                    </td>
                    <td className="px-4 py-3">
                      {record.medication} ({record.dosage})
                    </td>
                    <td className="px-4 py-3">
                      {record.withdrawalDays > 0 ? (
                        <span className="rounded bg-rose-100 px-1.5 py-0.5 font-bold text-rose-700 dark:bg-rose-950/60 dark:text-rose-300">
                          {record.withdrawalDays}d (Until {record.withdrawalEndDate})
                        </span>
                      ) : (
                        <span className="text-slate-400">None</span>
                      )}
                    </td>
                    <td className="px-4 py-3">{record.vetName}</td>
                    <td className="px-4 py-3 font-semibold">PKR {record.cost.toLocaleString()}</td>
                    <td className="px-4 py-3">
                      <span
                        className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                          record.status === 'Ongoing'
                            ? 'bg-rose-100 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300'
                            : 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300'
                        }`}
                      >
                        {record.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button
                        onClick={() => deleteHealthRecord(record.id)}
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

      {/* Add Health Record Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm animate-in fade-in">
          <div className="w-full max-w-lg rounded-3xl border border-border bg-white p-6 shadow-2xl dark:bg-slate-900 animate-in zoom-in-95 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-border pb-4">
              <h3 className="font-bold text-lg text-slate-900 dark:text-white">
                {t.health.recordHealth}
              </h3>
              <button
                onClick={() => setIsAddModalOpen(false)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSaveHealth} className="mt-5 space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Select Animal *
                  </label>
                  <select
                    value={formAnimalId}
                    onChange={e => setFormAnimalId(e.target.value)}
                    className="w-full rounded-xl border border-border bg-slate-50 px-3 py-2 text-xs dark:bg-slate-800 text-slate-800 dark:text-slate-200"
                  >
                    {animals.map(a => (
                      <option key={a.id} value={a.id}>
                        {a.tagNumber} - {a.name || a.breed}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Event Type
                  </label>
                  <select
                    value={formType}
                    onChange={e => setFormType(e.target.value as any)}
                    className="w-full rounded-xl border border-border bg-slate-50 px-3 py-2 text-xs dark:bg-slate-800 text-slate-800 dark:text-slate-200"
                  >
                    <option value="Vaccination">Vaccination</option>
                    <option value="Treatment">Treatment</option>
                    <option value="Deworming">Deworming</option>
                    <option value="Checkup">Routine Checkup</option>
                    <option value="Surgery">Surgery</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  {t.health.disease} *
                </label>
                <input
                  type="text"
                  required
                  value={formDisease}
                  onChange={e => setFormDisease(e.target.value)}
                  placeholder="e.g. Mastitis / FMD Vaccine / Deworming"
                  className="w-full rounded-xl border border-border bg-slate-50 px-3 py-2 text-xs dark:bg-slate-800 text-slate-800 dark:text-slate-200"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    {t.health.medication}
                  </label>
                  <input
                    type="text"
                    value={formMedication}
                    onChange={e => setFormMedication(e.target.value)}
                    placeholder="e.g. Cefa-Lak / Albendazole"
                    className="w-full rounded-xl border border-border bg-slate-50 px-3 py-2 text-xs dark:bg-slate-800 text-slate-800 dark:text-slate-200"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    {t.health.dosage}
                  </label>
                  <input
                    type="text"
                    value={formDosage}
                    onChange={e => setFormDosage(e.target.value)}
                    placeholder="e.g. 1 tube / 50 ml"
                    className="w-full rounded-xl border border-border bg-slate-50 px-3 py-2 text-xs dark:bg-slate-800 text-slate-800 dark:text-slate-200"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Withdrawal (Days)
                  </label>
                  <input
                    type="number"
                    value={formWithdrawalDays}
                    onChange={e => setFormWithdrawalDays(parseInt(e.target.value) || 0)}
                    className="w-full rounded-xl border border-border bg-slate-50 px-3 py-2 text-xs dark:bg-slate-800 text-slate-800 dark:text-slate-200"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    {t.health.cost}
                  </label>
                  <input
                    type="number"
                    value={formCost}
                    onChange={e => setFormCost(parseFloat(e.target.value) || 0)}
                    className="w-full rounded-xl border border-border bg-slate-50 px-3 py-2 text-xs dark:bg-slate-800 text-slate-800 dark:text-slate-200"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Status
                  </label>
                  <select
                    value={formStatus}
                    onChange={e => setFormStatus(e.target.value as any)}
                    className="w-full rounded-xl border border-border bg-slate-50 px-3 py-2 text-xs dark:bg-slate-800 text-slate-800 dark:text-slate-200"
                  >
                    <option value="Ongoing">Ongoing</option>
                    <option value="Resolved">Resolved</option>
                    <option value="Scheduled">Scheduled</option>
                  </select>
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
