'use client';

import React, { useState } from 'react';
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
} from 'lucide-react';
import {
  AreaChart,
  Area,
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

  const [viewMode, setViewMode] = useState<ViewMode>('grid');
  const [dateFilter, setDateFilter] = useState<DateRangeFilter>({ preset: 'month' });

  // Analytical datasets
  const breedPerformanceData = [
    { breed: 'Holstein Friesian', avgYield: 34.5, fat: 3.9, costPerL: 65 },
    { breed: 'Crossbred (HF x Sah)', avgYield: 27.0, fat: 4.3, costPerL: 68 },
    { breed: 'Sahiwal Pure', avgYield: 23.5, fat: 4.8, costPerL: 72 },
    { breed: 'Nili-Ravi Buffalo', avgYield: 18.0, fat: 7.3, costPerL: 85 },
    { breed: 'Cholistani Red', avgYield: 17.5, fat: 4.6, costPerL: 69 },
  ];

  const monthlyFinancialAnalytics = [
    { month: 'Apr', revenue: 720000, feedCost: 280000, vetLabor: 170000, net: 270000 },
    { month: 'May', revenue: 780000, feedCost: 300000, vetLabor: 180000, net: 300000 },
    { month: 'Jun', revenue: 810000, feedCost: 310000, vetLabor: 200000, net: 300000 },
    { month: 'Jul', revenue: 840000, feedCost: 295000, vetLabor: 195000, net: 350000 },
    { month: 'Aug', revenue: 800000, feedCost: 305000, vetLabor: 193500, net: 301500 },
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
    <div className="space-y-6 pb-12">
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <div
              className="flex h-9 w-9 items-center justify-center rounded-xl text-white shadow-sm"
              style={{ backgroundColor: activeColor.primary }}
            >
              <BarChart3 className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white">
                {t.modules.analytics}
              </h1>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {t.modules.analyticsDesc}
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

      {/* 4 Core Intelligence KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-3xl border border-border bg-white p-5 shadow-sm dark:bg-slate-900 card-hover-glow">
          <span className="text-[10px] font-bold text-slate-400 uppercase">Cost of Production</span>
          <h3 className="mt-1 text-2xl font-black text-slate-900 dark:text-white">
            PKR 71.5 <span className="text-sm font-semibold text-slate-400">/ Liter</span>
          </h3>
          <p className="mt-1 text-xs text-emerald-600 font-medium">Selling Price: PKR 175/L (59% Margin)</p>
        </div>

        <div className="rounded-3xl border border-border bg-white p-5 shadow-sm dark:bg-slate-900 card-hover-glow">
          <span className="text-[10px] font-bold text-slate-400 uppercase">Feed Conversion Ratio</span>
          <h3 className="mt-1 text-2xl font-black text-emerald-600 dark:text-emerald-400">
            1.35 <span className="text-sm font-semibold text-slate-400">kg DM / L Milk</span>
          </h3>
          <p className="mt-1 text-xs text-slate-500 font-medium">Optimized via automated TMR rations</p>
        </div>

        <div className="rounded-3xl border border-border bg-white p-5 shadow-sm dark:bg-slate-900 card-hover-glow">
          <span className="text-[10px] font-bold text-slate-400 uppercase">Heat Detection Efficiency</span>
          <h3 className="mt-1 text-2xl font-black text-purple-600 dark:text-purple-400">
            94% <span className="text-sm font-semibold text-slate-400">Accuracy</span>
          </h3>
          <p className="mt-1 text-xs text-slate-500 font-medium">Average Calving Interval: 375 Days</p>
        </div>

        <div className="rounded-3xl border border-border bg-white p-5 shadow-sm dark:bg-slate-900 card-hover-glow">
          <span className="text-[10px] font-bold text-slate-400 uppercase">Somatic Cell Quality</span>
          <h3 className="mt-1 text-2xl font-black text-sky-600 dark:text-sky-400">
            120k <span className="text-sm font-semibold text-slate-400">Grade-A Export</span>
          </h3>
          <p className="mt-1 text-xs text-emerald-600 font-medium">Zero Mastitis bulk tank contamination</p>
        </div>
      </div>

      {/* Main View: Grid / Interactive Visuals vs Data Table */}
      {viewMode === 'grid' ? (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          {/* Breed Performance Chart */}
          <div className="rounded-3xl border border-border bg-white p-6 shadow-sm dark:bg-slate-900">
            <div className="pb-4 border-b border-border">
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                {t.analytics.breedPerformance}
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Average Daily Yield (L) vs Butterfat Content %
              </p>
            </div>

            <div className="mt-5 h-64 w-full">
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
          <div className="rounded-3xl border border-border bg-white p-6 shadow-sm dark:bg-slate-900">
            <div className="pb-4 border-b border-border">
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                Farm Operational Efficiency Radar (100-Point Index)
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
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
      ) : (
        /* List / Table View of Analytical Data */
        <div className="overflow-hidden rounded-3xl border border-border bg-white shadow-sm dark:bg-slate-900">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-600 dark:text-slate-300">
              <thead className="border-b border-border bg-slate-50 text-[11px] font-bold text-slate-700 uppercase tracking-wider dark:bg-slate-800 dark:text-slate-300">
                <tr>
                  <th className="px-4 py-3.5">Breed / Species Group</th>
                  <th className="px-4 py-3.5">Average Daily Milk</th>
                  <th className="px-4 py-3.5">Butterfat Content</th>
                  <th className="px-4 py-3.5">Production Cost / Liter</th>
                  <th className="px-4 py-3.5">Profit Margin / Liter</th>
                  <th className="px-4 py-3.5">Recommended Role</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {breedPerformanceData.map((row, idx) => (
                  <tr key={idx} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/50 transition">
                    <td className="px-4 py-3 font-bold text-slate-900 dark:text-white">
                      {row.breed}
                    </td>
                    <td className="px-4 py-3 font-bold text-emerald-600">{row.avgYield} Liters</td>
                    <td className="px-4 py-3 font-bold text-sky-600">{row.fat}%</td>
                    <td className="px-4 py-3">PKR {row.costPerL} / L</td>
                    <td className="px-4 py-3 font-bold text-emerald-600">
                      PKR {(175 - row.costPerL).toFixed(1)} / L
                    </td>
                    <td className="px-4 py-3 text-[11px] text-slate-500">
                      {row.avgYield > 30 ? 'Bulk Liquid Volume' : 'High Butterfat Premium Tier'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
