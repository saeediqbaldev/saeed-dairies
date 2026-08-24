'use client';

import React, { useState } from 'react';
import {
  Layers,
  Plus,
  Search,
  Filter,
  Eye,
  Edit2,
  Trash2,
  QrCode,
  Tag,
  ShieldCheck,
  Heart,
  Droplets,
  Calendar,
  X,
  Check,
} from 'lucide-react';
import { useI18n } from '@/lib/i18n/context';
import { useTheme } from '@/lib/theme/context';
import { useData } from '@/lib/data/context';
import { Animal, AnimalStage, DateRangeFilter } from '@/lib/types';
import { ViewToggle, ViewMode } from '../common/ViewToggle';
import { DateRangePicker } from '../common/DateRangePicker';
import { ExportButtons } from '../common/ExportButtons';
import { ExportColumn } from '@/lib/export';

export function HerdModule() {
  const { t } = useI18n();
  const { activeColor } = useTheme();
  const { animals, addAnimal, updateAnimal, deleteAnimal } = useData();

  const [viewMode, setViewMode] = useState<ViewMode>('grid');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedStage, setSelectedStage] = useState<string>('all');
  const [selectedBreed, setSelectedBreed] = useState<string>('all');
  const [dateFilter, setDateFilter] = useState<DateRangeFilter>({ preset: 'all' });

  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [selectedAnimal, setSelectedAnimal] = useState<Animal | null>(null);

  // Form State
  const [formTag, setFormTag] = useState('');
  const [formName, setFormName] = useState('');
  const [formSpecies, setFormSpecies] = useState<'Cow' | 'Buffalo'>('Cow');
  const [formBreed, setFormBreed] = useState('Sahiwal Purebred');
  const [formGender, setFormGender] = useState<'Female' | 'Male'>('Female');
  const [formDob, setFormDob] = useState('2022-01-01');
  const [formStage, setFormStage] = useState<AnimalStage>('Lactating');
  const [formShed, setFormShed] = useState('Shed A - Lactating High Yield');
  const [formDam, setFormDam] = useState('');
  const [formSire, setFormSire] = useState('');
  const [formRfid, setFormRfid] = useState('');
  const [formPrice, setFormPrice] = useState<number>(250000);
  const [formPhoto, setFormPhoto] = useState(
    'https://images.unsplash.com/photo-1570042225831-d98fa7577f1e?w=500&auto=format&fit=crop&q=80'
  );

  // Filter animals
  const filteredAnimals = animals.filter(a => {
    const matchSearch =
      a.tagNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (a.name && a.name.toLowerCase().includes(searchQuery.toLowerCase())) ||
      a.breed.toLowerCase().includes(searchQuery.toLowerCase()) ||
      a.shedGroup.toLowerCase().includes(searchQuery.toLowerCase());

    const matchStage = selectedStage === 'all' || a.stage === selectedStage;
    const matchBreed = selectedBreed === 'all' || a.breed.includes(selectedBreed);

    return matchSearch && matchStage && matchBreed;
  });

  const exportColumns: ExportColumn[] = [
    { header: 'Tag Number', dataKey: 'tagNumber' },
    { header: 'Name', dataKey: 'name' },
    { header: 'Species', dataKey: 'species' },
    { header: 'Breed', dataKey: 'breed' },
    { header: 'Stage', dataKey: 'stage' },
    { header: 'Shed / Group', dataKey: 'shedGroup' },
    { header: 'BCS Score', dataKey: 'bcsScore' },
    { header: 'Daily Milk (L)', dataKey: 'dailyAvgMilk' },
    { header: 'Date of Birth', dataKey: 'dob' },
    { header: 'RFID Code', dataKey: 'rfidNumber' },
  ];

  const handleCreateAnimal = (e: React.FormEvent) => {
    e.preventDefault();
    addAnimal({
      tagNumber: formTag || `SD-${Math.floor(100 + Math.random() * 900)}`,
      name: formName,
      species: formSpecies,
      breed: formBreed,
      gender: formGender,
      dob: formDob,
      stage: formStage,
      shedGroup: formShed,
      damTag: formDam,
      sireTag: formSire,
      rfidNumber: formRfid || `982000${Math.floor(100000000 + Math.random() * 900000000)}`,
      photoUrl: formPhoto,
      status: 'Active',
      purchasePrice: Number(formPrice),
      bcsScore: 3.5,
      dailyAvgMilk: formStage === 'Lactating' ? 22.5 : 0.0,
    });
    setIsAddModalOpen(false);
    // Reset form
    setFormTag('');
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
              style={{ backgroundColor: activeColor.primary }}
            >
              <Layers className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white">
                {t.modules.herd}
              </h1>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {t.modules.herdDesc}
              </p>
            </div>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex flex-wrap items-center gap-2">
          <ViewToggle mode={viewMode} onChange={setViewMode} />
          <DateRangePicker value={dateFilter} onChange={setDateFilter} />
          <ExportButtons
            title="Saeed Dairies - Herd Inventory Report"
            subtitle="Full livestock pedigree, lactation and housing registry"
            filename="saeed_dairies_herd"
            columns={exportColumns}
            data={filteredAnimals}
          />
          <button
            onClick={() => setIsAddModalOpen(true)}
            className="flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold text-white shadow-md transition hover:opacity-95"
            style={{ backgroundColor: activeColor.primary }}
          >
            <Plus className="h-4 w-4" />
            <span>{t.herd.registerAnimal}</span>
          </button>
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
            placeholder={`${t.common.search} (Tag, Name, Breed, Shed)...`}
            className="w-full rounded-xl border border-border bg-slate-50 py-2 pl-9 pr-3 text-xs dark:bg-slate-800 text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
          />
        </div>

        <div>
          <select
            value={selectedStage}
            onChange={e => setSelectedStage(e.target.value)}
            className="w-full rounded-xl border border-border bg-slate-50 px-3 py-2 text-xs font-medium dark:bg-slate-800 text-slate-800 dark:text-slate-200"
          >
            <option value="all">All Stages ({animals.length})</option>
            <option value="Lactating">Lactating ({animals.filter(a => a.stage === 'Lactating').length})</option>
            <option value="Pregnant">Pregnant ({animals.filter(a => a.stage === 'Pregnant').length})</option>
            <option value="Dry">Dry ({animals.filter(a => a.stage === 'Dry').length})</option>
            <option value="Heifer">Heifer ({animals.filter(a => a.stage === 'Heifer').length})</option>
            <option value="Calf">Calf ({animals.filter(a => a.stage === 'Calf').length})</option>
            <option value="Breeding Bull">Breeding Bull ({animals.filter(a => a.stage === 'Breeding Bull').length})</option>
          </select>
        </div>

        <div>
          <select
            value={selectedBreed}
            onChange={e => setSelectedBreed(e.target.value)}
            className="w-full rounded-xl border border-border bg-slate-50 px-3 py-2 text-xs font-medium dark:bg-slate-800 text-slate-800 dark:text-slate-200"
          >
            <option value="all">All Breeds</option>
            <option value="Sahiwal">Sahiwal Purebred</option>
            <option value="Holstein">Holstein Friesian</option>
            <option value="Nili-Ravi">Nili-Ravi Buffalo</option>
            <option value="Jersey">Jersey</option>
            <option value="Cholistani">Cholistani</option>
          </select>
        </div>
      </div>

      {/* Main View: Grid vs List */}
      {viewMode === 'grid' ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
          {filteredAnimals.map(animal => (
            <div
              key={animal.id}
              className="group overflow-hidden rounded-3xl border border-border bg-white shadow-sm transition hover:shadow-lg dark:bg-slate-900 card-hover-glow flex flex-col"
            >
              {/* Photo & Stage Badge */}
              <div className="relative h-44 w-full bg-slate-100 dark:bg-slate-800">
                {animal.photoUrl ? (
                  <img
                    src={animal.photoUrl}
                    alt={animal.tagNumber}
                    className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center text-slate-400 font-bold text-2xl">
                    {animal.tagNumber}
                  </div>
                )}

                <div className="absolute top-3 left-3 flex items-center gap-1.5 rounded-full bg-black/60 px-2.5 py-1 text-[11px] font-bold text-white backdrop-blur-md">
                  <Tag className="h-3 w-3 text-emerald-400" />
                  <span>{animal.tagNumber}</span>
                </div>

                <div
                  className={`absolute top-3 right-3 rounded-full px-2.5 py-1 text-[10px] font-bold shadow-md ${
                    animal.stage === 'Lactating'
                      ? 'bg-emerald-500 text-white'
                      : animal.stage === 'Pregnant'
                      ? 'bg-sky-500 text-white'
                      : animal.stage === 'Dry'
                      ? 'bg-amber-500 text-white'
                      : animal.stage === 'Calf'
                      ? 'bg-purple-500 text-white'
                      : 'bg-slate-700 text-white'
                  }`}
                >
                  {animal.stage}
                </div>
              </div>

              {/* Card Details */}
              <div className="flex flex-1 flex-col justify-between p-4">
                <div>
                  <div className="flex items-center justify-between">
                    <h3 className="font-bold text-base text-slate-900 dark:text-white truncate">
                      {animal.name || animal.tagNumber}
                    </h3>
                    <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                      {animal.species}
                    </span>
                  </div>

                  <p className="mt-1 text-xs text-emerald-700 dark:text-emerald-400 font-medium">
                    {animal.breed}
                  </p>
                  <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400 truncate">
                    {animal.shedGroup}
                  </p>

                  <div className="mt-3 grid grid-cols-2 gap-2 rounded-xl bg-slate-50 p-2.5 text-xs dark:bg-slate-800/60">
                    <div>
                      <span className="block text-[10px] text-slate-400">Daily Milk</span>
                      <span className="font-bold text-slate-800 dark:text-slate-200">
                        {animal.dailyAvgMilk > 0 ? `${animal.dailyAvgMilk} L/day` : 'Dry'}
                      </span>
                    </div>
                    <div>
                      <span className="block text-[10px] text-slate-400">BCS Score</span>
                      <span className="font-bold text-emerald-600 dark:text-emerald-400">
                        {animal.bcsScore} / 5.0
                      </span>
                    </div>
                  </div>
                </div>

                {/* Card Actions */}
                <div className="mt-4 flex items-center justify-between border-t border-border pt-3">
                  <span className="text-[10px] font-mono text-slate-400">
                    RFID: {animal.rfidNumber?.slice(-6)}
                  </span>

                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => setSelectedAnimal(animal)}
                      className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-900 dark:hover:bg-slate-800 dark:hover:text-white"
                      title="View Pedigree & History"
                    >
                      <Eye className="h-4 w-4" />
                    </button>
                    <button
                      onClick={() => deleteAnimal(animal.id)}
                      className="rounded-lg p-1.5 text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/30"
                      title="Delete"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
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
                  <th className="px-4 py-3.5">Tag & Name</th>
                  <th className="px-4 py-3.5">Breed & Species</th>
                  <th className="px-4 py-3.5">Lactation Stage</th>
                  <th className="px-4 py-3.5">Shed / Pen</th>
                  <th className="px-4 py-3.5">Daily Yield</th>
                  <th className="px-4 py-3.5">BCS Score</th>
                  <th className="px-4 py-3.5">Sire & Dam</th>
                  <th className="px-4 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {filteredAnimals.map(animal => (
                  <tr key={animal.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/50 transition">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2.5">
                        <div className="h-9 w-9 shrink-0 overflow-hidden rounded-xl bg-slate-100">
                          {animal.photoUrl ? (
                            <img src={animal.photoUrl} alt="" className="h-full w-full object-cover" />
                          ) : (
                            <div className="flex h-full w-full items-center justify-center font-bold text-slate-400">
                              {animal.tagNumber.slice(0, 2)}
                            </div>
                          )}
                        </div>
                        <div>
                          <p className="font-bold text-slate-900 dark:text-white">
                            {animal.tagNumber}
                          </p>
                          <p className="text-[11px] text-slate-400">{animal.name || 'Unnamed'}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-semibold text-slate-800 dark:text-slate-200">{animal.breed}</p>
                      <p className="text-[10px] text-slate-400">{animal.species} • {animal.gender}</p>
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`inline-block rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                          animal.stage === 'Lactating'
                            ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300'
                            : animal.stage === 'Pregnant'
                            ? 'bg-sky-100 text-sky-800 dark:bg-sky-950/60 dark:text-sky-300'
                            : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300'
                        }`}
                      >
                        {animal.stage}
                      </span>
                    </td>
                    <td className="px-4 py-3">{animal.shedGroup}</td>
                    <td className="px-4 py-3 font-bold text-slate-900 dark:text-white">
                      {animal.dailyAvgMilk > 0 ? `${animal.dailyAvgMilk} L` : '-'}
                    </td>
                    <td className="px-4 py-3 font-semibold text-emerald-600">
                      {animal.bcsScore} / 5.0
                    </td>
                    <td className="px-4 py-3 text-[11px] text-slate-500">
                      S: {animal.sireTag || 'Unknown'} | D: {animal.damTag || 'Unknown'}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="flex items-center justify-end gap-1">
                        <button
                          onClick={() => setSelectedAnimal(animal)}
                          className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-900 dark:hover:bg-slate-800"
                        >
                          <Eye className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => deleteAnimal(animal.id)}
                          className="rounded-lg p-1.5 text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/30"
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
        </div>
      )}

      {/* Add Animal Modal Dialog */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm animate-in fade-in">
          <div className="w-full max-w-xl rounded-3xl border border-border bg-white p-6 shadow-2xl dark:bg-slate-900 animate-in zoom-in-95 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-border pb-4">
              <h3 className="font-bold text-lg text-slate-900 dark:text-white">
                {t.herd.registerAnimal}
              </h3>
              <button
                onClick={() => setIsAddModalOpen(false)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleCreateAnimal} className="mt-5 space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    {t.herd.tagNumber} *
                  </label>
                  <input
                    type="text"
                    required
                    value={formTag}
                    onChange={e => setFormTag(e.target.value)}
                    placeholder="e.g. SD-111"
                    className="w-full rounded-xl border border-border bg-slate-50 px-3 py-2 text-xs dark:bg-slate-800 text-slate-800 dark:text-slate-200"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    {t.herd.animalName}
                  </label>
                  <input
                    type="text"
                    value={formName}
                    onChange={e => setFormName(e.target.value)}
                    placeholder="e.g. Pari / Queen"
                    className="w-full rounded-xl border border-border bg-slate-50 px-3 py-2 text-xs dark:bg-slate-800 text-slate-800 dark:text-slate-200"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    {t.herd.species}
                  </label>
                  <select
                    value={formSpecies}
                    onChange={e => setFormSpecies(e.target.value as any)}
                    className="w-full rounded-xl border border-border bg-slate-50 px-3 py-2 text-xs dark:bg-slate-800 text-slate-800 dark:text-slate-200"
                  >
                    <option value="Cow">Cow</option>
                    <option value="Buffalo">Buffalo</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    {t.herd.breed}
                  </label>
                  <select
                    value={formBreed}
                    onChange={e => setFormBreed(e.target.value)}
                    className="w-full rounded-xl border border-border bg-slate-50 px-3 py-2 text-xs dark:bg-slate-800 text-slate-800 dark:text-slate-200"
                  >
                    <option value="Sahiwal Purebred">Sahiwal Purebred</option>
                    <option value="Holstein Friesian (HF)">Holstein Friesian (HF)</option>
                    <option value="Nili-Ravi Champion">Nili-Ravi Buffalo</option>
                    <option value="Jersey Pure">Jersey</option>
                    <option value="Cholistani Red">Cholistani Red</option>
                    <option value="Crossbred (HF x Sahiwal)">Crossbred (HF x Sahiwal)</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    {t.herd.gender}
                  </label>
                  <select
                    value={formGender}
                    onChange={e => setFormGender(e.target.value as any)}
                    className="w-full rounded-xl border border-border bg-slate-50 px-3 py-2 text-xs dark:bg-slate-800 text-slate-800 dark:text-slate-200"
                  >
                    <option value="Female">Female</option>
                    <option value="Male">Male</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    {t.herd.lactationStage}
                  </label>
                  <select
                    value={formStage}
                    onChange={e => setFormStage(e.target.value as any)}
                    className="w-full rounded-xl border border-border bg-slate-50 px-3 py-2 text-xs dark:bg-slate-800 text-slate-800 dark:text-slate-200"
                  >
                    <option value="Lactating">Lactating</option>
                    <option value="Pregnant">Pregnant</option>
                    <option value="Dry">Dry</option>
                    <option value="Heifer">Heifer</option>
                    <option value="Calf">Calf</option>
                    <option value="Breeding Bull">Breeding Bull</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    {t.herd.dob}
                  </label>
                  <input
                    type="date"
                    value={formDob}
                    onChange={e => setFormDob(e.target.value)}
                    className="w-full rounded-xl border border-border bg-slate-50 px-3 py-2 text-xs dark:bg-slate-800 text-slate-800 dark:text-slate-200"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  {t.herd.shedGroup}
                </label>
                <select
                  value={formShed}
                  onChange={e => setFormShed(e.target.value)}
                  className="w-full rounded-xl border border-border bg-slate-50 px-3 py-2 text-xs dark:bg-slate-800 text-slate-800 dark:text-slate-200"
                >
                  <option value="Shed A - Lactating High Yield">Shed A - Lactating High Yield</option>
                  <option value="Shed B - Buffalo Elite">Shed B - Buffalo Elite</option>
                  <option value="Shed C - Maternity & Gestation">Shed C - Maternity & Gestation</option>
                  <option value="Shed D - Heifers & Youngstock">Shed D - Heifers & Youngstock</option>
                  <option value="Shed E - Sires & Breeding Bulls">Shed E - Sires & Breeding Bulls</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    {t.herd.dam} (Mother)
                  </label>
                  <input
                    type="text"
                    value={formDam}
                    onChange={e => setFormDam(e.target.value)}
                    placeholder="e.g. SD-045"
                    className="w-full rounded-xl border border-border bg-slate-50 px-3 py-2 text-xs dark:bg-slate-800 text-slate-800 dark:text-slate-200"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    {t.herd.sire} (Father / Semen)
                  </label>
                  <input
                    type="text"
                    value={formSire}
                    onChange={e => setFormSire(e.target.value)}
                    placeholder="e.g. SAH-BULL-09"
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

      {/* Animal Detail Modal */}
      {selectedAnimal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm animate-in fade-in">
          <div className="w-full max-w-2xl rounded-3xl border border-border bg-white p-6 shadow-2xl dark:bg-slate-900 animate-in zoom-in-95 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-border pb-4">
              <div className="flex items-center gap-3">
                <div
                  className="flex h-10 w-10 items-center justify-center rounded-xl text-white font-bold"
                  style={{ backgroundColor: activeColor.primary }}
                >
                  {selectedAnimal.tagNumber.slice(0, 2)}
                </div>
                <div>
                  <h3 className="font-bold text-lg text-slate-900 dark:text-white">
                    {selectedAnimal.tagNumber} - {selectedAnimal.name || 'Pedigree Animal'}
                  </h3>
                  <p className="text-xs text-slate-500">{selectedAnimal.breed} • {selectedAnimal.species}</p>
                </div>
              </div>
              <button
                onClick={() => setSelectedAnimal(null)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-5 grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="h-48 overflow-hidden rounded-2xl bg-slate-100 dark:bg-slate-800">
                {selectedAnimal.photoUrl ? (
                  <img src={selectedAnimal.photoUrl} alt="" className="h-full w-full object-cover" />
                ) : (
                  <div className="flex h-full w-full items-center justify-center text-slate-400">No Image</div>
                )}
              </div>

              <div className="md:col-span-2 space-y-3">
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div className="rounded-xl border border-border bg-slate-50 p-2.5 dark:bg-slate-800/50">
                    <span className="text-slate-400 text-[10px] block">Lactation Stage</span>
                    <span className="font-bold text-slate-800 dark:text-slate-200">{selectedAnimal.stage}</span>
                  </div>
                  <div className="rounded-xl border border-border bg-slate-50 p-2.5 dark:bg-slate-800/50">
                    <span className="text-slate-400 text-[10px] block">Daily Average Milk</span>
                    <span className="font-bold text-emerald-600">{selectedAnimal.dailyAvgMilk} Liters</span>
                  </div>
                  <div className="rounded-xl border border-border bg-slate-50 p-2.5 dark:bg-slate-800/50">
                    <span className="text-slate-400 text-[10px] block">Housing Shed</span>
                    <span className="font-bold text-slate-800 dark:text-slate-200">{selectedAnimal.shedGroup}</span>
                  </div>
                  <div className="rounded-xl border border-border bg-slate-50 p-2.5 dark:bg-slate-800/50">
                    <span className="text-slate-400 text-[10px] block">Body Condition (BCS)</span>
                    <span className="font-bold text-emerald-600">{selectedAnimal.bcsScore} / 5.0</span>
                  </div>
                </div>

                <div className="rounded-xl border border-border bg-slate-50 p-3 text-xs dark:bg-slate-800/50 space-y-1.5">
                  <p className="font-bold text-slate-700 dark:text-slate-300">Pedigree Lineage & Identification:</p>
                  <p className="text-slate-600 dark:text-slate-400">
                    <span className="font-semibold">Sire (Father):</span> {selectedAnimal.sireTag || 'Registered Sahiwal Bull'}
                  </p>
                  <p className="text-slate-600 dark:text-slate-400">
                    <span className="font-semibold">Dam (Mother):</span> {selectedAnimal.damTag || 'Registered Foundation Cow'}
                  </p>
                  <p className="text-slate-600 dark:text-slate-400 font-mono text-[11px]">
                    <span className="font-semibold">RFID Chip #:</span> {selectedAnimal.rfidNumber || 'Pending Ear-tag Attachment'}
                  </p>
                </div>
              </div>
            </div>

            <div className="mt-6 flex justify-end border-t border-border pt-4">
              <button
                onClick={() => setSelectedAnimal(null)}
                className="rounded-xl px-5 py-2 text-xs font-bold text-white shadow-md"
                style={{ backgroundColor: activeColor.primary }}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
