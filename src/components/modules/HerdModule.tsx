'use client';

import React, { useState, useMemo } from 'react';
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
  Home,
  QrCode,
  HeartPulse,
  Activity,
  ArrowUpDown,
  ChevronLeft,
  ChevronRight,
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
  const { currentUser } = useAuth();
  const { animals, addAnimal, updateAnimal, deleteAnimal } = useData();

  // Set List View as DEFAULT
  const [viewMode, setViewMode] = useState<ViewMode>('list');
  const [searchQuery, setSearchQuery] = useState('');
  const [stageFilter, setStageFilter] = useState<string>('all');
  const [breedFilter, setBreedFilter] = useState<string>('all');
  const [dateFilter, setDateFilter] = useState<DateRangeFilter>({ preset: 'all' });

  // Pagination for high scalability (thousands of animals)
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(15);

  // Modals
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [viewingAnimal, setViewingAnimal] = useState<Animal | null>(null);
  const [editingAnimal, setEditingAnimal] = useState<Animal | null>(null);

  // Form State
  const [formTag, setFormTag] = useState('');
  const [formName, setFormName] = useState('');
  const [formBreed, setFormBreed] = useState('Sahiwal Purebred');
  const [formGender, setFormGender] = useState<'Female' | 'Male'>('Female');
  const [formDob, setFormDob] = useState('2022-01-01');
  const [formStage, setFormStage] = useState<AnimalStage>('Lactating');
  const [formWeight, setFormWeight] = useState<number>(450);
  const [formShed, setFormShed] = useState('Shed A - Lactating');
  const [formRfid, setFormRfid] = useState('');
  const [formSire, setFormSire] = useState('');
  const [formDam, setFormDam] = useState('');
  const [formDailyAvg, setFormDailyAvg] = useState<number>(24);
  const [formBcs, setFormBcs] = useState<number>(3.5);
  const [formNotes, setFormNotes] = useState('');

  // Filtering & Search
  const filteredAnimals = useMemo(() => {
    return animals.filter(a => {
      const matchSearch =
        a.tagNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
        a.breed.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (a.name && a.name.toLowerCase().includes(searchQuery.toLowerCase())) ||
        (a.rfidTag && a.rfidTag.toLowerCase().includes(searchQuery.toLowerCase())) ||
        a.housingShed.toLowerCase().includes(searchQuery.toLowerCase());

      const matchStage = stageFilter === 'all' || a.stage === stageFilter;
      const matchBreed = breedFilter === 'all' || a.breed.toLowerCase().includes(breedFilter.toLowerCase());

      return matchSearch && matchStage && matchBreed;
    });
  }, [animals, searchQuery, stageFilter, breedFilter]);

  // Paginated Slicing
  const totalPages = Math.ceil(filteredAnimals.length / pageSize) || 1;
  const paginatedAnimals = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return filteredAnimals.slice(start, start + pageSize);
  }, [filteredAnimals, currentPage, pageSize]);

  const lactatingCount = animals.filter(a => a.stage === 'Lactating').length;
  const pregnantCount = animals.filter(a => a.stage === 'Pregnant').length;
  const dryCount = animals.filter(a => a.stage === 'Dry').length;

  const exportColumns: ExportColumn[] = [
    { header: 'Tag #', dataKey: 'tagNumber' },
    { header: 'Animal Name', dataKey: 'name' },
    { header: 'Breed', dataKey: 'breed' },
    { header: 'Gender', dataKey: 'gender' },
    { header: 'Date of Birth', dataKey: 'dateOfBirth' },
    { header: 'Stage', dataKey: 'stage' },
    { header: 'Shed / Pen', dataKey: 'housingShed' },
    { header: 'Daily Avg (L)', dataKey: 'dailyAvgMilk' },
    { header: 'BCS Rating', dataKey: 'bcsScore' },
    { header: 'RFID Chip #', dataKey: 'rfidTag' },
    { header: 'Sire / Dam', dataKey: 'sireTag' },
  ];

  const handleOpenAdd = () => {
    setFormTag(`SD-${Math.floor(100 + Math.random() * 900)}`);
    setFormName('');
    setFormBreed('Sahiwal Purebred');
    setFormGender('Female');
    setFormDob('2022-03-15');
    setFormStage('Lactating');
    setFormWeight(460);
    setFormShed('Shed A - Main Milking');
    setFormRfid(`982000${Math.floor(1000000 + Math.random() * 9000000)}`);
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
    setFormBreed(animal.breed);
    setFormGender(animal.gender);
    setFormDob(animal.dateOfBirth);
    setFormStage(animal.stage);
    setFormWeight(animal.weightKg || 450);
    setFormShed(animal.housingShed);
    setFormRfid(animal.rfidTag || '');
    setFormSire(animal.sireTag || '');
    setFormDam(animal.damTag || '');
    setFormDailyAvg(animal.dailyAvgMilk || 0);
    setFormBcs(animal.bcsScore || 3.5);
    setFormNotes(animal.notes || '');
  };

  const handleSaveAdd = (e: React.FormEvent) => {
    e.preventDefault();
    addAnimal({
      tagNumber: formTag,
      name: formName || undefined,
      breed: formBreed,
      gender: formGender,
      dateOfBirth: formDob,
      stage: formStage,
      weightKg: Number(formWeight),
      housingShed: formShed,
      rfidTag: formRfid,
      sireTag: formSire,
      damTag: formDam,
      dailyAvgMilk: Number(formDailyAvg),
      bcsScore: Number(formBcs),
      status: 'Active',
      notes: formNotes,
    });
    setIsAddModalOpen(false);
  };

  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingAnimal) return;
    updateAnimal(editingAnimal.id, {
      tagNumber: formTag,
      name: formName,
      breed: formBreed,
      gender: formGender,
      dateOfBirth: formDob,
      stage: formStage,
      weightKg: Number(formWeight),
      housingShed: formShed,
      rfidTag: formRfid,
      sireTag: formSire,
      damTag: formDam,
      dailyAvgMilk: Number(formDailyAvg),
      bcsScore: Number(formBcs),
      notes: formNotes,
    });
    setEditingAnimal(null);
    if (viewingAnimal && viewingAnimal.id === editingAnimal.id) {
      setViewingAnimal({
        ...viewingAnimal,
        tagNumber: formTag,
        name: formName,
        breed: formBreed,
        stage: formStage,
        dailyAvgMilk: Number(formDailyAvg),
        bcsScore: Number(formBcs),
        housingShed: formShed,
        notes: formNotes,
      });
    }
  };

  const handleDelete = (id: string, tag: string) => {
    if (window.confirm(`Are you sure you want to permanently remove animal ${tag}?`)) {
      deleteAnimal(id);
      if (viewingAnimal?.id === id) setViewingAnimal(null);
      if (editingAnimal?.id === id) setEditingAnimal(null);
    }
  };

  return (
    <div className="space-y-5 pb-12">
      {/* Header & Controls */}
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
                {t.modules.herd}
              </h1>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {animals.length} registered herd animals • Click any row for full profile & pedigree
              </p>
            </div>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex flex-wrap items-center gap-2">
          <ViewToggle mode={viewMode} onChange={setViewMode} />
          <DateRangePicker value={dateFilter} onChange={setDateFilter} />
          <ExportButtons
            title="Saeed Dairies - Complete Herd Master Registry"
            subtitle="Pedigree, lactation stages, and individual yield metrics"
            filename="saeed_dairies_herd_master"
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

      {/* Minimal Stat Bar */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="rounded-2xl border border-border bg-white p-3.5 shadow-sm dark:bg-slate-900">
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Total Herd</span>
          <p className="mt-0.5 text-xl font-black text-slate-900 dark:text-white">{animals.length}</p>
        </div>
        <div className="rounded-2xl border border-border bg-white p-3.5 shadow-sm dark:bg-slate-900">
          <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-600">Lactating Cows</span>
          <p className="mt-0.5 text-xl font-black text-emerald-600">{lactatingCount}</p>
        </div>
        <div className="rounded-2xl border border-border bg-white p-3.5 shadow-sm dark:bg-slate-900">
          <span className="text-[10px] font-bold uppercase tracking-wider text-purple-600">Pregnant Cows</span>
          <p className="mt-0.5 text-xl font-black text-purple-600">{pregnantCount}</p>
        </div>
        <div className="rounded-2xl border border-border bg-white p-3.5 shadow-sm dark:bg-slate-900">
          <span className="text-[10px] font-bold uppercase tracking-wider text-amber-600">Dry / Heifers</span>
          <p className="mt-0.5 text-xl font-black text-amber-600">{dryCount + animals.filter(a => a.stage === 'Heifer').length}</p>
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="grid grid-cols-1 gap-2.5 rounded-2xl border border-border bg-white p-2.5 shadow-sm dark:bg-slate-900 sm:grid-cols-4">
        <div className="relative sm:col-span-2">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={e => {
              setSearchQuery(e.target.value);
              setCurrentPage(1);
            }}
            placeholder="Search by Tag #, Name, Breed, RFID, or Shed..."
            className="w-full rounded-xl border border-border bg-slate-50 py-2 pl-9 pr-3 text-xs text-slate-800 focus:outline-none dark:bg-slate-800 dark:text-slate-200"
          />
        </div>

        <div>
          <select
            value={stageFilter}
            onChange={e => {
              setStageFilter(e.target.value);
              setCurrentPage(1);
            }}
            className="w-full rounded-xl border border-border bg-slate-50 px-3 py-2 text-xs font-medium text-slate-800 dark:bg-slate-800 dark:text-slate-200"
          >
            <option value="all">All Production Stages</option>
            <option value="Lactating">Lactating</option>
            <option value="Pregnant">Pregnant</option>
            <option value="Dry">Dry</option>
            <option value="Heifer">Heifer</option>
            <option value="Calf">Calf</option>
            <option value="Breeding Bull">Breeding Bull</option>
          </select>
        </div>

        <div>
          <select
            value={breedFilter}
            onChange={e => {
              setBreedFilter(e.target.value);
              setCurrentPage(1);
            }}
            className="w-full rounded-xl border border-border bg-slate-50 px-3 py-2 text-xs font-medium text-slate-800 dark:bg-slate-800 dark:text-slate-200"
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

      {/* Main Content: LIST VIEW (Default) vs GRID */}
      {viewMode === 'list' ? (
        <div className="overflow-hidden rounded-2xl border border-border bg-white shadow-sm dark:bg-slate-900">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-600 dark:text-slate-300">
              <thead className="border-b border-border bg-slate-50 text-[11px] font-bold text-slate-700 uppercase tracking-wider dark:bg-slate-800 dark:text-slate-300">
                <tr>
                  <th className="px-4 py-3">Tag / RFID</th>
                  <th className="px-4 py-3">Breed & Gender</th>
                  <th className="px-4 py-3">Stage</th>
                  <th className="px-4 py-3">Daily Yield</th>
                  <th className="px-4 py-3">BCS</th>
                  <th className="px-4 py-3">Shed Location</th>
                  <th className="px-4 py-3">Age</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {paginatedAnimals.map(animal => (
                  <tr
                    key={animal.id}
                    onClick={() => setViewingAnimal(animal)}
                    className="cursor-pointer hover:bg-slate-50/80 dark:hover:bg-slate-800/50 transition"
                  >
                    <td className="px-4 py-3">
                      <div className="font-mono font-bold text-slate-900 dark:text-white">
                        {animal.tagNumber}
                      </div>
                      {animal.name && <div className="text-[11px] text-slate-400">{animal.name}</div>}
                    </td>
                    <td className="px-4 py-3">
                      <div className="font-semibold text-slate-800 dark:text-slate-200">{animal.breed}</div>
                      <div className="text-[10px] text-slate-400">{animal.gender}</div>
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                          animal.stage === 'Lactating'
                            ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300'
                            : animal.stage === 'Pregnant'
                            ? 'bg-purple-100 text-purple-800 dark:bg-purple-950/60 dark:text-purple-300'
                            : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300'
                        }`}
                      >
                        {animal.stage}
                      </span>
                    </td>
                    <td className="px-4 py-3 font-bold text-emerald-600 dark:text-emerald-400">
                      {animal.dailyAvgMilk ? `${animal.dailyAvgMilk} L/day` : '—'}
                    </td>
                    <td className="px-4 py-3 font-bold">{animal.bcsScore || '3.5'}</td>
                    <td className="px-4 py-3 text-slate-500">{animal.housingShed}</td>
                    <td className="px-4 py-3 text-slate-400 font-mono text-[11px]">{animal.dateOfBirth}</td>
                    <td className="px-4 py-3 text-right" onClick={e => e.stopPropagation()}>
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          onClick={() => setViewingAnimal(animal)}
                          title="View Details"
                          className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800"
                        >
                          <Eye className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => handleOpenEdit(animal)}
                          title="Edit Profile"
                          className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-emerald-600 dark:hover:bg-slate-800"
                        >
                          <Edit2 className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(animal.id, animal.tagNumber)}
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

          {/* Pagination Controls */}
          <div className="flex items-center justify-between border-t border-border px-4 py-3 text-xs text-slate-500">
            <div>
              Showing {paginatedAnimals.length} of {filteredAnimals.length} animals
            </div>
            <div className="flex items-center gap-2">
              <button
                disabled={currentPage === 1}
                onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                className="rounded-lg border border-border p-1.5 disabled:opacity-30 hover:bg-slate-50 dark:hover:bg-slate-800"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <span className="font-semibold">
                Page {currentPage} of {totalPages}
              </span>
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
          {paginatedAnimals.map(animal => (
            <div
              key={animal.id}
              onClick={() => setViewingAnimal(animal)}
              className="cursor-pointer rounded-2xl border border-border bg-white p-5 shadow-sm transition hover:shadow-md dark:bg-slate-900 card-hover-glow flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between">
                  <span className="font-mono text-sm font-bold text-slate-900 dark:text-white">
                    {animal.tagNumber}
                  </span>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                      animal.stage === 'Lactating'
                        ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300'
                        : 'bg-purple-100 text-purple-800 dark:bg-purple-950/60 dark:text-purple-300'
                    }`}
                  >
                    {animal.stage}
                  </span>
                </div>
                <h3 className="mt-2 text-base font-bold text-slate-800 dark:text-slate-100">
                  {animal.name || animal.breed}
                </h3>
                <p className="text-xs text-slate-400">{animal.breed} • {animal.gender}</p>

                <div className="mt-3 grid grid-cols-2 gap-2 rounded-xl bg-slate-50 p-2.5 text-xs dark:bg-slate-800/60">
                  <div>
                    <span className="block text-[10px] text-slate-400">Daily Milk:</span>
                    <span className="font-bold text-emerald-600">{animal.dailyAvgMilk ? `${animal.dailyAvgMilk} L` : '—'}</span>
                  </div>
                  <div>
                    <span className="block text-[10px] text-slate-400">BCS Score:</span>
                    <span className="font-bold text-slate-800 dark:text-slate-200">{animal.bcsScore || '3.5'} / 5.0</span>
                  </div>
                </div>
              </div>

              <div className="mt-4 flex items-center justify-between border-t border-border pt-3 text-[11px] text-slate-400" onClick={e => e.stopPropagation()}>
                <span>{animal.housingShed}</span>
                <div className="flex items-center gap-2">
                  <button onClick={() => handleOpenEdit(animal)} className="text-emerald-600 hover:underline font-semibold">
                    Edit
                  </button>
                  <button onClick={() => handleDelete(animal.id, animal.tagNumber)} className="text-rose-500 hover:text-rose-700">
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* FULL DETAILS VIEW MODAL */}
      {viewingAnimal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm animate-in fade-in">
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
                <p className="font-semibold text-slate-900 dark:text-white mt-0.5">{viewingAnimal.housingShed}</p>
              </div>
              <div className="rounded-xl bg-slate-50 p-3 dark:bg-slate-800">
                <span className="text-slate-400 text-[10px] uppercase font-bold">Date of Birth</span>
                <p className="font-mono font-semibold text-slate-900 dark:text-white mt-0.5">{viewingAnimal.dateOfBirth}</p>
              </div>
              <div className="rounded-xl bg-slate-50 p-3 dark:bg-slate-800">
                <span className="text-slate-400 text-[10px] uppercase font-bold">Live Weight</span>
                <p className="font-semibold text-slate-900 dark:text-white mt-0.5">{viewingAnimal.weightKg || 450} kg</p>
              </div>
            </div>

            {/* Pedigree & Identification */}
            <div className="mt-4 rounded-2xl border border-border p-4 space-y-2 text-xs">
              <h4 className="font-bold text-slate-900 dark:text-white text-xs uppercase tracking-wider">
                Pedigree & Electronic Identification
              </h4>
              <div className="grid grid-cols-3 gap-2 text-[11px]">
                <p><span className="text-slate-400">RFID Tag:</span> <span className="font-mono font-bold">{viewingAnimal.rfidTag || 'None'}</span></p>
                <p><span className="text-slate-400">Sire (Father):</span> <span className="font-semibold">{viewingAnimal.sireTag || 'Standard'}</span></p>
                <p><span className="text-slate-400">Dam (Mother):</span> <span className="font-semibold">{viewingAnimal.damTag || 'Standard'}</span></p>
              </div>
              {viewingAnimal.notes && (
                <p className="pt-2 text-slate-500 border-t border-border"><span className="font-bold">Veterinary Notes:</span> {viewingAnimal.notes}</p>
              )}
            </div>

            {/* Modal Actions */}
            <div className="mt-6 flex justify-end gap-2 border-t border-border pt-4">
              <button
                onClick={() => {
                  handleOpenEdit(viewingAnimal);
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

      {/* EDIT ANIMAL MODAL (Super Admin update anytime) */}
      {editingAnimal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm animate-in fade-in">
          <div className="w-full max-w-lg rounded-3xl border border-border bg-white p-6 shadow-2xl dark:bg-slate-900 animate-in zoom-in-95 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-border pb-4">
              <h3 className="font-bold text-base text-slate-900 dark:text-white">
                Edit Animal Profile ({editingAnimal.tagNumber})
              </h3>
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
                    className="w-full rounded-xl border border-border bg-slate-50 px-3 py-2 text-xs text-slate-800 dark:bg-slate-800 dark:text-slate-200"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Breed</label>
                  <input
                    type="text"
                    value={formBreed}
                    onChange={e => setFormBreed(e.target.value)}
                    className="w-full rounded-xl border border-border bg-slate-50 px-3 py-2 text-xs text-slate-800 dark:bg-slate-800 dark:text-slate-200"
                  />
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
                    onChange={e => setFormDailyAvg(parseFloat(e.target.value))}
                    className="w-full rounded-xl border border-border bg-slate-50 px-3 py-2 text-xs text-slate-800 dark:bg-slate-800 dark:text-slate-200"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">BCS (1-5)</label>
                  <input
                    type="number"
                    step="0.25"
                    value={formBcs}
                    onChange={e => setFormBcs(parseFloat(e.target.value))}
                    className="w-full rounded-xl border border-border bg-slate-50 px-3 py-2 text-xs text-slate-800 dark:bg-slate-800 dark:text-slate-200"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Live Weight (kg)</label>
                  <input
                    type="number"
                    value={formWeight}
                    onChange={e => setFormWeight(parseFloat(e.target.value))}
                    className="w-full rounded-xl border border-border bg-slate-50 px-3 py-2 text-xs text-slate-800 dark:bg-slate-800 dark:text-slate-200"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Housing Shed</label>
                  <input
                    type="text"
                    value={formShed}
                    onChange={e => setFormShed(e.target.value)}
                    className="w-full rounded-xl border border-border bg-slate-50 px-3 py-2 text-xs text-slate-800 dark:bg-slate-800 dark:text-slate-200"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">RFID Chip Tag</label>
                  <input
                    type="text"
                    value={formRfid}
                    onChange={e => setFormRfid(e.target.value)}
                    className="w-full rounded-xl border border-border bg-slate-50 px-3 py-2 text-xs text-slate-800 dark:bg-slate-800 dark:text-slate-200"
                  />
                </div>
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

      {/* REGISTER NEW ANIMAL MODAL */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm animate-in fade-in">
          <div className="w-full max-w-lg rounded-3xl border border-border bg-white p-6 shadow-2xl dark:bg-slate-900 animate-in zoom-in-95 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-border pb-4">
              <h3 className="font-bold text-base text-slate-900 dark:text-white">
                {t.herd.registerAnimal}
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
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Animal Name</label>
                  <input
                    type="text"
                    value={formName}
                    onChange={e => setFormName(e.target.value)}
                    placeholder="Gulbahar"
                    className="w-full rounded-xl border border-border bg-slate-50 px-3 py-2 text-xs text-slate-800 dark:bg-slate-800 dark:text-slate-200"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Breed</label>
                  <select
                    value={formBreed}
                    onChange={e => setFormBreed(e.target.value)}
                    className="w-full rounded-xl border border-border bg-slate-50 px-3 py-2 text-xs text-slate-800 dark:bg-slate-800 dark:text-slate-200"
                  >
                    <option value="Sahiwal Purebred">Sahiwal Purebred</option>
                    <option value="Holstein Friesian (HF)">Holstein Friesian (HF)</option>
                    <option value="Nili-Ravi Champion">Nili-Ravi Champion Buffalo</option>
                    <option value="Jersey Pure">Jersey Pure</option>
                    <option value="Crossbred (HF x Sahiwal)">Crossbred (HF x Sahiwal)</option>
                  </select>
                </div>
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Stage</label>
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
                    value={formDailyAvg}
                    onChange={e => setFormDailyAvg(parseFloat(e.target.value))}
                    className="w-full rounded-xl border border-border bg-slate-50 px-3 py-2 text-xs text-slate-800 dark:bg-slate-800 dark:text-slate-200"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">BCS (1-5)</label>
                  <input
                    type="number"
                    step="0.25"
                    value={formBcs}
                    onChange={e => setFormBcs(parseFloat(e.target.value))}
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
                  placeholder="Shed A - Lactating Section"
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
                  className="rounded-xl px-5 py-2 font-bold text-white shadow-md"
                  style={{ backgroundColor: activeColor.primary }}
                >
                  Register Animal
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
