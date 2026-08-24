'use client';

import React, { useState } from 'react';
import {
  Award,
  Plus,
  Search,
  Star,
  ShieldCheck,
  TrendingUp,
  Sliders,
  CheckCircle2,
  Trash2,
  X,
  Info,
} from 'lucide-react';
import { useI18n } from '@/lib/i18n/context';
import { useTheme } from '@/lib/theme/context';
import { useData } from '@/lib/data/context';
import { AnimalScore, DateRangeFilter } from '@/lib/types';
import { ViewToggle, ViewMode } from '../common/ViewToggle';
import { DateRangePicker } from '../common/DateRangePicker';
import { ExportButtons } from '../common/ExportButtons';
import { ExportColumn } from '@/lib/export';

export function ScoringModule() {
  const { t } = useI18n();
  const { activeColor } = useTheme();
  const { scores, animals, addAnimalScore, deleteAnimalScore } = useData();

  const [viewMode, setViewMode] = useState<ViewMode>('grid');
  const [searchQuery, setSearchQuery] = useState('');
  const [dateFilter, setDateFilter] = useState<DateRangeFilter>({ preset: 'all' });
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);

  // Form State
  const [formAnimalId, setFormAnimalId] = useState(animals[0]?.id || '');
  const [formBcs, setFormBcs] = useState<number>(3.5);
  const [formRump, setFormRump] = useState<number>(88);
  const [formUdder, setFormUdder] = useState<number>(92);
  const [formFeet, setFormFeet] = useState<number>(86);
  const [formMobility, setFormMobility] = useState<number>(1);
  const [formScorer, setFormScorer] = useState('Dr. Tariq Mehmood');
  const [formRecs, setFormRecs] = useState('');

  const filteredScores = scores.filter(s => {
    const matchSearch =
      s.animalTag.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.scorerName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.recommendations?.toLowerCase().includes(searchQuery.toLowerCase());
    return matchSearch;
  });

  const getBcsCategory = (bcs: number) => {
    if (bcs < 2.5) return { label: 'Underconditioned / Thin', color: 'text-rose-600 bg-rose-50' };
    if (bcs > 4.0) return { label: 'Overconditioned / Heavy', color: 'text-amber-600 bg-amber-50' };
    return { label: 'Optimal Condition (Ideal)', color: 'text-emerald-600 bg-emerald-50' };
  };

  const exportColumns: ExportColumn[] = [
    { header: 'Score Date', dataKey: 'scoreDate' },
    { header: 'Animal Tag', dataKey: 'animalTag' },
    { header: 'BCS Score (1-5)', dataKey: 'bcsScore' },
    { header: 'Udder Score (100)', dataKey: 'udderScore' },
    { header: 'Rump Score (100)', dataKey: 'rumpScore' },
    { header: 'Feet & Legs (100)', dataKey: 'feetLegsScore' },
    { header: 'Mobility Locomotion (1-5)', dataKey: 'mobilityScore' },
    { header: 'Overall Index', dataKey: 'overallScore' },
    { header: 'Certified Evaluator', dataKey: 'scorerName' },
    { header: 'Recommendations', dataKey: 'recommendations' },
  ];

  const handleSaveScore = (e: React.FormEvent) => {
    e.preventDefault();
    const selAnimal = animals.find(a => a.id === formAnimalId);
    if (!selAnimal) return;

    const overall = (formRump * 0.25 + formUdder * 0.4 + formFeet * 0.35).toFixed(1);

    addAnimalScore({
      animalId: selAnimal.id,
      animalTag: selAnimal.tagNumber,
      scoreDate: new Date().toISOString().slice(0, 10),
      bcsScore: Number(formBcs),
      rumpScore: Number(formRump),
      udderScore: Number(formUdder),
      feetLegsScore: Number(formFeet),
      mobilityScore: Number(formMobility),
      overallScore: Number(overall),
      scorerName: formScorer,
      recommendations: formRecs || 'Ideal confirmation traits for high lifetime milk production.',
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
              style={{ backgroundColor: activeColor.primary }}
            >
              <Award className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white">
                {t.modules.scoring}
              </h1>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {t.modules.scoringDesc}
              </p>
            </div>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex flex-wrap items-center gap-2">
          <ViewToggle mode={viewMode} onChange={setViewMode} />
          <DateRangePicker value={dateFilter} onChange={setDateFilter} />
          <ExportButtons
            title="Saeed Dairies - Body Condition Score (BCS) & Conformation Audit"
            subtitle="Conformation trait evaluations, udder score, mobility and genetic ranking"
            filename="saeed_dairies_animal_scoring"
            columns={exportColumns}
            data={filteredScores}
          />
          <button
            onClick={() => setIsAddModalOpen(true)}
            className="flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold text-white shadow-md transition hover:opacity-95"
            style={{ backgroundColor: activeColor.primary }}
          >
            <Plus className="h-4 w-4" />
            <span>{t.scoring.scoreAnimal}</span>
          </button>
        </div>
      </div>

      {/* BCS Educational Scale Reference Card */}
      <div className="rounded-3xl border border-border bg-gradient-to-r from-emerald-50 via-teal-50 to-sky-50 p-5 dark:border-slate-800 dark:from-slate-900 dark:via-slate-900 dark:to-slate-800">
        <div className="flex items-center justify-between pb-3 border-b border-border/60">
          <div className="flex items-center gap-2">
            <Info className="h-4 w-4 text-emerald-600" />
            <h3 className="font-bold text-sm text-slate-900 dark:text-white">
              Standard Body Condition Scoring Guide (BCS 1.0 - 5.0)
            </h3>
          </div>
          <span className="text-xs font-semibold text-emerald-700 dark:text-emerald-300">
            Target Herd Average: 3.25 - 3.75
          </span>
        </div>

        <div className="mt-3 grid grid-cols-1 sm:grid-cols-5 gap-2.5 text-xs">
          <div className="rounded-2xl border border-rose-200 bg-white/80 p-3 dark:bg-slate-800/80">
            <span className="font-bold text-rose-600 text-sm">BCS 1.0 - 2.0</span>
            <p className="font-semibold text-slate-800 dark:text-slate-200 mt-1">Severely Emaciated</p>
            <p className="text-[11px] text-slate-500 mt-0.5">Visible ribs & spine, deep cavity under tailhead.</p>
          </div>
          <div className="rounded-2xl border border-amber-200 bg-white/80 p-3 dark:bg-slate-800/80">
            <span className="font-bold text-amber-600 text-sm">BCS 2.5 - 2.75</span>
            <p className="font-semibold text-slate-800 dark:text-slate-200 mt-1">Moderate / Lean</p>
            <p className="text-[11px] text-slate-500 mt-0.5">Short ribs feel smooth, slight depression at flank.</p>
          </div>
          <div className="rounded-2xl border border-emerald-300 bg-white/90 p-3 dark:bg-slate-800/90 shadow-sm ring-2 ring-emerald-500/20">
            <span className="font-bold text-emerald-600 text-sm">BCS 3.0 - 3.5</span>
            <p className="font-semibold text-slate-900 dark:text-white mt-1">Ideal Lactating</p>
            <p className="text-[11px] text-slate-500 mt-0.5">Smooth fat layer over pin bones & loin.</p>
          </div>
          <div className="rounded-2xl border border-emerald-300 bg-white/90 p-3 dark:bg-slate-800/90 shadow-sm ring-2 ring-emerald-500/20">
            <span className="font-bold text-emerald-600 text-sm">BCS 3.75 - 4.0</span>
            <p className="font-semibold text-slate-900 dark:text-white mt-1">Ideal Dry & Maternity</p>
            <p className="text-[11px] text-slate-500 mt-0.5">Well covered, energy reserve for calving.</p>
          </div>
          <div className="rounded-2xl border border-rose-200 bg-white/80 p-3 dark:bg-slate-800/80">
            <span className="font-bold text-rose-600 text-sm">BCS 4.5 - 5.0</span>
            <p className="font-semibold text-slate-800 dark:text-slate-200 mt-1">Overfat / Obese</p>
            <p className="text-[11px] text-slate-500 mt-0.5">Tailhead buried in fat, risk of ketosis.</p>
          </div>
        </div>
      </div>

      {/* Search Filter */}
      <div className="relative">
        <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
        <input
          type="text"
          value={searchQuery}
          onChange={e => setSearchQuery(e.target.value)}
          placeholder="Search by animal tag, evaluator vet name, or recommendation notes..."
          className="w-full rounded-2xl border border-border bg-white py-2 pl-9 pr-3 text-xs shadow-sm dark:bg-slate-900 text-slate-800 dark:text-slate-200"
        />
      </div>

      {/* Main View: Grid vs List */}
      {viewMode === 'grid' ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filteredScores.map(score => {
            const bcsInfo = getBcsCategory(score.bcsScore);
            return (
              <div
                key={score.id}
                className="rounded-3xl border border-border bg-white p-5 shadow-sm transition hover:shadow-md dark:bg-slate-900 card-hover-glow flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-bold text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300">
                      {score.animalTag}
                    </span>
                    <span className="flex items-center gap-1 rounded-md bg-amber-50 px-2 py-0.5 text-xs font-bold text-amber-700 dark:bg-amber-950/60 dark:text-amber-300">
                      <Star className="h-3 w-3 fill-amber-400 text-amber-500" />
                      <span>{score.overallScore} / 100</span>
                    </span>
                  </div>

                  <div className="mt-4">
                    <div className="flex items-baseline gap-2">
                      <h3 className="text-3xl font-black text-slate-900 dark:text-white">
                        {score.bcsScore}
                      </h3>
                      <span className="text-xs font-bold text-slate-400">BCS Rating</span>
                    </div>
                    <span
                      className={`mt-1 inline-block rounded-full px-2.5 py-0.5 text-[10px] font-bold ${bcsInfo.color}`}
                    >
                      {bcsInfo.label}
                    </span>
                  </div>

                  <div className="mt-4 grid grid-cols-3 gap-1.5 rounded-2xl bg-slate-50 p-2.5 text-center text-xs dark:bg-slate-800/60">
                    <div>
                      <span className="block text-[10px] text-slate-400">Udder</span>
                      <span className="font-bold text-slate-800 dark:text-slate-200">
                        {score.udderScore}
                      </span>
                    </div>
                    <div>
                      <span className="block text-[10px] text-slate-400">Rump</span>
                      <span className="font-bold text-slate-800 dark:text-slate-200">
                        {score.rumpScore}
                      </span>
                    </div>
                    <div>
                      <span className="block text-[10px] text-slate-400">Mobility</span>
                      <span className="font-bold text-emerald-600">Score {score.mobilityScore}</span>
                    </div>
                  </div>

                  {score.recommendations && (
                    <p className="mt-3 text-[11px] text-slate-500 dark:text-slate-400 line-clamp-2">
                      {score.recommendations}
                    </p>
                  )}
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-border pt-3 text-[10px] text-slate-400">
                  <span>Evaluator: {score.scorerName}</span>
                  <button
                    onClick={() => deleteAnimalScore(score.id)}
                    className="text-rose-500 hover:text-rose-700"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        /* List / Table View */
        <div className="overflow-hidden rounded-3xl border border-border bg-white shadow-sm dark:bg-slate-900">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-600 dark:text-slate-300">
              <thead className="border-b border-border bg-slate-50 text-[11px] font-bold text-slate-700 uppercase tracking-wider dark:bg-slate-800 dark:text-slate-300">
                <tr>
                  <th className="px-4 py-3.5">Score Date</th>
                  <th className="px-4 py-3.5">Animal Tag</th>
                  <th className="px-4 py-3.5">BCS (1.0 - 5.0)</th>
                  <th className="px-4 py-3.5">Udder Score</th>
                  <th className="px-4 py-3.5">Rump Score</th>
                  <th className="px-4 py-3.5">Feet & Legs</th>
                  <th className="px-4 py-3.5">Mobility</th>
                  <th className="px-4 py-3.5">Overall Index</th>
                  <th className="px-4 py-3.5">Evaluator</th>
                  <th className="px-4 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {filteredScores.map(score => (
                  <tr key={score.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/50 transition">
                    <td className="px-4 py-3 font-mono">{score.scoreDate}</td>
                    <td className="px-4 py-3 font-bold text-slate-900 dark:text-white">
                      {score.animalTag}
                    </td>
                    <td className="px-4 py-3 font-bold text-emerald-600">{score.bcsScore} / 5.0</td>
                    <td className="px-4 py-3">{score.udderScore} / 100</td>
                    <td className="px-4 py-3">{score.rumpScore} / 100</td>
                    <td className="px-4 py-3">{score.feetLegsScore} / 100</td>
                    <td className="px-4 py-3">Score {score.mobilityScore} (Normal)</td>
                    <td className="px-4 py-3 font-bold text-amber-600">{score.overallScore} / 100</td>
                    <td className="px-4 py-3">{score.scorerName}</td>
                    <td className="px-4 py-3 text-right">
                      <button
                        onClick={() => deleteAnimalScore(score.id)}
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

      {/* Score Animal Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm animate-in fade-in">
          <div className="w-full max-w-lg rounded-3xl border border-border bg-white p-6 shadow-2xl dark:bg-slate-900 animate-in zoom-in-95 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-border pb-4">
              <h3 className="font-bold text-lg text-slate-900 dark:text-white">
                {t.scoring.scoreAnimal}
              </h3>
              <button
                onClick={() => setIsAddModalOpen(false)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSaveScore} className="mt-5 space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Select Animal to Score *
                </label>
                <select
                  value={formAnimalId}
                  onChange={e => setFormAnimalId(e.target.value)}
                  className="w-full rounded-xl border border-border bg-slate-50 px-3 py-2 text-xs dark:bg-slate-800 text-slate-800 dark:text-slate-200"
                >
                  {animals.map(a => (
                    <option key={a.id} value={a.id}>
                      {a.tagNumber} - {a.name || a.breed} (Current BCS: {a.bcsScore})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                    Body Condition Score (BCS): <span className="text-emerald-600 font-bold">{formBcs} / 5.0</span>
                  </label>
                  <span className="text-[11px] font-semibold text-slate-400">
                    {getBcsCategory(formBcs).label}
                  </span>
                </div>
                <input
                  type="range"
                  min="1.0"
                  max="5.0"
                  step="0.25"
                  value={formBcs}
                  onChange={e => setFormBcs(parseFloat(e.target.value))}
                  className="w-full accent-emerald-600 cursor-pointer"
                />
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Udder Score (100)
                  </label>
                  <input
                    type="number"
                    value={formUdder}
                    onChange={e => setFormUdder(parseFloat(e.target.value))}
                    className="w-full rounded-xl border border-border bg-slate-50 px-3 py-2 text-xs dark:bg-slate-800 text-slate-800 dark:text-slate-200"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Rump Angle (100)
                  </label>
                  <input
                    type="number"
                    value={formRump}
                    onChange={e => setFormRump(parseFloat(e.target.value))}
                    className="w-full rounded-xl border border-border bg-slate-50 px-3 py-2 text-xs dark:bg-slate-800 text-slate-800 dark:text-slate-200"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Mobility (1-5)
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="5"
                    value={formMobility}
                    onChange={e => setFormMobility(parseInt(e.target.value))}
                    className="w-full rounded-xl border border-border bg-slate-50 px-3 py-2 text-xs dark:bg-slate-800 text-slate-800 dark:text-slate-200"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Recommendations & Genetic Breeding Notes
                </label>
                <input
                  type="text"
                  value={formRecs}
                  onChange={e => setFormRecs(e.target.value)}
                  placeholder="e.g. Excellent conformation, recommended for donor embryo program"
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
