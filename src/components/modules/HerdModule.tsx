'use client';

import React, { useState, useMemo, useEffect } from 'react';
import {
  Layers,
  Plus,
  Search,
  Filter,
  Eye,
  Edit2,
  Trash2,
  X,
  CheckCircle2,
  Calendar,
  Tag,
  Dna,
  Home as HomeIcon,
  QrCode,
  HeartPulse,
  Activity,
  ArrowUpDown,
  ChevronLeft,
  ChevronRight,
  ShieldAlert,
} from 'lucide-react';
import { useI18n } from '@/lib/i18n/context';
import { useTheme } from '@/lib/theme/context';
import { useAuth } from '@/lib/auth/context';
import { useData } from '@/lib/data/context';
import { Animal, AnimalStage, DateRangeFilter } from '@/lib/types';
import { ViewToggle, ViewMode } from '../common/ViewToggle';
import { DateRangePicker } from '../common/DateRangePicker';
import { ExportButtons } from '../common/ExportButtons';
import { ExportColumn } from '@/lib/export';

export function HerdModule() {
  const { t } = useI18n();
  const { activeColor } = useTheme();
  const { currentUser, isAdminOrChief } = useAuth();
  const { animals, addAnimal, updateAnimal, deleteAnimal, requestUpdateApproval, activeFarmId } = useData();

  // Set Grid View as DEFAULT
  const [viewMode, setViewMode] = useState<ViewMode>('grid');
  const [searchQuery, setSearchQuery] = useState('');
  const [stageFilter, setStageFilter] = useState<string>('all');
  const [breedFilter, setBreedFilter] = useState<string>('all');
  const [dateFilter, setDateFilter] = useState<DateRangeFilter>({ preset: 'all' });

  // Pagination for high scalability
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(15);

  // Modals
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [viewingAnimal, setViewingAnimal] = useState<Animal | null>(null);
  const [editingAnimal, setEditingAnimal] = useState<Animal | null>(null);
  const [approvalRequestedToast, setApprovalRequestedToast] = useState(false);

  // Close modals on ESC
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsAddModalOpen(false);
        setViewingAnimal(null);
        setEditingAnimal(null);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

const STANDARD_BREEDS = [
  'Sahiwal Purebred',
  'Holstein Friesian (HF)',
  'Nili-Ravi Champion',
  'Jersey Pure',
  'Crossbred (HF x Sahiwal)',
  'Cholistani Red',
  'Kundi Buffalo',
  'Australian Friesian',
  'Red Sindhi',
  'Other / Custom Breed',
];

  // Form State
  const [formTag, setFormTag] = useState('');
  const [formName, setFormName] = useState('');
  const [formBreed, setFormBreed] = useState('Sahiwal Purebred');
  const [customBreed, setCustomBreed] = useState('');
  const [isCustomBreed, setIsCustomBreed] = useState(false);
  const [formGender, setFormGender] = useState<'Female' | 'Male'>('Female');
  const [formDob, setFormDob] = useState('2022-01-01');
  const [formStage, setFormStage] = useState<AnimalStage>('Lactating');
  const [formWeight, setFormWeight] = useState<number>(450);
  const [formShed, setFormShed] = useState('Shed A - Main Milking Section');
  const [formRfid, setFormRfid] = useState('');
  const [formSire, setFormSire] = useState('');
  const [formDam, setFormDam] = useState('');
  const [formDailyAvg, setFormDailyAvg] = useState<number>(24);
  const [formBcs, setFormBcs] = useState<number>(3.5);
  const [formNotes, setFormNotes] = useState('');

  // Farm filtering
  const farmAnimals = useMemo(() => {
    if (activeFarmId === 'all') return animals;
    return animals.filter(a => !a.farmId || a.farmId === activeFarmId);
  }, [animals, activeFarmId]);

  // Filtering & Search
  const filteredAnimals = useMemo(() => {
    return farmAnimals.filter(a => {
      const matchSearch =
        a.tagNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
        a.breed.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (a.name && a.name.toLowerCase().includes(searchQuery.toLowerCase())) ||
        (a.rfidNumber && a.rfidNumber.toLowerCase().includes(searchQuery.toLowerCase())) ||
        (a.shedGroup && a.shedGroup.toLowerCase().includes(searchQuery.toLowerCase()));

      const matchStage = stageFilter === 'all' || a.stage === stageFilter;
      const matchBreed = breedFilter === 'all' || a.breed.toLowerCase().includes(breedFilter.toLowerCase());

      return matchSearch && matchStage && matchBreed;
    });
  }, [farmAnimals, searchQuery, stageFilter, breedFilter]);

  // Paginated Slicing
  const totalPages = Math.ceil(filteredAnimals.length / pageSize) || 1;
  const paginatedAnimals = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return filteredAnimals.slice(start, start + pageSize);
  }, [filteredAnimals, currentPage, pageSize]);

  const lactatingCount = farmAnimals.filter(a => a.stage === 'Lactating').length;
  const pregnantCount = farmAnimals.filter(a => a.stage === 'Pregnant').length;
  const dryCount = farmAnimals.filter(a => a.stage === 'Dry').length;

  const exportColumns: ExportColumn[] = [
    { header: 'Tag #', dataKey: 'tagNumber' },
    { header: 'Name', dataKey: 'name' },
    { header: 'Breed', dataKey: 'breed' },
    { header: 'Gender', dataKey: 'gender' },
    { header: 'Stage', dataKey: 'stage' },
    { header: 'Shed Group', dataKey: 'shedGroup' },
    { header: 'Daily Avg Milk (L)', dataKey: 'dailyAvgMilk' },
    { header: 'BCS Score', dataKey: 'bcsScore' },
    { header: 'Date of Birth', dataKey: 'dob' },
    { header: 'Status', dataKey: 'status' },
  ];

  const handleOpenAdd = () => {
    // Auto-calculate next highest tag number (e.g. SD-101 ... SD-110 -> SD-111)
    const existingNums = animals
      .map(a => {
        const match = a.tagNumber.match(/\d+/);
        return match ? parseInt(match[0], 10) : 0;
      })
      .filter(n => !isNaN(n) && n > 0);
    const maxNum = existingNums.length > 0 ? Math.max(...existingNums) : 100;
    const nextNum = maxNum + 1;

    setFormTag(`SD-${nextNum}`);
    setFormName('');
    setFormBreed('Sahiwal Purebred');
    setIsCustomBreed(false);
    setCustomBreed('');
    setFormGender('Female');
    setFormDob('2022-03-15');
    setFormStage('Lactating');
    setFormWeight(460);
    setFormShed('Shed A - Main Milking Section');
    setFormRfid(`982000418920${nextNum}`);
    setFormSire('Bull SD-001');
    setFormDam('Cow SD-080');
    setFormDailyAvg(25);
    setFormBcs(3.5);
    setFormNotes('');
    setIsAddModalOpen(true);
  };

  const handleOpenEdit = (animal: Animal) => {
    setEditingAnimal(animal);
    setFormTag(animal.tagNumber);
    setFormName(animal.name || '');
    if (STANDARD_BREEDS.includes(animal.breed)) {
      setFormBreed(animal.breed);
      setIsCustomBreed(false);
      setCustomBreed('');
    } else {
      setFormBreed('Other / Custom Breed');
      setIsCustomBreed(true);
      setCustomBreed(animal.breed);
    }
    setFormGender(animal.gender);
    setFormDob(animal.dob);
    setFormStage(animal.stage);
    setFormWeight(450);
    setFormShed(animal.shedGroup || 'Shed A - Main Milking Section');
    setFormRfid(animal.rfidNumber || '');
    setFormSire(animal.sireTag || '');
    setFormDam(animal.damTag || '');
    setFormDailyAvg(animal.dailyAvgMilk || 0);
    setFormBcs(animal.bcsScore || 3.5);
    setFormNotes(animal.notes || '');
  };

  const handleSaveAdd = (e: React.FormEvent) => {
    e.preventDefault();
    const finalBreed = isCustomBreed && customBreed.trim() ? customBreed.trim() : formBreed;
    addAnimal({
      tagNumber: formTag,
      name: formName || undefined,
      breed: finalBreed,
      gender: formGender,
      dob: formDob,
      stage: formStage,
      shedGroup: formShed,
      rfidNumber: formRfid,
      sireTag: formSire,
      damTag: formDam,
      dailyAvgMilk: Number(formDailyAvg),
      bcsScore: Number(formBcs),
      status: 'Active',
    });
    setIsAddModalOpen(false);
  };

  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingAnimal) return;

    const finalBreed = isCustomBreed && customBreed.trim() ? customBreed.trim() : formBreed;

    const updatedFields = {
      tagNumber: formTag,
      name: formName,
      breed: finalBreed,
      gender: formGender,
      dob: formDob,
      stage: formStage,
      shedGroup: formShed,
      rfidNumber: formRfid,
      sireTag: formSire,
      damTag: formDam,
      dailyAvgMilk: Number(formDailyAvg),
      bcsScore: Number(formBcs),
    };

    if (isAdminOrChief) {
      updateAnimal(editingAnimal.id, updatedFields);
      setEditingAnimal(null);
    } else {
      // Submit update request for Admin & Chief approval
      requestUpdateApproval({
        entityType: 'Herd',
        entityId: editingAnimal.id,
        entityTitle: `Animal #${formTag} (${formBreed})`,
        requestedByUserId: currentUser?.id || 'emp',
        requestedByUserName: currentUser?.fullName || 'Staff Member',
        requestedByUserRole: currentUser?.role || 'Staff',
        proposedChanges: updatedFields,
      });
      setEditingAnimal(null);
      setApprovalRequestedToast(true);
      setTimeout(() => setApprovalRequestedToast(false), 4000);
    }
  };

  return (
    <div className="space-y-5 pb-12">
      {/* Toast confirmation for update request */}
      {approvalRequestedToast && (
        <div className="fixed top-20 right-6 z-50 flex items-center gap-2 rounded-2xl border border-amber-300 bg-amber-50 p-4 shadow-xl text-amber-900 dark:border-amber-900/60 dark:bg-slate-900 dark:text-amber-300 animate-in slide-in-from-top-5">
          <ShieldAlert className="h-5 w-5 text-amber-600 shrink-0" />
          <div>
            <p className="font-bold text-xs">Update Request Submitted</p>
            <p className="text-[11px] opacity-90">Changes sent to Farm Admin & Chief for verification.</p>
          </div>
        </div>
      )}

      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5">
            <div
              className="flex h-9 w-9 items-center justify-center rounded-xl text-white shadow-sm"
              style={{ backgroundColor: activeColor.primary }}
            >
              <Layers className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white tracking-tight">
                {t.herd.title}
              </h1>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {animals.length} registered livestock across automated sheds
              </p>
            </div>
          </div>
        </div>

        {/* Controls */}
        <div className="flex flex-wrap items-center gap-2">
          <ViewToggle mode={viewMode} onChange={setViewMode} />
          <ExportButtons
            title="Saeed Dairies Livestock Register"
            filename="saeed_dairies_herd_register"
            columns={exportColumns}
            data={filteredAnimals}
          />
          <button
            onClick={handleOpenAdd}
            className="flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold text-white shadow-md transition hover:opacity-95"
            style={{ backgroundColor: activeColor.primary }}
          >
            <Plus className="h-4 w-4" />
            <span>{t.herd.registerAnimal}</span>
          </button>
        </div>
      </div>

      {/* KPI Stats */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="rounded-2xl border border-border bg-white p-4 shadow-sm dark:bg-slate-900">
          <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Total Herd</span>
          <h3 className="mt-1 text-2xl font-black text-slate-900 dark:text-white">{farmAnimals.length} Head</h3>
        </div>
        <div className="rounded-2xl border border-border bg-white p-4 shadow-sm dark:bg-slate-900">
          <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Lactating</span>
          <h3 className="mt-1 text-2xl font-black text-emerald-600">{lactatingCount} Active</h3>
        </div>
        <div className="rounded-2xl border border-border bg-white p-4 shadow-sm dark:bg-slate-900">
          <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Pregnant</span>
          <h3 className="mt-1 text-2xl font-black text-sky-600">{pregnantCount} Head</h3>
        </div>
        <div className="rounded-2xl border border-border bg-white p-4 shadow-sm dark:bg-slate-900">
          <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Dry & Youngstock</span>
          <h3 className="mt-1 text-2xl font-black text-amber-500">{dryCount} Head</h3>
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
            placeholder="Search by tag, breed, shed, RFID..."
            className="w-full rounded-xl border border-border bg-slate-50 py-2 pl-9 pr-3 text-xs dark:bg-slate-800 text-slate-800 dark:text-slate-200"
          />
        </div>

        <div className="flex w-full sm:w-auto items-center gap-2 overflow-x-auto">
          <select
            value={stageFilter}
            onChange={e => setStageFilter(e.target.value)}
            className="rounded-xl border border-border bg-slate-50 px-3 py-2 text-xs text-slate-700 dark:bg-slate-800 dark:text-slate-300"
          >
            <option value="all">All Stages</option>
            <option value="Lactating">Lactating</option>
            <option value="Pregnant">Pregnant</option>
            <option value="Dry">Dry</option>
            <option value="Heifer">Heifer</option>
            <option value="Calf">Calf</option>
            <option value="Breeding Bull">Breeding Bull</option>
          </select>

          <select
            value={breedFilter}
            onChange={e => setBreedFilter(e.target.value)}
            className="rounded-xl border border-border bg-slate-50 px-3 py-2 text-xs text-slate-700 dark:bg-slate-800 dark:text-slate-300"
          >
            <option value="all">All Breeds</option>
            <option value="Sahiwal">Sahiwal</option>
            <option value="Holstein">Holstein Friesian</option>
            <option value="Nili-Ravi">Nili-Ravi Buffalo</option>
            <option value="Jersey">Jersey</option>
            <option value="Crossbred">Crossbred</option>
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
                  <th className="px-4 py-3">Tag & Identification</th>
                  <th className="px-4 py-3">Genetics & Breed</th>
                  <th className="px-4 py-3">Stage</th>
                  <th className="px-4 py-3">Daily Yield</th>
                  <th className="px-4 py-3">BCS Score</th>
                  <th className="px-4 py-3">Housing Shed</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {paginatedAnimals.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-8 text-center text-slate-400">
                      No animal records matching search criteria.
                    </td>
                  </tr>
                ) : (
                  paginatedAnimals.map(a => (
                    <tr
                      key={a.id}
                      onClick={() => setViewingAnimal(a)}
                      className="hover:bg-slate-50/70 dark:hover:bg-slate-800/50 cursor-pointer transition"
                    >
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <span className="font-mono font-black text-sm text-slate-900 dark:text-white">
                            {a.tagNumber}
                          </span>
                          {a.name && (
                            <span className="text-slate-500 font-medium">({a.name})</span>
                          )}
                        </div>
                        {a.rfidNumber && (
                          <span className="font-mono text-[10px] text-slate-400 block">
                            RFID: {a.rfidNumber}
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        <p className="font-bold text-slate-800 dark:text-slate-200">{a.breed}</p>
                        <p className="text-[11px] text-slate-400">{a.gender} • Born {a.dob}</p>
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                            a.stage === 'Lactating'
                              ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                              : a.stage === 'Pregnant'
                              ? 'bg-sky-100 text-sky-800 dark:bg-sky-950 dark:text-sky-300'
                              : a.stage === 'Calf'
                              ? 'bg-purple-100 text-purple-800 dark:bg-purple-950 dark:text-purple-300'
                              : 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300'
                          }`}
                        >
                          {a.stage}
                        </span>
                      </td>
                      <td className="px-4 py-3 font-mono font-bold text-emerald-600 dark:text-emerald-400">
                        {a.dailyAvgMilk ? `${a.dailyAvgMilk} L/day` : '—'}
                      </td>
                      <td className="px-4 py-3 font-mono font-semibold">
                        <span className="rounded bg-slate-100 px-1.5 py-0.5 dark:bg-slate-800">
                          {a.bcsScore || 3.5} / 5.0
                        </span>
                      </td>
                      <td className="px-4 py-3 text-slate-600 dark:text-slate-300 font-medium">
                        {a.shedGroup}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <div
                          className="inline-flex items-center gap-1"
                          onClick={e => e.stopPropagation()}
                        >
                          <button
                            onClick={() => setViewingAnimal(a)}
                            className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200 transition"
                            title="Inspect Details"
                          >
                            <Eye className="h-4 w-4" />
                          </button>
                          <button
                            onClick={() => handleOpenEdit(a)}
                            className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-emerald-600 dark:hover:bg-slate-800 transition"
                            title="Edit Record"
                          >
                            <Edit2 className="h-4 w-4" />
                          </button>
                          {isAdminOrChief && (
                            <button
                              onClick={() => {
                                if (window.confirm(`Delete animal ${a.tagNumber}?`)) {
                                  deleteAnimal(a.id);
                                }
                              }}
                              className="rounded-lg p-1.5 text-slate-500 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/30 transition"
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
              Showing {paginatedAnimals.length} of {filteredAnimals.length} records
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
        /* GRID CARDS VIEW */
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {paginatedAnimals.map(a => (
            <div
              key={a.id}
              onClick={() => setViewingAnimal(a)}
              className="cursor-pointer rounded-2xl border border-border bg-white p-5 shadow-sm hover:border-emerald-500/40 hover:shadow-md transition dark:bg-slate-900"
            >
              <div className="flex items-center justify-between">
                <span className="font-mono font-black text-base text-slate-900 dark:text-white">
                  {a.tagNumber}
                </span>
                <span
                  className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                    a.stage === 'Lactating'
                      ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                      : 'bg-sky-100 text-sky-800 dark:bg-sky-950 dark:text-sky-300'
                  }`}
                >
                  {a.stage}
                </span>
              </div>
              <p className="mt-1 font-bold text-xs text-slate-700 dark:text-slate-200">
                {a.breed} {a.name ? `(${a.name})` : ''}
              </p>
              <div className="mt-3 grid grid-cols-2 gap-2 text-xs border-t border-border pt-3">
                <div>
                  <span className="text-slate-400 text-[10px]">Avg Yield:</span>
                  <p className="font-mono font-bold text-emerald-600">{a.dailyAvgMilk ? `${a.dailyAvgMilk} L` : '—'}</p>
                </div>
                <div>
                  <span className="text-slate-400 text-[10px]">BCS Score:</span>
                  <p className="font-mono font-bold text-slate-800 dark:text-slate-200">{a.bcsScore || 3.5}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* FULL DETAILS VIEW MODAL (ESC & Outside Click dismiss) */}
      {viewingAnimal && (
        <div
          onClick={e => {
            if (e.target === e.currentTarget) setViewingAnimal(null);
          }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm animate-in fade-in"
        >
          <div className="w-full max-w-2xl rounded-3xl border border-border bg-white p-6 shadow-2xl dark:bg-slate-900 animate-in zoom-in-95 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-border pb-4">
              <div className="flex items-center gap-3">
                <div
                  className="flex h-10 w-10 items-center justify-center rounded-2xl text-white font-bold text-sm shadow-md"
                  style={{ backgroundColor: activeColor.primary }}
                >
                  {viewingAnimal.tagNumber.slice(0, 3)}
                </div>
                <div>
                  <h3 className="font-black text-lg text-slate-900 dark:text-white">
                    {viewingAnimal.tagNumber} {viewingAnimal.name ? `— ${viewingAnimal.name}` : ''}
                  </h3>
                  <p className="text-xs text-slate-500">{viewingAnimal.breed} • {viewingAnimal.gender}</p>
                </div>
              </div>
              <button
                onClick={() => setViewingAnimal(null)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-5 grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs">
              <div className="rounded-xl bg-slate-50 p-3 dark:bg-slate-800">
                <span className="text-slate-400 text-[10px] uppercase font-bold">Production Stage</span>
                <p className="font-bold text-sm text-slate-900 dark:text-white mt-0.5">{viewingAnimal.stage}</p>
              </div>
              <div className="rounded-xl bg-slate-50 p-3 dark:bg-slate-800">
                <span className="text-slate-400 text-[10px] uppercase font-bold">Daily Milk Yield</span>
                <p className="font-bold text-sm text-emerald-600 mt-0.5">{viewingAnimal.dailyAvgMilk ? `${viewingAnimal.dailyAvgMilk} L/day` : '0 L'}</p>
              </div>
              <div className="rounded-xl bg-slate-50 p-3 dark:bg-slate-800">
                <span className="text-slate-400 text-[10px] uppercase font-bold">Body Condition Score</span>
                <p className="font-bold text-sm text-slate-900 dark:text-white mt-0.5">{viewingAnimal.bcsScore || 3.5} / 5.0</p>
              </div>
              <div className="rounded-xl bg-slate-50 p-3 dark:bg-slate-800">
                <span className="text-slate-400 text-[10px] uppercase font-bold">Housing Shed</span>
                <p className="font-semibold text-slate-900 dark:text-white mt-0.5">{viewingAnimal.shedGroup}</p>
              </div>
              <div className="rounded-xl bg-slate-50 p-3 dark:bg-slate-800">
                <span className="text-slate-400 text-[10px] uppercase font-bold">Date of Birth</span>
                <p className="font-mono font-semibold text-slate-900 dark:text-white mt-0.5">{viewingAnimal.dob}</p>
              </div>
              <div className="rounded-xl bg-slate-50 p-3 dark:bg-slate-800">
                <span className="text-slate-400 text-[10px] uppercase font-bold">Electronic RFID</span>
                <p className="font-mono font-semibold text-slate-900 dark:text-white mt-0.5">{viewingAnimal.rfidNumber || 'None'}</p>
              </div>
            </div>

            {/* Pedigree */}
            <div className="mt-4 rounded-2xl border border-border p-4 space-y-2 text-xs">
              <h4 className="font-bold text-slate-900 dark:text-white text-xs uppercase tracking-wider">
                Pedigree & Lineage
              </h4>
              <div className="grid grid-cols-2 gap-2 text-[11px]">
                <p><span className="text-slate-400">Sire (Father):</span> <span className="font-semibold">{viewingAnimal.sireTag || 'Standard Sahiwal AI'}</span></p>
                <p><span className="text-slate-400">Dam (Mother):</span> <span className="font-semibold">{viewingAnimal.damTag || 'SD Mother Cow'}</span></p>
              </div>
            </div>

            {/* Actions */}
            <div className="mt-6 flex justify-end gap-2 border-t border-border pt-4">
              <button
                onClick={() => {
                  handleOpenEdit(viewingAnimal);
                  setViewingAnimal(null);
                }}
                className="flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold text-white shadow-sm"
                style={{ backgroundColor: activeColor.primary }}
              >
                <Edit2 className="h-3.5 w-3.5" />
                <span>Edit Profile</span>
              </button>
              <button
                onClick={() => setViewingAnimal(null)}
                className="rounded-xl border border-border px-4 py-2 text-xs font-semibold text-slate-600 dark:text-slate-300"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* EDIT ANIMAL MODAL (ESC & Outside Click dismiss) */}
      {editingAnimal && (
        <div
          onClick={e => {
            if (e.target === e.currentTarget) setEditingAnimal(null);
          }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm animate-in fade-in"
        >
          <div className="w-full max-w-lg rounded-3xl border border-border bg-white p-6 shadow-2xl dark:bg-slate-900 animate-in zoom-in-95 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-border pb-4">
              <div>
                <h3 className="font-bold text-base text-slate-900 dark:text-white">
                  Edit Animal Profile ({editingAnimal.tagNumber})
                </h3>
                {!isAdminOrChief && (
                  <p className="text-[11px] text-amber-600 dark:text-amber-400 font-semibold">
                    Note: Edits will be submitted to Admin & Chief for sign-off.
                  </p>
                )}
              </div>
              <button
                onClick={() => setEditingAnimal(null)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSaveEdit} className="mt-4 space-y-3.5 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Tag Number *</label>
                  <input
                    type="text"
                    required
                    value={formTag}
                    onChange={e => setFormTag(e.target.value)}
                    className="w-full rounded-xl border border-border bg-slate-50 px-3 py-2 text-xs text-slate-800 dark:bg-slate-800 dark:text-slate-200"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Animal Name / Alias</label>
                  <input
                    type="text"
                    value={formName}
                    onChange={e => setFormName(e.target.value)}
                    placeholder="e.g. Sitara"
                    className="w-full rounded-xl border border-border bg-slate-50 px-3 py-2 text-xs text-slate-800 dark:bg-slate-800 dark:text-slate-200"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Breed</label>
                  <select
                    value={isCustomBreed ? 'Other / Custom Breed' : formBreed}
                    onChange={e => {
                      const val = e.target.value;
                      if (val === 'Other / Custom Breed') {
                        setIsCustomBreed(true);
                      } else {
                        setIsCustomBreed(false);
                        setFormBreed(val);
                      }
                    }}
                    className="w-full rounded-xl border border-border bg-slate-50 px-3 py-2 text-xs text-slate-800 dark:bg-slate-800 dark:text-slate-200"
                  >
                    {STANDARD_BREEDS.map(b => (
                      <option key={b} value={b}>
                        {b}
                      </option>
                    ))}
                  </select>
                  {isCustomBreed && (
                    <input
                      type="text"
                      required
                      placeholder="Type custom breed name..."
                      value={customBreed}
                      onChange={e => setCustomBreed(e.target.value)}
                      className="mt-1.5 w-full rounded-xl border border-emerald-500 bg-white px-3 py-1.5 text-xs text-slate-800 dark:bg-slate-800 dark:text-slate-200"
                    />
                  )}
                </div>
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Production Stage</label>
                  <select
                    value={formStage}
                    onChange={e => setFormStage(e.target.value as AnimalStage)}
                    className="w-full rounded-xl border border-border bg-slate-50 px-3 py-2 text-xs text-slate-800 dark:bg-slate-800 dark:text-slate-200"
                  >
                    <option value="Lactating">Lactating</option>
                    <option value="Pregnant">Pregnant</option>
                    <option value="Dry">Dry</option>
                    <option value="Heifer">Heifer</option>
                    <option value="Calf">Calf</option>
                    <option value="Breeding Bull">Breeding Bull</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Daily Yield (L)</label>
                  <input
                    type="number"
                    step="0.5"
                    value={formDailyAvg}
                    onChange={e => setFormDailyAvg(parseFloat(e.target.value) || 0)}
                    className="w-full rounded-xl border border-border bg-slate-50 px-3 py-2 text-xs text-slate-800 dark:bg-slate-800 dark:text-slate-200"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">BCS Score (1-5)</label>
                  <input
                    type="number"
                    step="0.25"
                    value={formBcs}
                    onChange={e => setFormBcs(parseFloat(e.target.value) || 3.0)}
                    className="w-full rounded-xl border border-border bg-slate-50 px-3 py-2 text-xs text-slate-800 dark:bg-slate-800 dark:text-slate-200"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Date of Birth</label>
                  <input
                    type="date"
                    value={formDob}
                    onChange={e => setFormDob(e.target.value)}
                    className="w-full rounded-xl border border-border bg-slate-50 px-3 py-2 text-xs text-slate-800 dark:bg-slate-800 dark:text-slate-200"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Housing Shed</label>
                <input
                  type="text"
                  value={formShed}
                  onChange={e => setFormShed(e.target.value)}
                  className="w-full rounded-xl border border-border bg-slate-50 px-3 py-2 text-xs text-slate-800 dark:bg-slate-800 dark:text-slate-200"
                />
              </div>

              <div className="flex justify-end gap-2 border-t border-border pt-4">
                <button
                  type="button"
                  onClick={() => setEditingAnimal(null)}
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

      {/* REGISTER NEW ANIMAL MODAL (ESC & Outside Click dismiss) */}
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
                Register New Animal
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
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Tag Number *</label>
                  <input
                    type="text"
                    required
                    value={formTag}
                    onChange={e => setFormTag(e.target.value)}
                    placeholder="SD-111"
                    className="w-full rounded-xl border border-border bg-slate-50 px-3 py-2 text-xs text-slate-800 dark:bg-slate-800 dark:text-slate-200"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Animal Name / Alias</label>
                  <input
                    type="text"
                    value={formName}
                    onChange={e => setFormName(e.target.value)}
                    placeholder="e.g. Gulbahar"
                    className="w-full rounded-xl border border-border bg-slate-50 px-3 py-2 text-xs text-slate-800 dark:bg-slate-800 dark:text-slate-200"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Breed</label>
                  <select
                    value={isCustomBreed ? 'Other / Custom Breed' : formBreed}
                    onChange={e => {
                      const val = e.target.value;
                      if (val === 'Other / Custom Breed') {
                        setIsCustomBreed(true);
                      } else {
                        setIsCustomBreed(false);
                        setFormBreed(val);
                      }
                    }}
                    className="w-full rounded-xl border border-border bg-slate-50 px-3 py-2 text-xs text-slate-800 dark:bg-slate-800 dark:text-slate-200"
                  >
                    {STANDARD_BREEDS.map(b => (
                      <option key={b} value={b}>
                        {b}
                      </option>
                    ))}
                  </select>
                  {isCustomBreed && (
                    <input
                      type="text"
                      required
                      placeholder="Type custom breed name..."
                      value={customBreed}
                      onChange={e => setCustomBreed(e.target.value)}
                      className="mt-1.5 w-full rounded-xl border border-emerald-500 bg-white px-3 py-1.5 text-xs text-slate-800 dark:bg-slate-800 dark:text-slate-200"
                    />
                  )}
                </div>
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Production Stage</label>
                  <select
                    value={formStage}
                    onChange={e => setFormStage(e.target.value as AnimalStage)}
                    className="w-full rounded-xl border border-border bg-slate-50 px-3 py-2 text-xs text-slate-800 dark:bg-slate-800 dark:text-slate-200"
                  >
                    <option value="Lactating">Lactating</option>
                    <option value="Pregnant">Pregnant</option>
                    <option value="Dry">Dry</option>
                    <option value="Heifer">Heifer</option>
                    <option value="Calf">Calf</option>
                    <option value="Breeding Bull">Breeding Bull</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Daily Milk (L)</label>
                  <input
                    type="number"
                    step="0.5"
                    value={formDailyAvg}
                    onChange={e => setFormDailyAvg(parseFloat(e.target.value) || 0)}
                    className="w-full rounded-xl border border-border bg-slate-50 px-3 py-2 text-xs text-slate-800 dark:bg-slate-800 dark:text-slate-200"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">BCS (1-5)</label>
                  <input
                    type="number"
                    step="0.25"
                    value={formBcs}
                    onChange={e => setFormBcs(parseFloat(e.target.value) || 3.0)}
                    className="w-full rounded-xl border border-border bg-slate-50 px-3 py-2 text-xs text-slate-800 dark:bg-slate-800 dark:text-slate-200"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Date of Birth</label>
                  <input
                    type="date"
                    value={formDob}
                    onChange={e => setFormDob(e.target.value)}
                    className="w-full rounded-xl border border-border bg-slate-50 px-3 py-2 text-xs text-slate-800 dark:bg-slate-800 dark:text-slate-200"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Housing Shed</label>
                <input
                  type="text"
                  value={formShed}
                  onChange={e => setFormShed(e.target.value)}
                  placeholder="Shed A - Main Milking Section"
                  className="w-full rounded-xl border border-border bg-slate-50 px-3 py-2 text-xs text-slate-800 dark:bg-slate-800 dark:text-slate-200"
                />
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
                  <span>Register Animal</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
