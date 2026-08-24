'use client';

import React, { useState, useMemo } from 'react';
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
  BarChart2,
  LineChart as LineChartIcon,
  AreaChart as AreaChartIcon,
  PieChart as PieChartIcon,
  Activity,
  Clock,
  CheckCircle2,
  ShieldAlert,
  Dna,
  UtensilsCrossed,
  Package,
  Sprout,
  Users,
  Shield,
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
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  Legend,
} from 'recharts';
import { useI18n } from '@/lib/i18n/context';
import { useTheme } from '@/lib/theme/context';
import { useAuth } from '@/lib/auth/context';
import { useData } from '@/lib/data/context';
import { ActiveModuleId } from '../layout/Sidebar';
import { ModuleAccessPermissions } from '@/lib/types';

interface DashboardModuleProps {
  onNavigate: (module: ActiveModuleId) => void;
}

type ChartType = 'area' | 'bar' | 'line';
type PieChartType = 'pie' | 'donut' | 'bar';

export function DashboardModule({ onNavigate }: DashboardModuleProps) {
  const { t } = useI18n();
  const { activeColor } = useTheme();
  const { hasAccess, currentUser } = useAuth();
  const {
    animals,
    milkRecords,
    healthRecords,
    breedingRecords,
    transactions,
    inventory,
    crops,
    scores,
    activities,
  } = useData();

  // Multi-type chart selections
  const [milkChartType, setMilkChartType] = useState<ChartType>('area');
  const [herdChartType, setHerdChartType] = useState<PieChartType>('donut');
  const [activityFilter, setActivityFilter] = useState<'all' | 'milking' | 'health' | 'breeding' | 'finance'>('all');

  // Permission flags
  const canSeeHerd = hasAccess('canAccessHerd');
  const canSeeMilk = hasAccess('canAccessMilk');
  const canSeeHealth = hasAccess('canAccessHealth');
  const canSeeBreeding = hasAccess('canAccessBreeding');
  const canSeeFeed = hasAccess('canAccessFeed');
  const canSeeFinance = hasAccess('canAccessFinance');
  const canSeeEmployees = hasAccess('canAccessEmployees');
  const canSeeInventory = hasAccess('canAccessInventory');
  const canSeeCrops = hasAccess('canAccessCrops');
  const canSeeAnalytics = hasAccess('canAccessAnalytics');
  const canSeeScoring = hasAccess('canAccessScoring');

  // Computed metrics (only computed if permitted)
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

  // 7-day milk trend data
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
  const herdDistribution = useMemo(() => [
    { name: 'Lactating', value: lactatingCount, color: '#0B8D74' },
    { name: 'Pregnant', value: pregnantCount, color: '#38BDF8' },
    { name: 'Heifers', value: animals.filter(a => a.stage === 'Heifer').length, color: '#F59E0B' },
    { name: 'Calves', value: animals.filter(a => a.stage === 'Calf').length, color: '#8B5CF6' },
    { name: 'Bulls', value: animals.filter(a => a.stage === 'Breeding Bull').length, color: '#EC4899' },
  ], [animals, lactatingCount, pregnantCount]);

  // Privacy-Filtered Activity Stream / News Feed
  const filteredActivities = useMemo(() => {
    return activities.filter(act => {
      const type = act.entityType?.toLowerCase() || '';

      // Privacy check: only show activities user has permission to see
      if (type.includes('finance') || type.includes('transaction') || type.includes('salary')) {
        if (!canSeeFinance && !canSeeEmployees) return false;
      }
      if (type.includes('health') || type.includes('treatment') || type.includes('vaccine')) {
        if (!canSeeHealth) return false;
      }
      if (type.includes('breeding') || type.includes('insemination')) {
        if (!canSeeBreeding) return false;
      }
      if (type.includes('milk')) {
        if (!canSeeMilk) return false;
      }
      if (type.includes('herd') || type.includes('animal')) {
        if (!canSeeHerd) return false;
      }
      if (type.includes('inventory') || type.includes('stock')) {
        if (!canSeeInventory) return false;
      }
      if (type.includes('feed') || type.includes('ration')) {
        if (!canSeeFeed) return false;
      }
      if (type.includes('crop') || type.includes('field')) {
        if (!canSeeCrops) return false;
      }

      // Filter tabs check
      if (activityFilter === 'milking' && !type.includes('milk')) return false;
      if (activityFilter === 'health' && !type.includes('health') && !type.includes('vaccin')) return false;
      if (activityFilter === 'breeding' && !type.includes('breeding') && !type.includes('insemin')) return false;
      if (activityFilter === 'finance' && !type.includes('finance') && !type.includes('transact')) return false;

      return true;
    });
  }, [activities, canSeeFinance, canSeeEmployees, canSeeHealth, canSeeBreeding, canSeeMilk, canSeeHerd, canSeeInventory, canSeeFeed, canSeeCrops, activityFilter]);

  // Authorized Module Fast-Access Cards
  const permittedModules = useMemo(() => {
    const all = [
      { id: 'herd', title: t.modules.herd, desc: t.modules.herdDesc, icon: Layers, perm: canSeeHerd },
      { id: 'milk', title: t.modules.milk, desc: t.modules.milkDesc, icon: Droplets, perm: canSeeMilk },
      { id: 'health', title: t.modules.health, desc: t.modules.healthDesc, icon: HeartPulse, perm: canSeeHealth },
      { id: 'breeding', title: t.modules.breeding, desc: t.modules.breedingDesc, icon: Dna, perm: canSeeBreeding },
      { id: 'feed', title: t.modules.feed, desc: t.modules.feedDesc, icon: UtensilsCrossed, perm: canSeeFeed },
      { id: 'finance', title: t.modules.finance, desc: t.modules.financeDesc, icon: CircleDollarSign, perm: canSeeFinance },
      { id: 'employees', title: t.modules.employees, desc: t.modules.employeesDesc, icon: Users, perm: canSeeEmployees },
      { id: 'inventory', title: t.modules.inventory, desc: t.modules.inventoryDesc, icon: Package, perm: canSeeInventory },
      { id: 'crops', title: t.modules.crops, desc: t.modules.cropsDesc, icon: Sprout, perm: canSeeCrops },
      { id: 'analytics', title: t.modules.analytics, desc: t.modules.analyticsDesc, icon: TrendingUp, perm: canSeeAnalytics },
      { id: 'scoring', title: t.modules.scoring, desc: t.modules.scoringDesc, icon: Award, perm: canSeeScoring },
    ];
    return all.filter(m => m.perm);
  }, [canSeeHerd, canSeeMilk, canSeeHealth, canSeeBreeding, canSeeFeed, canSeeFinance, canSeeEmployees, canSeeInventory, canSeeCrops, canSeeAnalytics, canSeeScoring, t.modules]);

  const getActivityIcon = (entityType?: string) => {
    const type = entityType?.toLowerCase() || '';
    if (type.includes('milk')) return <Droplets className="h-3.5 w-3.5 text-sky-500" />;
    if (type.includes('health') || type.includes('vaccine')) return <HeartPulse className="h-3.5 w-3.5 text-rose-500" />;
    if (type.includes('breeding')) return <Dna className="h-3.5 w-3.5 text-purple-500" />;
    if (type.includes('finance') || type.includes('transaction')) return <CircleDollarSign className="h-3.5 w-3.5 text-emerald-500" />;
    if (type.includes('inventory')) return <Package className="h-3.5 w-3.5 text-amber-500" />;
    if (type.includes('feed')) return <UtensilsCrossed className="h-3.5 w-3.5 text-lime-600" />;
    return <Layers className="h-3.5 w-3.5 text-emerald-600" />;
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Top Banner with Role-Specific Greetings */}
      <div className="relative overflow-hidden rounded-3xl border border-border bg-gradient-to-r from-emerald-950 via-teal-900 to-slate-900 p-6 sm:p-7 text-white shadow-xl">
        <div className="relative z-10 flex flex-col md:flex-row md:items-center md:justify-between gap-5">
          <div className="space-y-2 max-w-xl">
            <div className="inline-flex items-center gap-2 rounded-full bg-emerald-500/20 px-3 py-1 text-xs font-semibold text-emerald-300 backdrop-blur-md">
              <Sparkles className="h-3.5 w-3.5" />
              <span>Saeed Dairies Farm Operations</span>
              <span className="opacity-60">•</span>
              <span className="font-mono text-[11px] text-emerald-200">
                {currentUser?.role || 'Authorized Staff'}
              </span>
            </div>
            <h1 className="text-xl sm:text-2xl font-black tracking-tight">
              Welcome, {currentUser?.fullName || 'Operator'}
            </h1>
            <p className="text-xs sm:text-sm text-emerald-100/80 leading-relaxed">
              {currentUser?.role === 'Senior Veterinarian'
                ? 'Your veterinary medical alerts, withdrawal safety countdowns, and breeding schedules are synchronized.'
                : currentUser?.role === 'Accountant'
                ? 'Financial cashflow, commercial milk invoices, and payroll balances are ready for reconciliation.'
                : 'Real-time monitoring across your assigned farm departments and live field operations.'}
            </p>
          </div>

          {/* Quick Action Buttons (Only for permitted modules) */}
          <div className="flex flex-wrap gap-2.5">
            {canSeeMilk && (
              <button
                onClick={() => onNavigate('milk')}
                className="flex items-center gap-2 rounded-xl bg-white px-3.5 py-2 text-xs font-bold text-slate-900 shadow-md hover:bg-slate-100 transition"
              >
                <Droplets className="h-4 w-4 text-sky-500" />
                <span>{t.milk.recordMilk}</span>
              </button>
            )}

            {canSeeHerd && (
              <button
                onClick={() => onNavigate('herd')}
                className="flex items-center gap-2 rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-bold text-white shadow-md hover:bg-emerald-500 transition"
              >
                <PlusCircle className="h-4 w-4" />
                <span>{t.herd.registerAnimal}</span>
              </button>
            )}

            {canSeeFinance && !canSeeHerd && (
              <button
                onClick={() => onNavigate('finance')}
                className="flex items-center gap-2 rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-bold text-white shadow-md hover:bg-emerald-500 transition"
              >
                <CircleDollarSign className="h-4 w-4" />
                <span>Add Transaction</span>
              </button>
            )}
          </div>
        </div>

        {/* Decorative Background Glows */}
        <div className="absolute -right-10 -bottom-10 h-64 w-64 rounded-full bg-emerald-500/10 blur-3xl" />
        <div className="absolute right-1/3 -top-10 h-48 w-48 rounded-full bg-sky-500/10 blur-2xl" />
      </div>

      {/* Role-Protected Summary Metric Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {/* Total Herd Metric (Only if canSeeHerd) */}
        {canSeeHerd && (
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
        )}

        {/* Today's Milk Metric (Only if canSeeMilk) */}
        {canSeeMilk && (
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
        )}

        {/* Net Profit Metric (STRICTLY PRIVACY PROTECTED: Only if canSeeFinance) */}
        {canSeeFinance && (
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
                Income: PKR {(totalIncome / 1000).toFixed(0)}k • Ledger Active
              </p>
            </div>
          </div>
        )}

        {/* Health & Safety Metric (Only if canSeeHealth or canSeeInventory) */}
        {(canSeeHealth || canSeeInventory) && (
          <div
            onClick={() => onNavigate(canSeeHealth ? 'health' : 'inventory')}
            className="group cursor-pointer rounded-2xl border border-border bg-white p-5 shadow-sm transition hover:shadow-md dark:bg-slate-900 card-hover-glow"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                Operational Alerts
              </span>
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-rose-500 text-white shadow-sm shadow-rose-500/20">
                <HeartPulse className="h-4 w-4" />
              </div>
            </div>
            <div className="mt-3">
              <h3 className="text-2xl font-black text-rose-600 dark:text-rose-400">
                {(canSeeHealth ? activeWithdrawals : 0) + (canSeeInventory ? lowStockCount : 0)}{' '}
                <span className="text-sm font-semibold text-slate-400">Active</span>
              </h3>
              <p className="mt-1 text-xs text-rose-500 font-medium">
                {canSeeHealth && `${activeWithdrawals} Milk Withholding`}
                {canSeeHealth && canSeeInventory && ' • '}
                {canSeeInventory && `${lowStockCount} Low Stock`}
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Interactive Multi-Type Charts Section */}
      {(canSeeMilk || canSeeHerd) && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          {/* Milk Production Yield Graph with Multi-Type Switcher (Area / Bar / Line) */}
          {canSeeMilk && (
            <div className={`rounded-3xl border border-border bg-white p-6 shadow-sm dark:bg-slate-900 ${canSeeHerd ? 'lg:col-span-2' : 'lg:col-span-3'}`}>
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between pb-4 border-b border-border gap-3">
                <div>
                  <h3 className="text-base font-bold text-slate-900 dark:text-white">
                    7-Day Farm Milk Production Yield (L)
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Morning vs. Evening milking shift comparisons
                  </p>
                </div>

                {/* Multi-Type Chart Switcher Icons */}
                <div className="flex items-center gap-1 rounded-xl bg-slate-100 p-1 dark:bg-slate-800">
                  <button
                    onClick={() => setMilkChartType('area')}
                    title="Area Chart"
                    className={`flex h-7 w-7 items-center justify-center rounded-lg text-xs transition ${
                      milkChartType === 'area'
                        ? 'bg-white shadow-sm text-emerald-600 dark:bg-slate-700 dark:text-emerald-400 font-bold'
                        : 'text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'
                    }`}
                  >
                    <AreaChartIcon className="h-4 w-4" />
                  </button>
                  <button
                    onClick={() => setMilkChartType('bar')}
                    title="Bar Chart"
                    className={`flex h-7 w-7 items-center justify-center rounded-lg text-xs transition ${
                      milkChartType === 'bar'
                        ? 'bg-white shadow-sm text-emerald-600 dark:bg-slate-700 dark:text-emerald-400 font-bold'
                        : 'text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'
                    }`}
                  >
                    <BarChart2 className="h-4 w-4" />
                  </button>
                  <button
                    onClick={() => setMilkChartType('line')}
                    title="Line Chart"
                    className={`flex h-7 w-7 items-center justify-center rounded-lg text-xs transition ${
                      milkChartType === 'line'
                        ? 'bg-white shadow-sm text-emerald-600 dark:bg-slate-700 dark:text-emerald-400 font-bold'
                        : 'text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'
                    }`}
                  >
                    <LineChartIcon className="h-4 w-4" />
                  </button>
                </div>
              </div>

              {/* Dynamic Chart Body */}
              <div className="mt-5 h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  {milkChartType === 'area' ? (
                    <AreaChart data={milkTrendData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                      <defs>
                        <linearGradient id="colorTotalYield" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor={activeColor.primary} stopOpacity={0.4} />
                          <stop offset="95%" stopColor={activeColor.primary} stopOpacity={0} />
                        </linearGradient>
                        <linearGradient id="colorMorningYield" x1="0" y1="0" x2="0" y2="1">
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
                      <Legend wrapperStyle={{ fontSize: '11px' }} />
                      <Area
                        type="monotone"
                        dataKey="total"
                        stroke={activeColor.primary}
                        strokeWidth={3}
                        fillOpacity={1}
                        fill="url(#colorTotalYield)"
                        name="Total Yield (L)"
                      />
                      <Area
                        type="monotone"
                        dataKey="morning"
                        stroke="#38BDF8"
                        strokeWidth={2}
                        fillOpacity={1}
                        fill="url(#colorMorningYield)"
                        name="Morning Shift (L)"
                      />
                    </AreaChart>
                  ) : milkChartType === 'bar' ? (
                    <BarChart data={milkTrendData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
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
                      <Legend wrapperStyle={{ fontSize: '11px' }} />
                      <Bar dataKey="morning" fill="#38BDF8" name="Morning Shift (L)" radius={[4, 4, 0, 0]} />
                      <Bar dataKey="evening" fill="#0B8D74" name="Evening Shift (L)" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  ) : (
                    <LineChart data={milkTrendData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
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
                      <Legend wrapperStyle={{ fontSize: '11px' }} />
                      <Line
                        type="monotone"
                        dataKey="total"
                        stroke={activeColor.primary}
                        strokeWidth={3}
                        dot={{ r: 4 }}
                        activeDot={{ r: 6 }}
                        name="Total Yield (L)"
                      />
                      <Line
                        type="monotone"
                        dataKey="morning"
                        stroke="#38BDF8"
                        strokeWidth={2}
                        dot={{ r: 3 }}
                        name="Morning Shift (L)"
                      />
                    </LineChart>
                  )}
                </ResponsiveContainer>
              </div>
            </div>
          )}

          {/* Herd Structure Breakdown with Multi-Type Switcher (Donut / Pie / Bar) */}
          {canSeeHerd && (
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

                {/* Multi-Type Switcher */}
                <div className="flex items-center gap-1 rounded-xl bg-slate-100 p-1 dark:bg-slate-800">
                  <button
                    onClick={() => setHerdChartType('donut')}
                    title="Donut Chart"
                    className={`flex h-7 w-7 items-center justify-center rounded-lg text-xs transition ${
                      herdChartType === 'donut'
                        ? 'bg-white shadow-sm text-emerald-600 dark:bg-slate-700 dark:text-emerald-400 font-bold'
                        : 'text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'
                    }`}
                  >
                    <PieChartIcon className="h-4 w-4" />
                  </button>
                  <button
                    onClick={() => setHerdChartType('pie')}
                    title="Solid Pie Chart"
                    className={`flex h-7 w-7 items-center justify-center rounded-lg text-xs transition ${
                      herdChartType === 'pie'
                        ? 'bg-white shadow-sm text-emerald-600 dark:bg-slate-700 dark:text-emerald-400 font-bold'
                        : 'text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'
                    }`}
                  >
                    <span className="font-black text-[10px]">●</span>
                  </button>
                  <button
                    onClick={() => setHerdChartType('bar')}
                    title="Category Bars"
                    className={`flex h-7 w-7 items-center justify-center rounded-lg text-xs transition ${
                      herdChartType === 'bar'
                        ? 'bg-white shadow-sm text-emerald-600 dark:bg-slate-700 dark:text-emerald-400 font-bold'
                        : 'text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'
                    }`}
                  >
                    <BarChart2 className="h-4 w-4" />
                  </button>
                </div>
              </div>

              {/* Dynamic Herd Chart Body */}
              <div className="mt-4 flex h-48 items-center justify-center">
                <ResponsiveContainer width="100%" height="100%">
                  {herdChartType === 'donut' || herdChartType === 'pie' ? (
                    <PieChart>
                      <Pie
                        data={herdDistribution}
                        cx="50%"
                        cy="50%"
                        innerRadius={herdChartType === 'donut' ? 48 : 0}
                        outerRadius={72}
                        paddingAngle={herdChartType === 'donut' ? 4 : 2}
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
                  ) : (
                    <BarChart data={herdDistribution} layout="vertical" margin={{ top: 5, right: 20, left: 20, bottom: 5 }}>
                      <CartesianGrid strokeDasharray="3 3" opacity={0.15} />
                      <XAxis type="number" tick={{ fontSize: 10 }} />
                      <YAxis type="category" dataKey="name" tick={{ fontSize: 10 }} width={70} />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: '#0f172a',
                          borderRadius: '12px',
                          color: '#fff',
                          fontSize: '12px',
                        }}
                      />
                      <Bar dataKey="value" name="Head Count" radius={[0, 4, 4, 0]}>
                        {herdDistribution.map((entry, index) => (
                          <Cell key={`cell-bar-${index}`} fill={entry.color} />
                        ))}
                      </Bar>
                    </BarChart>
                  )}
                </ResponsiveContainer>
              </div>

              {/* Legend Tags */}
              <div className="mt-3 grid grid-cols-2 gap-2 text-xs">
                {herdDistribution.map(item => (
                  <div key={item.name} className="flex items-center gap-2">
                    <span
                      className="h-2.5 w-2.5 rounded-full shrink-0"
                      style={{ backgroundColor: item.color }}
                    />
                    <span className="text-slate-600 dark:text-slate-300 font-medium truncate">
                      {item.name}: <span className="font-bold">{item.value}</span>
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* LIVE FARM OPERATIONS NEWS FEED & ACTIVITY STREAM (NEW) */}
      <div className="rounded-3xl border border-border bg-white p-6 shadow-sm dark:bg-slate-900">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between pb-4 border-b border-border gap-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300">
              <Activity className="h-4 w-4" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                Live Farm Operations News Feed & Audit Trail
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Chronological timeline of milking shifts, veterinary diagnoses, artificial insemination, and warehouse logs
              </p>
            </div>
          </div>

          {/* Activity Category Filters */}
          <div className="flex flex-wrap items-center gap-1.5 text-xs">
            <button
              onClick={() => setActivityFilter('all')}
              className={`rounded-lg px-2.5 py-1 font-semibold transition ${
                activityFilter === 'all'
                  ? 'bg-emerald-600 text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300'
              }`}
            >
              All Activities
            </button>
            {canSeeMilk && (
              <button
                onClick={() => setActivityFilter('milking')}
                className={`rounded-lg px-2.5 py-1 font-semibold transition ${
                  activityFilter === 'milking'
                    ? 'bg-emerald-600 text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300'
                }`}
              >
                Milking
              </button>
            )}
            {canSeeHealth && (
              <button
                onClick={() => setActivityFilter('health')}
                className={`rounded-lg px-2.5 py-1 font-semibold transition ${
                  activityFilter === 'health'
                    ? 'bg-emerald-600 text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300'
                }`}
              >
                Veterinary
              </button>
            )}
            {canSeeBreeding && (
              <button
                onClick={() => setActivityFilter('breeding')}
                className={`rounded-lg px-2.5 py-1 font-semibold transition ${
                  activityFilter === 'breeding'
                    ? 'bg-emerald-600 text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300'
                }`}
              >
                Breeding
              </button>
            )}
            {canSeeFinance && (
              <button
                onClick={() => setActivityFilter('finance')}
                className={`rounded-lg px-2.5 py-1 font-semibold transition ${
                  activityFilter === 'finance'
                    ? 'bg-emerald-600 text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300'
                }`}
              >
                Finance
              </button>
            )}
          </div>
        </div>

        {/* Stream Items List */}
        <div className="mt-4 divide-y divide-border">
          {filteredActivities.length === 0 ? (
            <div className="py-8 text-center text-xs text-slate-400">
              No recent activity logs recorded for this category.
            </div>
          ) : (
            filteredActivities.slice(0, 8).map(act => (
              <div
                key={act.id}
                className="flex items-start justify-between py-3.5 hover:bg-slate-50/50 dark:hover:bg-slate-800/30 px-2 rounded-xl transition gap-3"
              >
                <div className="flex items-start gap-3">
                  <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-slate-100 dark:bg-slate-800">
                    {getActivityIcon(act.entityType)}
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-xs text-slate-900 dark:text-white">
                        {act.description}
                      </span>
                      {act.action && (
                        <span
                          className={`rounded px-1.5 py-0.2 text-[9px] font-bold uppercase ${
                            act.action === 'CREATE'
                              ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                              : act.action === 'UPDATE'
                              ? 'bg-sky-100 text-sky-800 dark:bg-sky-950 dark:text-sky-300'
                              : 'bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300'
                          }`}
                        >
                          {act.action}
                        </span>
                      )}
                    </div>
                    <div className="mt-1 flex items-center gap-2 text-[11px] text-slate-400">
                      <span>By: <span className="font-semibold text-slate-600 dark:text-slate-300">{act.userName || 'Operator'}</span></span>
                      <span>•</span>
                      <span className="flex items-center gap-1 font-mono text-[10px]">
                        <Clock className="h-3 w-3" />
                        {new Date(act.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="shrink-0 text-right">
                  <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-500 dark:bg-slate-800 dark:text-slate-400">
                    {act.entityType || 'Farm Event'}
                  </span>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Authorized Farm Management Modules (Strictly RBAC Filtered) */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">
              Assigned Farm Management Modules ({permittedModules.length})
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Only modules permitted for your security role are shown below
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
          {permittedModules.map(mod => {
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
