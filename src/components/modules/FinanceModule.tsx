'use client';

import React, { useState } from 'react';
import {
  CircleDollarSign,
  Plus,
  Search,
  ArrowUpRight,
  ArrowDownRight,
  TrendingUp,
  Receipt,
  Trash2,
  X,
  CreditCard,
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
} from 'recharts';
import { useI18n } from '@/lib/i18n/context';
import { useTheme } from '@/lib/theme/context';
import { useData } from '@/lib/data/context';
import { FinancialTransaction, TransactionType, FinancialCategory, DateRangeFilter } from '@/lib/types';
import { ViewToggle, ViewMode } from '../common/ViewToggle';
import { DateRangePicker } from '../common/DateRangePicker';
import { ExportButtons } from '../common/ExportButtons';
import { ExportColumn } from '@/lib/export';

export function FinanceModule() {
  const { t } = useI18n();
  const { activeColor } = useTheme();
  const { transactions, addTransaction, deleteTransaction } = useData();

  const [viewMode, setViewMode] = useState<ViewMode>('grid');
  const [searchQuery, setSearchQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState<string>('all');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [dateFilter, setDateFilter] = useState<DateRangeFilter>({ preset: 'all' });
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);

  // Form State
  const [formType, setFormType] = useState<TransactionType>('Income');
  const [formCategory, setFormCategory] = useState<FinancialCategory>('Milk_Sales');
  const [formAmount, setFormAmount] = useState<number>(50000);
  const [formDesc, setFormDesc] = useState('');
  const [formInvoice, setFormInvoice] = useState('');
  const [formPaymentMethod, setFormPaymentMethod] = useState<'Cash' | 'Bank_Transfer' | 'Cheque' | 'Mobile_Wallet'>('Bank_Transfer');
  const [formParty, setFormParty] = useState('');

  const filteredTransactions = transactions.filter(tr => {
    const matchSearch =
      tr.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      tr.category.toLowerCase().includes(searchQuery.toLowerCase()) ||
      tr.partyName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      tr.invoiceNo?.toLowerCase().includes(searchQuery.toLowerCase());

    const matchType = typeFilter === 'all' || tr.type === typeFilter;
    const matchCategory = categoryFilter === 'all' || tr.category === categoryFilter;

    return matchSearch && matchType && matchCategory;
  });

  const totalIncome = filteredTransactions
    .filter(t => t.type === 'Income')
    .reduce((sum, t) => sum + t.amount, 0);

  const totalExpense = filteredTransactions
    .filter(t => t.type === 'Expense')
    .reduce((sum, t) => sum + t.amount, 0);

  const netProfit = totalIncome - totalExpense;

  const financialChartData = [
    { month: 'Apr', income: 720000, expense: 450000, profit: 270000 },
    { month: 'May', income: 780000, expense: 480000, profit: 300000 },
    { month: 'Jun', income: 810000, expense: 510000, profit: 300000 },
    { month: 'Jul', income: 840000, expense: 490000, profit: 350000 },
    { month: 'Aug', income: totalIncome, expense: totalExpense, profit: netProfit },
  ];

  const exportColumns: ExportColumn[] = [
    { header: 'Date', dataKey: 'date' },
    { header: 'Type', dataKey: 'type' },
    { header: 'Category', dataKey: 'category' },
    { header: 'Amount (PKR)', dataKey: 'amount' },
    { header: 'Invoice #', dataKey: 'invoiceNo' },
    { header: 'Party / Customer / Vendor', dataKey: 'partyName' },
    { header: 'Payment Method', dataKey: 'paymentMethod' },
    { header: 'Description', dataKey: 'description' },
  ];

  const handleSaveTransaction = (e: React.FormEvent) => {
    e.preventDefault();
    addTransaction({
      type: formType,
      category: formCategory,
      amount: Number(formAmount),
      date: new Date().toISOString().slice(0, 10),
      description: formDesc,
      invoiceNo: formInvoice || `INV-${Date.now().toString().slice(-4)}`,
      paymentMethod: formPaymentMethod,
      partyName: formParty,
    });

    setIsAddModalOpen(false);
    setFormDesc('');
    setFormParty('');
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <div
              className="flex h-9 w-9 items-center justify-center rounded-xl text-white shadow-sm"
              style={{ backgroundColor: '#10B981' }}
            >
              <CircleDollarSign className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white">
                {t.modules.finance}
              </h1>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {t.modules.financeDesc}
              </p>
            </div>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex flex-wrap items-center gap-2">
          <ViewToggle mode={viewMode} onChange={setViewMode} />
          <DateRangePicker value={dateFilter} onChange={setDateFilter} />
          <ExportButtons
            title="Saeed Dairies - Profit & Loss Financial Statement"
            subtitle="Income from milk/livestock vs operational costs (feed, veterinary, payroll)"
            filename="saeed_dairies_financial_statement"
            columns={exportColumns}
            data={filteredTransactions}
          />
          <button
            onClick={() => setIsAddModalOpen(true)}
            className="flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold text-white shadow-md transition hover:opacity-95"
            style={{ backgroundColor: activeColor.primary }}
          >
            <Plus className="h-4 w-4" />
            <span>{t.finance.recordTransaction}</span>
          </button>
        </div>
      </div>

      {/* 3 Metric Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-border bg-white p-4 shadow-sm dark:bg-slate-900">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-slate-400 uppercase">Total Income</span>
            <ArrowUpRight className="h-4 w-4 text-emerald-500" />
          </div>
          <h3 className="mt-1 text-2xl font-black text-emerald-600 dark:text-emerald-400">
            PKR {totalIncome.toLocaleString()}
          </h3>
          <p className="mt-1 text-xs text-slate-500 font-medium">Milk Revenue + Livestock Sales</p>
        </div>

        <div className="rounded-2xl border border-border bg-white p-4 shadow-sm dark:bg-slate-900">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-slate-400 uppercase">Total Expenses</span>
            <ArrowDownRight className="h-4 w-4 text-rose-500" />
          </div>
          <h3 className="mt-1 text-2xl font-black text-rose-600 dark:text-rose-400">
            PKR {totalExpense.toLocaleString()}
          </h3>
          <p className="mt-1 text-xs text-slate-500 font-medium">Feed, Labor Payroll, Vet & Fuel</p>
        </div>

        <div className="rounded-2xl border border-border bg-white p-4 shadow-sm dark:bg-slate-900">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-slate-400 uppercase">Net Farm Profit</span>
            <TrendingUp className="h-4 w-4 text-emerald-500" />
          </div>
          <h3 className="mt-1 text-2xl font-black text-slate-900 dark:text-white">
            PKR {netProfit.toLocaleString()}
          </h3>
          <p className="mt-1 text-xs text-emerald-600 font-medium">
            Margin: {((netProfit / (totalIncome || 1)) * 100).toFixed(1)}%
          </p>
        </div>
      </div>

      {/* Monthly Financial Cash Flow Chart */}
      <div className="rounded-3xl border border-border bg-white p-6 shadow-sm dark:bg-slate-900">
        <div className="flex items-center justify-between pb-4 border-b border-border">
          <div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              Financial Cash Flow: Income vs. Expenses (PKR)
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Monthly revenue growth and cost control
            </p>
          </div>
        </div>

        <div className="mt-5 h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={financialChartData}>
              <CartesianGrid strokeDasharray="3 3" opacity={0.15} />
              <XAxis dataKey="month" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 11 }} tickFormatter={v => `${(v / 1000).toFixed(0)}k`} />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#0f172a',
                  borderRadius: '12px',
                  color: '#fff',
                  fontSize: '12px',
                }}
                formatter={(val: any) => `PKR ${Number(val).toLocaleString()}`}
              />
              <Legend wrapperStyle={{ fontSize: '12px', paddingTop: '10px' }} />
              <Bar dataKey="income" fill="#0B8D74" name="Income (PKR)" radius={[4, 4, 0, 0]} />
              <Bar dataKey="expense" fill="#F43F5E" name="Expenses (PKR)" radius={[4, 4, 0, 0]} />
              <Bar dataKey="profit" fill="#38BDF8" name="Net Profit (PKR)" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Filter & Search */}
      <div className="grid grid-cols-1 gap-3 rounded-2xl border border-border bg-white p-3 shadow-sm dark:bg-slate-900 sm:grid-cols-4">
        <div className="relative sm:col-span-2">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            placeholder="Search by invoice, description, vendor, or customer..."
            className="w-full rounded-xl border border-border bg-slate-50 py-2 pl-9 pr-3 text-xs dark:bg-slate-800 text-slate-800 dark:text-slate-200"
          />
        </div>

        <div>
          <select
            value={typeFilter}
            onChange={e => setTypeFilter(e.target.value)}
            className="w-full rounded-xl border border-border bg-slate-50 px-3 py-2 text-xs font-medium dark:bg-slate-800 text-slate-800 dark:text-slate-200"
          >
            <option value="all">All Types</option>
            <option value="Income">Income (+)</option>
            <option value="Expense">Expense (-)</option>
          </select>
        </div>

        <div>
          <select
            value={categoryFilter}
            onChange={e => setCategoryFilter(e.target.value)}
            className="w-full rounded-xl border border-border bg-slate-50 px-3 py-2 text-xs font-medium dark:bg-slate-800 text-slate-800 dark:text-slate-200"
          >
            <option value="all">All Categories</option>
            <option value="Milk_Sales">Milk Sales</option>
            <option value="Livestock_Sales">Livestock Sales</option>
            <option value="Feed_Purchase">Feed Purchase</option>
            <option value="Vet_Medicine">Veterinary & Meds</option>
            <option value="Salaries">Salaries & Payroll</option>
            <option value="Utilities_Fuel">Utilities & Diesel</option>
          </select>
        </div>
      </div>

      {/* Main View: Grid vs List */}
      {viewMode === 'grid' ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3">
          {filteredTransactions.map(tx => (
            <div
              key={tx.id}
              className="rounded-3xl border border-border bg-white p-5 shadow-sm transition hover:shadow-md dark:bg-slate-900 card-hover-glow"
            >
              <div className="flex items-center justify-between">
                <span
                  className={`rounded-full px-2.5 py-1 text-xs font-bold ${
                    tx.type === 'Income'
                      ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300'
                      : 'bg-rose-100 text-rose-800 dark:bg-rose-950/60 dark:text-rose-300'
                  }`}
                >
                  {tx.type} • {tx.category.replace('_', ' ')}
                </span>
                <span className="font-mono text-xs text-slate-400">{tx.invoiceNo}</span>
              </div>

              <div className="mt-3">
                <h3
                  className={`text-2xl font-black ${
                    tx.type === 'Income'
                      ? 'text-emerald-600 dark:text-emerald-400'
                      : 'text-rose-600 dark:text-rose-400'
                  }`}
                >
                  {tx.type === 'Income' ? '+' : '-'} PKR {tx.amount.toLocaleString()}
                </h3>
                <p className="mt-1 text-xs text-slate-700 dark:text-slate-300 font-medium">
                  {tx.description}
                </p>
              </div>

              <div className="mt-4 space-y-1 rounded-xl bg-slate-50 p-2.5 text-[11px] dark:bg-slate-800/50">
                <p className="text-slate-500">
                  <span className="font-semibold text-slate-700 dark:text-slate-300">Party:</span>{' '}
                  {tx.partyName || 'Direct'}
                </p>
                <p className="text-slate-500">
                  <span className="font-semibold text-slate-700 dark:text-slate-300">Method:</span>{' '}
                  {tx.paymentMethod.replace('_', ' ')}
                </p>
              </div>

              <div className="mt-4 flex items-center justify-between border-t border-border pt-3 text-[10px] text-slate-400">
                <span>{tx.date}</span>
                <button
                  onClick={() => deleteTransaction(tx.id)}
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
                  <th className="px-4 py-3.5">Invoice #</th>
                  <th className="px-4 py-3.5">Category</th>
                  <th className="px-4 py-3.5">Party / Beneficiary</th>
                  <th className="px-4 py-3.5">Description</th>
                  <th className="px-4 py-3.5">Method</th>
                  <th className="px-4 py-3.5">Amount (PKR)</th>
                  <th className="px-4 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {filteredTransactions.map(tx => (
                  <tr key={tx.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/50 transition">
                    <td className="px-4 py-3 font-mono">{tx.date}</td>
                    <td className="px-4 py-3 font-mono font-semibold">{tx.invoiceNo}</td>
                    <td className="px-4 py-3">
                      <span
                        className={`rounded px-1.5 py-0.5 text-[10px] font-bold ${
                          tx.type === 'Income'
                            ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300'
                            : 'bg-rose-100 text-rose-800 dark:bg-rose-950/60 dark:text-rose-300'
                        }`}
                      >
                        {tx.category.replace('_', ' ')}
                      </span>
                    </td>
                    <td className="px-4 py-3 font-medium text-slate-800 dark:text-slate-200">
                      {tx.partyName || '-'}
                    </td>
                    <td className="px-4 py-3 text-slate-600 dark:text-slate-400 max-w-xs truncate">
                      {tx.description}
                    </td>
                    <td className="px-4 py-3">{tx.paymentMethod.replace('_', ' ')}</td>
                    <td
                      className={`px-4 py-3 font-bold ${
                        tx.type === 'Income'
                          ? 'text-emerald-600 dark:text-emerald-400'
                          : 'text-rose-600 dark:text-rose-400'
                      }`}
                    >
                      {tx.type === 'Income' ? '+' : '-'} PKR {tx.amount.toLocaleString()}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button
                        onClick={() => deleteTransaction(tx.id)}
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

      {/* Add Transaction Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm animate-in fade-in">
          <div className="w-full max-w-lg rounded-3xl border border-border bg-white p-6 shadow-2xl dark:bg-slate-900 animate-in zoom-in-95 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-border pb-4">
              <h3 className="font-bold text-lg text-slate-900 dark:text-white">
                {t.finance.recordTransaction}
              </h3>
              <button
                onClick={() => setIsAddModalOpen(false)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSaveTransaction} className="mt-5 space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Transaction Type *
                  </label>
                  <select
                    value={formType}
                    onChange={e => setFormType(e.target.value as any)}
                    className="w-full rounded-xl border border-border bg-slate-50 px-3 py-2 text-xs dark:bg-slate-800 text-slate-800 dark:text-slate-200"
                  >
                    <option value="Income">Income (+)</option>
                    <option value="Expense">Expense (-)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    {t.finance.category}
                  </label>
                  <select
                    value={formCategory}
                    onChange={e => setFormCategory(e.target.value as any)}
                    className="w-full rounded-xl border border-border bg-slate-50 px-3 py-2 text-xs dark:bg-slate-800 text-slate-800 dark:text-slate-200"
                  >
                    <option value="Milk_Sales">Milk Sales Revenue</option>
                    <option value="Livestock_Sales">Livestock Sales</option>
                    <option value="Feed_Purchase">Feed & Silage Purchase</option>
                    <option value="Vet_Medicine">Veterinary & Meds</option>
                    <option value="Salaries">Labor & Staff Salaries</option>
                    <option value="Utilities_Fuel">Diesel, Electricity, Solar</option>
                    <option value="Equipment_Maint">Equipment Maintenance</option>
                    <option value="Miscellaneous">Miscellaneous</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Amount (PKR) *
                  </label>
                  <input
                    type="number"
                    required
                    value={formAmount}
                    onChange={e => setFormAmount(parseFloat(e.target.value))}
                    className="w-full rounded-xl border border-border bg-slate-50 px-3 py-2 text-xs dark:bg-slate-800 text-slate-800 dark:text-slate-200"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Invoice / Receipt #
                  </label>
                  <input
                    type="text"
                    value={formInvoice}
                    onChange={e => setFormInvoice(e.target.value)}
                    placeholder="e.g. INV-2026-090"
                    className="w-full rounded-xl border border-border bg-slate-50 px-3 py-2 text-xs dark:bg-slate-800 text-slate-800 dark:text-slate-200"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Party / Vendor / Customer
                  </label>
                  <input
                    type="text"
                    value={formParty}
                    onChange={e => setFormParty(e.target.value)}
                    placeholder="e.g. Nestle Hub / Punjab Feeds"
                    className="w-full rounded-xl border border-border bg-slate-50 px-3 py-2 text-xs dark:bg-slate-800 text-slate-800 dark:text-slate-200"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    {t.finance.paymentMethod}
                  </label>
                  <select
                    value={formPaymentMethod}
                    onChange={e => setFormPaymentMethod(e.target.value as any)}
                    className="w-full rounded-xl border border-border bg-slate-50 px-3 py-2 text-xs dark:bg-slate-800 text-slate-800 dark:text-slate-200"
                  >
                    <option value="Bank_Transfer">Bank Transfer (HBL / Meezan)</option>
                    <option value="Cash">Cash</option>
                    <option value="Cheque">Cheque</option>
                    <option value="Mobile_Wallet">EasyPaisa / JazzCash</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Description *
                </label>
                <input
                  type="text"
                  required
                  value={formDesc}
                  onChange={e => setFormDesc(e.target.value)}
                  placeholder="e.g. Delivery of 2,200L fresh chilled milk"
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
