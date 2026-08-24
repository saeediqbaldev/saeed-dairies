'use client';

import React, { useState, useMemo } from 'react';
import {
  Award,
  Plus,
  Search,
  Star,
  Eye,
  Edit2,
  Trash2,
  X,
  ChevronLeft,
  ChevronRight,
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
  const { scores, animals, addAnimalScore, updateAnimalScore, deleteAnimalScore } = useData();

  // Grid view by default
  const [viewMode, setViewMode] = useState<ViewMode>('grid');
  const [searchQuery, setSearchQuery] = useState('');
  const [dateFilter, setDateFilter] = useState<DateRangeFilter>({ preset: 'all' });

  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(15);

  // Modals
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [viewingScore, setViewingScore] = useState<AnimalScore | null>(null);
  const [editingScore, setEditingScore] = useState<AnimalScore | null>(null);

  // Form State
  const [formAnimalId, setFormAnimalId] = useState(animals[0]?.id || '');
  const [formBcs, setFormBcs] = useState<number>(3.5);
  const [formRump, setFormRump] = useState<number>(88);
  const [formUdder, setFormUdder] = useState<number>(92);
  const [formFeet, setFormFeet] = useState<number>(86);
  const [formMobility, setFormMobility] = useState<number>(1);
  const [formScorer, setFormScorer] = useState('Dr. Tariq Mehmood');
  const [formRecs, setFormRecs] = useState('');

  const filteredScores = useMemo(() => {
    return scores.filter(s => {
      const matchSearch =
        s.animalTag.toLowerCase().includes(searchQuery.toLowerCase()) ||
        s.scorerName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (s.recommendations && s.recommendations.toLowerCase().includes(searchQuery.toLowerCase()));
      return matchSearch;
    });
  }, [scores, searchQuery]);

  const totalPages = Math.ceil(filteredScores.length / pageSize) || 1;
  const paginatedScores = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return filteredScores.slice(start, start + pageSize);
  }, [filteredScores, currentPage, pageSize]);

  const exportColumns: ExportColumn[] = [
    { header: 'Score Date', dataKey: 'scoreDate' },
    { header: 'Tag #', dataKey: 'animalTag' },
    { header: 'BCS (1-5)', dataKey: 'bcsScore' },
    { header: 'Udder Score (100)', dataKey: 'udderScore' },
    { header: 'Rump Score (100)', dataKey: 'rumpScore' },
    { header: 'Feet & Legs (100)', dataKey: 'feetLegsScore' },
    { header: 'Mobility (1-5)', dataKey: 'mobilityScore' },
    { header: 'Overall Conformation (100)', dataKey: 'overallScore' },
    { header: 'Evaluator', dataKey: 'scorerName' },
    { header: 'Breeding Recommendation', dataKey: 'recommendations' },
  ];

  const handleOpenAdd = () => {
    setFormAnimalId(animals[0]?.id || '');
    setFormBcs(3.5);
    setFormRump(88);
    setFormUdder(92);
    setFormFeet(86);
    setFormMobility(1);
    setFormScorer('Dr. Tariq Mehmood');
    setFormRecs('Ideal conformation, recommended for replacement heifers.');
    setIsAddModalOpen(true);
  };

  const handleOpenEdit = (score: AnimalScore) => {
    setEditingScore(score);
    setFormAnimalId(score.animalId);
    setFormBcs(score.bcsScore);
    setFormRump(score.rumpScore || 85);
    setFormUdder(score.udderScore || 90);
    setFormFeet(score.feetLegsScore || 85);
    setFormMobility(score.mobilityScore || 1);
    setFormScorer(score.scorerName);
    setFormRecs(score.recommendations || '');
  };

  const handleSaveAdd = (e: React.FormEvent) => {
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

  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingScore) return;

    const overall = (formRump * 0.25 + formUdder * 0.4 + formFeet * 0.35).toFixed(1);

    updateAnimalScore(editingScore.id, {
      bcsScore: Number(formBcs),
      rumpScore: Number(formRump),
      udderScore: Number(formUdder),
      feetLegsScore: Number(formFeet),
      mobilityScore: Number(formMobility),
      overallScore: Number(overall),
      scorerName: formScorer,
      recommendations: formRecs,
    });

    setEditingScore(null);
    if (viewingScore?.id === editingScore.id) {
      setViewingScore({
        ...viewingScore,
        bcsScore: Number(formBcs),
        rumpScore: Number(formRump),
        udderScore: Number(formUdder),
        feetLegsScore: Number(formFeet),
        mobilityScore: Number(formMobility),
        overallScore: Number(overall),
        scorerName: formScorer,
        recommendations: formRecs,
      });
    }
  };

  const handleDelete = (id: string, tag: string) => {
    if (window.confirm(`Delete scoring evaluation for ${tag}?`)) {
      deleteAnimalScore(id);
      if (viewingScore?.id === id) setViewingScore(null);
      if (editingScore?.id === id) setEditingScore(null);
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
              <Award className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white tracking-tight">
                {t.modules.scoring}
              </h1>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Body condition score (BCS), udder & mobility conformation audits
              </p>
            </div>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex flex-wrap items-center gap-2">
          <ViewToggle mode={viewMode} onChange={setViewMode} />
          <DateRangePicker value={dateFilter} onChange={setDateFilter} />
          <ExportButtons
            title="Saeed Dairies - Body Condition Scoring (BCS) Registry"
            subtitle="Conformation trait evaluations, udder score, mobility and genetic ranking"
            filename="saeed_dairies_animal_scoring"
            columns={exportColumns}
            data={filteredScores}
          />
          <button
            onClick={handleOpenAdd}
            className="flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold text-white shadow-md transition hover:opacity-95"
            style={{ backgroundColor: activeColor.primary }}
          >
            <Plus className="h-4 w-4" />
            <span>{t.scoring.scoreAnimal}</span>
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
          placeholder="Search by animal tag, evaluator vet name, or recommendation notes..."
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
                  <th className="px-4 py-3">Score Date</th>
                  <th className="px-4 py-3">Animal Tag</th>
                  <th className="px-4 py-3">BCS (1.0 - 5.0)</th>
                  <th className="px-4 py-3">Udder Score</th>
                  <th className="px-4 py-3">Rump Score</th>
                  <th className="px-4 py-3">Mobility</th>
                  <th className="px-4 py-3">Overall Index</th>
                  <th className="px-4 py-3">Evaluator</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {paginatedScores.map(score => (
                  <tr
                    key={score.id}
                    onClick={() => setViewingScore(score)}
                    className="cursor-pointer hover:bg-slate-50/80 dark:hover:bg-slate-800/50 transition"
                  >
                    <td className="px-4 py-3 font-mono text-slate-500">{score.scoreDate}</td>
                    <td className="px-4 py-3 font-mono font-bold text-slate-900 dark:text-white">
                      {score.animalTag}
                    </td>
                    <td className="px-4 py-3 font-bold text-emerald-600">{score.bcsScore} / 5.0</td>
                    <td className="px-4 py-3">{score.udderScore} / 100</td>
                    <td className="px-4 py-3">{score.rumpScore} / 100</td>
                    <td className="px-4 py-3">Score {score.mobilityScore}</td>
                    <td className="px-4 py-3 font-bold text-amber-600">{score.overallScore} / 100</td>
                    <td className="px-4 py-3 text-slate-500">{score.scorerName}</td>
                    <td className="px-4 py-3 text-right" onClick={e => e.stopPropagation()}>
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          onClick={() => setViewingScore(score)}
                          title="View Details"
                          className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800"
                        >
                          <Eye className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => handleOpenEdit(score)}
                          title="Edit Scoring"
                          className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-emerald-600 dark:hover:bg-slate-800"
                        >
                          <Edit2 className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(score.id, score.animalTag)}
                          title="Delete Score"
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
            <div>Showing {paginatedScores.length} of {filteredScores.length} evaluated animals</div>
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
          {paginatedScores.map(score => (
            <div
              key={score.id}
              onClick={() => setViewingScore(score)}
              className="cursor-pointer rounded-2xl border border-border bg-white p-5 shadow-sm transition hover:shadow-md dark:bg-slate-900 card-hover-glow flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between">
                  <span className="font-mono text-sm font-bold text-slate-900 dark:text-white">
                    {score.animalTag}
                  </span>
                  <span className="flex items-center gap-1 rounded-md bg-amber-50 px-2 py-0.5 text-xs font-bold text-amber-700 dark:bg-amber-950/60 dark:text-amber-300">
                    <Star className="h-3 w-3 fill-amber-400 text-amber-500" />
                    <span>{score.overallScore}/100</span>
                  </span>
                </div>
                <h3 className="mt-2 text-2xl font-black text-emerald-600">
                  {score.bcsScore} <span className="text-xs font-normal text-slate-400">/ 5.0 BCS</span>
                </h3>
                <div className="mt-3 grid grid-cols-3 gap-1 rounded-xl bg-slate-50 p-2 text-center text-xs dark:bg-slate-800/60">
                  <div>
                    <span className="block text-[10px] text-slate-400">Udder</span>
                    <span className="font-bold">{score.udderScore}</span>
                  </div>
                  <div>
                    <span className="block text-[10px] text-slate-400">Rump</span>
                    <span className="font-bold">{score.rumpScore}</span>
                  </div>
                  <div>
                    <span className="block text-[10px] text-slate-400">Mobility</span>
                    <span className="font-bold text-emerald-600">Score {score.mobilityScore}</span>
                  </div>
                </div>
              </div>

              <div className="mt-4 flex items-center justify-between border-t border-border pt-3 text-[11px] text-slate-400" onClick={e => e.stopPropagation()}>
                <span>{score.scorerName}</span>
                <div className="flex items-center gap-2">
                  <button onClick={() => handleOpenEdit(score)} className="text-emerald-600 hover:underline font-semibold">
                    Edit
                  </button>
                  <button onClick={() => handleDelete(score.id, score.animalTag)} className="text-rose-500 hover:text-rose-700">
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* FULL DETAILS VIEW MODAL */}
      {viewingScore && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm animate-in fade-in">
          <div className="w-full max-w-xl rounded-3xl border border-border bg-white p-6 shadow-2xl dark:bg-slate-900 animate-in zoom-in-95 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-border pb-4">
              <div>
                <h3 className="font-black text-lg text-slate-900 dark:text-white">
                  Conformation Audit: {viewingScore.animalTag}
                </h3>
                <p className="text-xs text-slate-500">{viewingScore.scoreDate} • Evaluator: {viewingScore.scorerName}</p>
              </div>
              <button
                onClick={() => setViewingScore(null)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-5 grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs">
              <div className="rounded-xl bg-slate-50 p-3 dark:bg-slate-800">
                <span className="text-slate-400 text-[10px] uppercase font-bold">Body Condition (BCS)</span>
                <p className="font-bold text-lg text-emerald-600 mt-0.5">{viewingScore.bcsScore} / 5.0</p>
              </div>
              <div className="rounded-xl bg-slate-50 p-3 dark:bg-slate-800">
                <span className="text-slate-400 text-[10px] uppercase font-bold">Overall Index</span>
                <p className="font-bold text-base text-amber-600 mt-0.5">{viewingScore.overallScore} / 100</p>
              </div>
              <div className="rounded-xl bg-slate-50 p-3 dark:bg-slate-800">
                <span className="text-slate-400 text-[10px] uppercase font-bold">Udder Score</span>
                <p className="font-bold text-sm text-slate-900 dark:text-white mt-0.5">{viewingScore.udderScore} / 100</p>
              </div>
              <div className="rounded-xl bg-slate-50 p-3 dark:bg-slate-800">
                <span className="text-slate-400 text-[10px] uppercase font-bold">Rump Angle</span>
                <p className="font-bold text-sm text-slate-900 dark:text-white mt-0.5">{viewingScore.rumpScore} / 100</p>
              </div>
              <div className="rounded-xl bg-slate-50 p-3 dark:bg-slate-800">
                <span className="text-slate-400 text-[10px] uppercase font-bold">Feet & Legs</span>
                <p className="font-bold text-sm text-slate-900 dark:text-white mt-0.5">{viewingScore.feetLegsScore || 85} / 100</p>
              </div>
              <div className="rounded-xl bg-slate-50 p-3 dark:bg-slate-800">
                <span className="text-slate-400 text-[10px] uppercase font-bold">Locomotion Mobility</span>
                <p className="font-bold text-sm text-emerald-600 mt-0.5">Score {viewingScore.mobilityScore} (Normal)</p>
              </div>
            </div>

            {viewingScore.recommendations && (
              <div className="mt-4 rounded-xl border border-border p-3 text-xs text-slate-600 dark:text-slate-300">
                <span className="font-bold">Breeding Recommendation:</span> {viewingScore.recommendations}
              </div>
            )}

            <div className="mt-6 flex justify-end gap-2 border-t border-border pt-4">
              <button
                onClick={() => handleOpenEdit(viewingScore)}
                className="flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold text-white shadow-sm"
                style={{ backgroundColor: activeColor.primary }}
              >
                <Edit2 className="h-3.5 w-3.5" />
                <span>Edit Evaluation</span>
              </button>
              <button
                onClick={() => setViewingScore(null)}
                className="rounded-xl border border-border px-4 py-2 text-xs font-semibold text-slate-600 dark:text-slate-300"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* EDIT MODAL */}
      {editingScore && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm animate-in fade-in">
          <div className="w-full max-w-lg rounded-3xl border border-border bg-white p-6 shadow-2xl dark:bg-slate-900 animate-in zoom-in-95 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-border pb-4">
              <h3 className="font-bold text-base text-slate-900 dark:text-white">
                Edit BCS Evaluation ({editingScore.animalTag})
              </h3>
              <button
                onClick={() => setEditingScore(null)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSaveEdit} className="mt-4 space-y-3.5 text-xs">
              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Body Condition Score (BCS): <span className="text-emerald-600 font-bold">{formBcs} / 5.0</span>
                </label>
                <input
                  type="range"
                  min="1.0"
                  max="5.0"
                  step="0.25"
                  value={formBcs}
                  onChange={e => setFormBcs(parseFloat(e.target.value))}
                  className="w-full accent-emerald-600"
                />
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Udder Score</label>
                  <input
                    type="number"
                    value={formUdder}
                    onChange={e => setFormUdder(parseFloat(e.target.value))}
                    className="w-full rounded-xl border border-border bg-slate-50 px-3 py-2 text-xs text-slate-800 dark:bg-slate-800 dark:text-slate-200"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Rump Score</label>
                  <input
                    type="number"
                    value={formRump}
                    onChange={e => setFormRump(parseFloat(e.target.value))}
                    className="w-full rounded-xl border border-border bg-slate-50 px-3 py-2 text-xs text-slate-800 dark:bg-slate-800 dark:text-slate-200"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Mobility (1-5)</label>
                  <input
                    type="number"
                    value={formMobility}
                    onChange={e => setFormMobility(parseInt(e.target.value))}
                    className="w-full rounded-xl border border-border bg-slate-50 px-3 py-2 text-xs text-slate-800 dark:bg-slate-800 dark:text-slate-200"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Evaluator Vet</label>
                <input
                  type="text"
                  value={formScorer}
                  onChange={e => setFormScorer(e.target.value)}
                  className="w-full rounded-xl border border-border bg-slate-50 px-3 py-2 text-xs text-slate-800 dark:bg-slate-800 dark:text-slate-200"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Breeding Recommendation</label>
                <input
                  type="text"
                  value={formRecs}
                  onChange={e => setFormRecs(e.target.value)}
                  className="w-full rounded-xl border border-border bg-slate-50 px-3 py-2 text-xs text-slate-800 dark:bg-slate-800 dark:text-slate-200"
                />
              </div>

              <div className="flex justify-end gap-2 border-t border-border pt-4">
                <button
                  type="button"
                  onClick={() => setEditingScore(null)}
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

      {/* ADD MODAL */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm animate-in fade-in">
          <div className="w-full max-w-lg rounded-3xl border border-border bg-white p-6 shadow-2xl dark:bg-slate-900 animate-in zoom-in-95 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-border pb-4">
              <h3 className="font-bold text-base text-slate-900 dark:text-white">
                {t.scoring.scoreAnimal}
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
                      {a.tagNumber} - {a.name || a.breed}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Body Condition Score (BCS): <span className="text-emerald-600 font-bold">{formBcs} / 5.0</span>
                </label>
                <input
                  type="range"
                  min="1.0"
                  max="5.0"
                  step="0.25"
                  value={formBcs}
                  onChange={e => setFormBcs(parseFloat(e.target.value))}
                  className="w-full accent-emerald-600"
                />
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Udder Score</label>
                  <input
                    type="number"
                    value={formUdder}
                    onChange={e => setFormUdder(parseFloat(e.target.value))}
                    className="w-full rounded-xl border border-border bg-slate-50 px-3 py-2 text-xs text-slate-800 dark:bg-slate-800 dark:text-slate-200"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Rump Score</label>
                  <input
                    type="number"
                    value={formRump}
                    onChange={e => setFormRump(parseFloat(e.target.value))}
                    className="w-full rounded-xl border border-border bg-slate-50 px-3 py-2 text-xs text-slate-800 dark:bg-slate-800 dark:text-slate-200"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Mobility (1-5)</label>
                  <input
                    type="number"
                    value={formMobility}
                    onChange={e => setFormMobility(parseInt(e.target.value))}
                    className="w-full rounded-xl border border-border bg-slate-50 px-3 py-2 text-xs text-slate-800 dark:bg-slate-800 dark:text-slate-200"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Evaluator Name</label>
                <input
                  type="text"
                  value={formScorer}
                  onChange={e => setFormScorer(e.target.value)}
                  className="w-full rounded-xl border border-border bg-slate-50 px-3 py-2 text-xs text-slate-800 dark:bg-slate-800 dark:text-slate-200"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Recommendations</label>
                <input
                  type="text"
                  value={formRecs}
                  onChange={e => setFormRecs(e.target.value)}
                  placeholder="e.g. Excellent traits, recommend for embryo transfer"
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
                  Save Scoring
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
