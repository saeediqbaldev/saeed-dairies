'use client';

import React from 'react';
import {
  Layers,
  Droplets,
  CircleDollarSign,
  HeartPulse,
  TrendingUp,
  AlertTriangle,
  Award,
  ArrowUpRight,
  PlusCircle,
  Calendar,
  Sparkles,
} from 'lucide-react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import { useI18n } from '@/lib/i18n/context';
import { useTheme } from '@/lib/theme/context';
import { useData } from '@/lib/data/context';
import { ActiveModuleId } from '../layout/Sidebar';

interface DashboardModuleProps {
  onNavigate: (module: ActiveModuleId) => void;
}

export function DashboardModule({ onNavigate }: DashboardModuleProps) {
  const { t } = useI18n();
  const { activeColor } = useTheme();
  const {
    animals,
    milkRecords,
    healthRecords,
    breedingRecords,
    transactions,
    inventory,
    crops,
    scores,
  } = useData();

  // Stats computation
  const totalAnimals = animals.length;
  const lactatingCount = animals.filter(a => a.stage === 'Lactating').length;
  const pregnantCount = animals.filter(a => a.stage === 'Pregnant').length;
  const totalMilkToday = milkRecords.reduce((sum, r) => sum + r.yieldLiters, 0);
  const avgFat = 4.8;
  const activeWithdrawals = healthRecords.filter(
    h => h.withdrawalDays > 0 && h.status === 'Ongoing'
  ).length;
  const lowStockCount = inventory.filter(i => i.status === 'Low_Stock').length;

  const totalIncome = transactions
    .filter(t => t.type === 'Income')
    .reduce((sum, t) => sum + t.amount, 0);
  const totalExpenses = transactions
    .filter(t => t.type === 'Expense')
    .reduce((sum, t) => sum + t.amount, 0);
  const netProfit = totalIncome - totalExpenses;

  // Chart data for Milk Production Trend (Past 7 days)
  const milkTrendData = [
    { day: 'Mon', morning: 62, evening: 54, total: 116 },
    { day: 'Tue', morning: 65, evening: 58, total: 123 },
    { day: 'Wed', morning: 64, evening: 56, total: 120 },
    { day: 'Thu', morning: 68, evening: 61, total: 129 },
    { day: 'Fri', morning: 66, evening: 59, total: 125 },
    { day: 'Sat', morning: 70, evening: 63, total: 133 },
    { day: 'Sun', morning: 69, evening: 62, total: 131 },
  ];

  // Herd Structure Pie Data
  const herdDistribution = [
    { name: 'Lactating', value: lactatingCount, color: '#0B8D74' },
    { name: 'Pregnant', value: pregnantCount, color: '#38BDF8' },
    { name: 'Heifers', value: animals.filter(a => a.stage === 'Heifer').length, color: '#F59E0B' },
    { name: 'Calves', value: animals.filter(a => a.stage === 'Calf').length, color: '#8B5CF6' },
    { name: 'Bulls', value: animals.filter(a => a.stage === 'Breeding Bull').length, color: '#EC4899' },
  ];

  return (
    <div className="space-y-6 pb-12">
      {/* Top Banner with Saeed Dairies Highlights */}
      <div className="relative overflow-hidden rounded-3xl border border-border bg-gradient-to-r from-emerald-900 via-teal-900 to-slate-900 p-6 sm:p-8 text-white shadow-xl">
        <div className="relative z-10 flex flex-col md:flex-row md:items-center md:justify-between gap-6">
          <div className="space-y-2 max-w-xl">
            <div className="inline-flex items-center gap-2 rounded-full bg-emerald-500/20 px-3 py-1 text-xs font-semibold text-emerald-300 backdrop-blur-md">
              <Sparkles className="h-3.5 w-3.5" />
              <span>Saeed Dairies Smart Farm Intelligence</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              Welcome to Saeed Dairies Management Hub
            </h1>
            <p className="text-xs sm:text-sm text-emerald-100/80 leading-relaxed">
              Monitoring 11 integrated farm departments: herd genetics, milk quality, automated TMR feeding, veterinary health schedules, and real-time financials.
            </p>
          </div>

          {/* Quick Action Buttons */}
          <div className="flex flex-wrap gap-2.5">
            <button
              onClick={() => onNavigate('milk')}
              className="flex items-center gap-2 rounded-xl bg-white px-4 py-2.5 text-xs font-bold text-slate-900 shadow-md hover:bg-slate-100 transition"
            >
              <Droplets className="h-4 w-4 text-sky-500" />
              <span>{t.milk.recordMilk}</span>
            </button>

            <button
              onClick={() => onNavigate('herd')}
              className="flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-xs font-bold text-white shadow-md hover:bg-emerald-500 transition"
            >
              <PlusCircle className="h-4 w-4" />
              <span>{t.herd.registerAnimal}</span>
            </button>
          </div>
        </div>

        {/* Decorative Background Elements */}
        <div className="absolute -right-10 -bottom-10 h-64 w-64 rounded-full bg-emerald-500/10 blur-3xl" />
        <div className="absolute right-1/3 -top-10 h-48 w-48 rounded-full bg-sky-500/10 blur-2xl" />
      </div>

      {/* 4 Core Summary Metric Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {/* Total Herd Metric */}
        <div
          onClick={() => onNavigate('herd')}
          className="group cursor-pointer rounded-2xl border border-border bg-white p-5 shadow-sm transition hover:shadow-md dark:bg-slate-900 card-hover-glow"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
              {t.modules.herd}
            </span>
            <div
              className="flex h-9 w-9 items-center justify-center rounded-xl text-white shadow-sm"
              style={{ backgroundColor: activeColor.primary }}
            >
              <Layers className="h-4 w-4" />
            </div>
          </div>
          <div className="mt-3">
            <h3 className="text-2xl font-black text-slate-900 dark:text-white">
              {totalAnimals}{' '}
              <span className="text-sm font-semibold text-slate-400">Animals</span>
            </h3>
            <p className="mt-1 text-xs text-emerald-600 dark:text-emerald-400 font-medium">
              {lactatingCount} Lactating • {pregnantCount} Pregnant
            </p>
          </div>
        </div>

        {/* Today's Milk Metric */}
        <div
          onClick={() => onNavigate('milk')}
          className="group cursor-pointer rounded-2xl border border-border bg-white p-5 shadow-sm transition hover:shadow-md dark:bg-slate-900 card-hover-glow"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
              {t.milk.totalYieldToday}
            </span>
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-sky-500 text-white shadow-sm shadow-sky-500/20">
              <Droplets className="h-4 w-4" />
            </div>
          </div>
          <div className="mt-3">
            <h3 className="text-2xl font-black text-slate-900 dark:text-white">
              {totalMilkToday.toFixed(1)}{' '}
              <span className="text-sm font-semibold text-slate-400">Liters</span>
            </h3>
            <p className="mt-1 text-xs text-sky-600 dark:text-sky-400 font-medium">
              Avg Fat: {avgFat}% • Avg SNF: 8.9%
            </p>
          </div>
        </div>

        {/* Net Profit Metric */}
        <div
          onClick={() => onNavigate('finance')}
          className="group cursor-pointer rounded-2xl border border-border bg-white p-5 shadow-sm transition hover:shadow-md dark:bg-slate-900 card-hover-glow"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
              {t.finance.netProfit}
            </span>
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-600 text-white shadow-sm shadow-emerald-500/20">
              <CircleDollarSign className="h-4 w-4" />
            </div>
          </div>
          <div className="mt-3">
            <h3 className="text-2xl font-black text-slate-900 dark:text-white">
              PKR {(netProfit / 1000).toFixed(0)}k
            </h3>
            <p className="mt-1 text-xs text-emerald-600 dark:text-emerald-400 font-medium">
              Income: PKR {(totalIncome / 1000).toFixed(0)}k • 38% Margin
            </p>
          </div>
        </div>

        {/* Health & Stock Alerts Metric */}
        <div
          onClick={() => onNavigate('health')}
          className="group cursor-pointer rounded-2xl border border-border bg-white p-5 shadow-sm transition hover:shadow-md dark:bg-slate-900 card-hover-glow"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
              Farm Safety Alerts
            </span>
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-rose-500 text-white shadow-sm shadow-rose-500/20">
              <HeartPulse className="h-4 w-4" />
            </div>
          </div>
          <div className="mt-3">
            <h3 className="text-2xl font-black text-rose-600 dark:text-rose-400">
              {activeWithdrawals + lowStockCount}{' '}
              <span className="text-sm font-semibold text-slate-400">Active</span>
            </h3>
            <p className="mt-1 text-xs text-rose-500 font-medium">
              {activeWithdrawals} Milk Withholding • {lowStockCount} Low Stock
            </p>
          </div>
        </div>
      </div>

      {/* Middle Row: Production Charts & Herd Stage Distribution */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Milk Production Yield Graph */}
        <div className="rounded-3xl border border-border bg-white p-6 shadow-sm dark:bg-slate-900 lg:col-span-2">
          <div className="flex items-center justify-between pb-4 border-b border-border">
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                {t.milk.lactationCurve} - 7-Day Farm Milk Production (L)
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Morning vs. Evening milking shift comparisons
              </p>
            </div>
            <button
              onClick={() => onNavigate('milk')}
              className="flex items-center gap-1 text-xs font-semibold text-emerald-600 hover:underline dark:text-emerald-400"
            >
              <span>{t.common.viewDetails}</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="mt-5 h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={milkTrendData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorTotal" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor={activeColor.primary} stopOpacity={0.4} />
                    <stop offset="95%" stopColor={activeColor.primary} stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="colorSky" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#38BDF8" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#38BDF8" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" opacity={0.15} />
                <XAxis dataKey="day" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0f172a',
                    borderRadius: '12px',
                    color: '#fff',
                    fontSize: '12px',
                    border: 'none',
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="total"
                  stroke={activeColor.primary}
                  strokeWidth={3}
                  fillOpacity={1}
                  fill="url(#colorTotal)"
                  name="Total Yield (L)"
                />
                <Area
                  type="monotone"
                  dataKey="morning"
                  stroke="#38BDF8"
                  strokeWidth={2}
                  fillOpacity={1}
                  fill="url(#colorSky)"
                  name="Morning Shift"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Herd Structure Breakdown */}
        <div className="rounded-3xl border border-border bg-white p-6 shadow-sm dark:bg-slate-900">
          <div className="flex items-center justify-between pb-4 border-b border-border">
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                Herd Composition
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Lactation & age category breakdown
              </p>
            </div>
          </div>

          <div className="mt-4 flex h-48 items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={herdDistribution}
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={75}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {herdDistribution.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0f172a',
                    borderRadius: '12px',
                    color: '#fff',
                    fontSize: '12px',
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div className="mt-3 grid grid-cols-2 gap-2 text-xs">
            {herdDistribution.map(item => (
              <div key={item.name} className="flex items-center gap-2">
                <span
                  className="h-3 w-3 rounded-full shrink-0"
                  style={{ backgroundColor: item.color }}
                />
                <span className="text-slate-600 dark:text-slate-300 font-medium truncate">
                  {item.name}: <span className="font-bold">{item.value}</span>
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Bottom Grid: 11 Fast-Access Module Cards */}
      <div>
        <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-4">
          All 11 Farm Management Modules
        </h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
          {[
            { id: 'herd', title: t.modules.herd, desc: t.modules.herdDesc, icon: Layers },
            { id: 'milk', title: t.modules.milk, desc: t.modules.milkDesc, icon: Droplets },
            { id: 'health', title: t.modules.health, desc: t.modules.healthDesc, icon: HeartPulse },
            { id: 'breeding', title: t.modules.breeding, desc: t.modules.breedingDesc, icon: Award },
            { id: 'feed', title: t.modules.feed, desc: t.modules.feedDesc, icon: TrendingUp },
            { id: 'finance', title: t.modules.finance, desc: t.modules.financeDesc, icon: CircleDollarSign },
            { id: 'employees', title: t.modules.employees, desc: t.modules.employeesDesc, icon: Layers },
            { id: 'inventory', title: t.modules.inventory, desc: t.modules.inventoryDesc, icon: AlertTriangle },
            { id: 'crops', title: t.modules.crops, desc: t.modules.cropsDesc, icon: Calendar },
            { id: 'analytics', title: t.modules.analytics, desc: t.modules.analyticsDesc, icon: TrendingUp },
            { id: 'scoring', title: t.modules.scoring, desc: t.modules.scoringDesc, icon: Award },
          ].map(mod => {
            const ModIcon = mod.icon;
            return (
              <div
                key={mod.id}
                onClick={() => onNavigate(mod.id as ActiveModuleId)}
                className="group cursor-pointer rounded-2xl border border-border bg-white p-4 shadow-sm transition hover:border-emerald-500/50 hover:shadow-md dark:bg-slate-900"
              >
                <div className="flex items-center gap-3">
                  <div
                    className="flex h-9 w-9 items-center justify-center rounded-xl text-white shadow-sm transition group-hover:scale-105"
                    style={{ backgroundColor: activeColor.primary }}
                  >
                    <ModIcon className="h-4 w-4" />
                  </div>
                  <h4 className="font-bold text-sm text-slate-900 dark:text-white group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition truncate">
                    {mod.title}
                  </h4>
                </div>
                <p className="mt-2 text-xs text-slate-500 dark:text-slate-400 line-clamp-2 leading-relaxed">
                  {mod.desc}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
