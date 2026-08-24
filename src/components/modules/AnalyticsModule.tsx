'use client';

import React, { useState, useMemo } from 'react';
import {
  BarChart3,
  TrendingUp,
  Download,
  Calendar,
  Layers,
  Droplets,
  Award,
  Sparkles,
  PieChart as PieIcon,
  DollarSign,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
  RadarChart,
  Radar,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
} from 'recharts';
import { useI18n } from '@/lib/i18n/context';
import { useTheme } from '@/lib/theme/context';
import { useData } from '@/lib/data/context';
import { DateRangeFilter } from '@/lib/types';
import { ViewToggle, ViewMode } from '../common/ViewToggle';
import { DateRangePicker } from '../common/DateRangePicker';
import { ExportButtons } from '../common/ExportButtons';
import { ExportColumn, exportToPDF } from '@/lib/export';

export function AnalyticsModule() {
  const { t } = useI18n();
  const { activeColor } = useTheme();
  const { animals, milkRecords, transactions } = useData();

  // List view by default
  const [viewMode, setViewMode] = useState<ViewMode>('list');
  const [dateFilter, setDateFilter] = useState<DateRangeFilter>({ preset: 'month' });

  // Analytical datasets
  const breedPerformanceData = [
    { breed: 'Holstein Friesian', avgYield: 34.5, fat: 3.9, costPerL: 65, profitPerL: 110 },
    { breed: 'Crossbred (HF x Sah)', avgYield: 27.0, fat: 4.3, costPerL: 68, profitPerL: 107 },
    { breed: 'Sahiwal Purebred', avgYield: 23.5, fat: 4.8, costPerL: 72, profitPerL: 103 },
    { breed: 'Nili-Ravi Buffalo', avgYield: 18.0, fat: 7.3, costPerL: 85, profitPerL: 135 },
    { breed: 'Cholistani Red', avgYield: 17.5, fat: 4.6, costPerL: 69, profitPerL: 106 },
  ];

  const radarEfficiencyData = [
    { metric: 'Milk Yield', A: 90, fullMark: 100 },
    { metric: 'Butterfat Quality', A: 95, fullMark: 100 },
    { metric: 'Conception Rate', A: 88, fullMark: 100 },
    { metric: 'Feed Efficiency', A: 92, fullMark: 100 },
    { metric: 'Herd Health BCS', A: 85, fullMark: 100 },
    { metric: 'Cost Optimization', A: 89, fullMark: 100 },
  ];

  const exportColumns: ExportColumn[] = [
    { header: 'Breed / Category', dataKey: 'breed' },
    { header: 'Average Daily Milk (Liters)', dataKey: 'avgYield' },
    { header: 'Butterfat %', dataKey: 'fat' },
    { header: 'Production Cost / Liter (PKR)', dataKey: 'costPerL' },
    { header: 'Net Profit / Liter (PKR)', dataKey: 'profitPerL' },
  ];

  const handleDownloadExecutiveReport = () => {
    exportToPDF(
      'Saeed Dairies - Executive Management Intelligence Report',
      'Comprehensive Multi-Department Operational KPIs & Financial Analytics',
      exportColumns,
      breedPerformanceData,
      'saeed_dairies_executive_bi_report'
    );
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
              <BarChart3 className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white tracking-tight">
                {t.modules.analytics}
              </h1>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Breed profitability index, cost of production per liter, and executive intelligence
              </p>
            </div>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex flex-wrap items-center gap-2">
          <ViewToggle mode={viewMode} onChange={setViewMode} />
          <DateRangePicker value={dateFilter} onChange={setDateFilter} />
          <ExportButtons
            title="Saeed Dairies - Farm BI Intelligence Analytics"
            subtitle="Lactation metrics, breed cost efficiency, and monthly profitability"
            filename="saeed_dairies_bi_analytics"
            columns={exportColumns}
            data={breedPerformanceData}
          />
          <button
            onClick={handleDownloadExecutiveReport}
            className="flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold text-white shadow-md transition hover:opacity-95"
            style={{ backgroundColor: activeColor.primary }}
          >
            <Download className="h-4 w-4" />
            <span>{t.analytics.downloadReport}</span>
          </button>
        </div>
      </div>

      {/* Minimal Stat Bar */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="rounded-2xl border border-border bg-white p-3.5 shadow-sm dark:bg-slate-900">
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Cost per Liter</span>
          <p className="mt-0.5 text-xl font-black text-slate-900 dark:text-white">PKR 71.5 <span className="text-xs font-normal text-slate-400">/L</span></p>
        </div>
        <div className="rounded-2xl border border-border bg-white p-3.5 shadow-sm dark:bg-slate-900">
          <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-600">Feed Conversion (FCR)</span>
          <p className="mt-0.5 text-xl font-black text-emerald-600">1.35 <span className="text-xs font-normal text-slate-400">kg DM/L</span></p>
        </div>
        <div className="rounded-2xl border border-border bg-white p-3.5 shadow-sm dark:bg-slate-900">
          <span className="text-[10px] font-bold uppercase tracking-wider text-purple-600">Heat Detection</span>
          <p className="mt-0.5 text-xl font-black text-purple-600">94%</p>
        </div>
        <div className="rounded-2xl border border-border bg-white p-3.5 shadow-sm dark:bg-slate-900">
          <span className="text-[10px] font-bold uppercase tracking-wider text-sky-600">Quality Grade</span>
          <p className="mt-0.5 text-xl font-black text-sky-600">Grade A</p>
        </div>
      </div>

      {/* Main Content: LIST VIEW (Default) vs Visual Analytics */}
      {viewMode === 'list' ? (
        <div className="overflow-hidden rounded-2xl border border-border bg-white shadow-sm dark:bg-slate-900">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-600 dark:text-slate-300">
              <thead className="border-b border-border bg-slate-50 text-[11px] font-bold text-slate-700 uppercase tracking-wider dark:bg-slate-800 dark:text-slate-300">
                <tr>
                  <th className="px-4 py-3">Breed / Species Group</th>
                  <th className="px-4 py-3">Daily Yield (L)</th>
                  <th className="px-4 py-3">Butterfat %</th>
                  <th className="px-4 py-3">Cost of Production</th>
                  <th className="px-4 py-3">Profit Margin / Liter</th>
                  <th className="px-4 py-3">Strategic Role</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {breedPerformanceData.map((row, idx) => (
                  <tr key={idx} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/50 transition">
                    <td className="px-4 py-3 font-bold text-slate-900 dark:text-white">
                      {row.breed}
                    </td>
                    <td className="px-4 py-3 font-bold text-emerald-600">{row.avgYield} Liters</td>
                    <td className="px-4 py-3 font-bold text-sky-600">{row.fat}%</td>
                    <td className="px-4 py-3">PKR {row.costPerL} / L</td>
                    <td className="px-4 py-3 font-bold text-emerald-600">PKR {row.profitPerL} / L</td>
                    <td className="px-4 py-3 text-slate-500">
                      {row.avgYield > 30 ? 'High Liquid Milk Bulk' : 'Premium Butterfat Tier'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        /* Visual Charts View */
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          {/* Breed Performance Chart */}
          <div className="rounded-2xl border border-border bg-white p-5 shadow-sm dark:bg-slate-900">
            <div className="pb-3 border-b border-border">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                {t.analytics.breedPerformance}
              </h3>
              <p className="text-xs text-slate-400">
                Average Daily Yield (L) vs Butterfat Content %
              </p>
            </div>

            <div className="mt-4 h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={breedPerformanceData} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" opacity={0.15} />
                  <XAxis dataKey="breed" tick={{ fontSize: 9 }} />
                  <YAxis tick={{ fontSize: 11 }} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#0f172a',
                      borderRadius: '12px',
                      color: '#fff',
                      fontSize: '12px',
                    }}
                  />
                  <Legend wrapperStyle={{ fontSize: '11px' }} />
                  <Bar dataKey="avgYield" fill="#0B8D74" name="Yield (L/Day)" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="fat" fill="#38BDF8" name="Butterfat %" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Efficiency Radar Chart */}
          <div className="rounded-2xl border border-border bg-white p-5 shadow-sm dark:bg-slate-900">
            <div className="pb-3 border-b border-border">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                Farm Operational Efficiency Radar (100-Point Index)
              </h3>
              <p className="text-xs text-slate-400">
                Multi-axial evaluation of production, nutrition and health
              </p>
            </div>

            <div className="mt-4 h-64 w-full flex items-center justify-center">
              <ResponsiveContainer width="100%" height="100%">
                <RadarChart data={radarEfficiencyData}>
                  <PolarGrid stroke="#94a3b8" opacity={0.2} />
                  <PolarAngleAxis dataKey="metric" tick={{ fontSize: 10 }} />
                  <PolarRadiusAxis angle={30} domain={[0, 100]} tick={{ fontSize: 9 }} />
                  <Radar
                    name="Saeed Dairies"
                    dataKey="A"
                    stroke={activeColor.primary}
                    fill={activeColor.primary}
                    fillOpacity={0.4}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#0f172a',
                      borderRadius: '12px',
                      color: '#fff',
                      fontSize: '12px',
                    }}
                  />
                </RadarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
