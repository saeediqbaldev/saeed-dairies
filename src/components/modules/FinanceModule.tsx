'use client';

import React, { useState, useMemo } from 'react';
import {
  CircleDollarSign,
  Plus,
  Search,
  ArrowUpRight,
  ArrowDownLeft,
  Calendar,
  Receipt,
  Eye,
  Edit2,
  Trash2,
  X,
  ChevronLeft,
  ChevronRight,
  TrendingUp,
} from 'lucide-react';
import { useI18n } from '@/lib/i18n/context';
import { useTheme } from '@/lib/theme/context';
import { useData } from '@/lib/data/context';
import { FinancialTransaction, TransactionType, DateRangeFilter } from '@/lib/types';
import { ViewToggle, ViewMode } from '../common/ViewToggle';
import { DateRangePicker } from '../common/DateRangePicker';
import { ExportButtons } from '../common/ExportButtons';
import { ExportColumn } from '@/lib/export';

export function FinanceModule() {
  const { t } = useI18n();
  const { activeColor } = useTheme();
  const { transactions, addTransaction, updateTransaction, deleteTransaction } = useData();

  // List view by default
  const [viewMode, setViewMode] = useState<ViewMode>('list');
  const [searchQuery, setSearchQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState<string>('all');
  const [dateFilter, setDateFilter] = useState<DateRangeFilter>({ preset: 'all' });

  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(15);

  // Modals
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [viewingTx, setViewingTx] = useState<FinancialTransaction | null>(null);
  const [editingTx, setEditingTx] = useState<FinancialTransaction | null>(null);

  // Form State
  const [formType, setFormType] = useState<TransactionType>('Income');
  const [formCategory, setFormCategory] = useState('Milk Sales');
  const [formAmount, setFormAmount] = useState<number>(45000);
  const [formDesc, setFormDesc] = useState('');
  const [formDate, setFormDate] = useState(new Date().toISOString().slice(0, 10));
  const [formReference, setFormReference] = useState('');
  const [formPaymentMethod, setFormPaymentMethod] = useState('Bank Transfer');

  const filteredTransactions = useMemo(() => {
    return transactions.filter(t => {
      const matchSearch =
        t.category.toLowerCase().includes(searchQuery.toLowerCase()) ||
        t.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (t.referenceNumber && t.referenceNumber.toLowerCase().includes(searchQuery.toLowerCase()));
      const matchType = typeFilter === 'all' || t.type === typeFilter;
      return matchSearch && matchType;
    });
  }, [transactions, searchQuery, typeFilter]);

  const totalPages = Math.ceil(filteredTransactions.length / pageSize) || 1;
  const paginatedTransactions = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return filteredTransactions.slice(start, start + pageSize);
  }, [filteredTransactions, currentPage, pageSize]);

  const totalIncome = transactions.filter(t => t.type === 'Income').reduce((s, t) => s + t.amount, 0);
  const totalExpense = transactions.filter(t => t.type === 'Expense').reduce((s, t) => s + t.amount, 0);
  const netProfit = totalIncome - totalExpense;

  const exportColumns: ExportColumn[] = [
    { header: 'Date', dataKey: 'date' },
    { header: 'Type', dataKey: 'type' },
    { header: 'Category', dataKey: 'category' },
    { header: 'Description', dataKey: 'description' },
    { header: 'Amount (PKR)', dataKey: 'amount' },
    { header: 'Invoice / Ref #', dataKey: 'referenceNumber' },
    { header: 'Payment Method', dataKey: 'paymentMethod' },
  ];

  const handleOpenAdd = () => {
    setFormType('Income');
    setFormCategory('Milk Sales');
    setFormAmount(45000);
    setFormDesc('Daily Bulk Milk Dispatch (Nestle Depot)');
    setFormDate(new Date().toISOString().slice(0, 10));
    setFormReference(`INV-${Date.now().toString().slice(-4)}`);
    setFormPaymentMethod('Bank Transfer');
    setIsAddModalOpen(true);
  };

  const handleOpenEdit = (tx: FinancialTransaction) => {
    setEditingTx(tx);
    setFormType(tx.type);
    setFormCategory(tx.category);
    setFormAmount(tx.amount);
    setFormDesc(tx.description);
    setFormDate(tx.date);
    setFormReference(tx.referenceNumber || '');
    setFormPaymentMethod(tx.paymentMethod || 'Cash');
  };

  const handleSaveAdd = (e: React.FormEvent) => {
    e.preventDefault();
    addTransaction({
      date: formDate,
      type: formType,
      category: formCategory,
      amount: Number(formAmount),
      description: formDesc,
      referenceNumber: formReference,
      paymentMethod: formPaymentMethod,
    });
    setIsAddModalOpen(false);
  };

  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingTx) return;

    updateTransaction(editingTx.id, {
      date: formDate,
      type: formType,
      category: formCategory,
      amount: Number(formAmount),
      description: formDesc,
      referenceNumber: formReference,
      paymentMethod: formPaymentMethod,
    });

    setEditingTx(null);
    if (viewingTx?.id === editingTx.id) {
      setViewingTx({
        ...viewingTx,
        date: formDate,
        type: formType,
        category: formCategory,
        amount: Number(formAmount),
        description: formDesc,
        referenceNumber: formReference,
        paymentMethod: formPaymentMethod,
      });
    }
  };

  const handleDelete = (id: string) => {
    if (window.confirm('Delete this financial ledger entry?')) {
      deleteTransaction(id);
      if (viewingTx?.id === id) setViewingTx(null);
      if (editingTx?.id === id) setEditingTx(null);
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
              <CircleDollarSign className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white tracking-tight">
                {t.modules.finance}
              </h1>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Milk sales revenues, operational expenses & net profit ledger
              </p>
            </div>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex flex-wrap items-center gap-2">
          <ViewToggle mode={viewMode} onChange={setViewMode} />
          <DateRangePicker value={dateFilter} onChange={setDateFilter} />
          <ExportButtons
            title="Saeed Dairies - Financial Accounts & Cash Flow Statement"
            subtitle="Commercial milk revenue, silage feed procurement, veterinary and payroll logs"
            filename="saeed_dairies_financial_ledger"
            columns={exportColumns}
            data={filteredTransactions}
          />
          <button
            onClick={handleOpenAdd}
            className="flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold text-white shadow-md transition hover:opacity-95"
            style={{ backgroundColor: activeColor.primary }}
          >
            <Plus className="h-4 w-4" />
            <span>{t.finance.addTransaction}</span>
          </button>
        </div>
      </div>

      {/* Financial KPIs */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div className="rounded-2xl border border-border bg-white p-3.5 shadow-sm dark:bg-slate-900">
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Gross Revenues</span>
          <h3 className="mt-0.5 text-xl font-black text-emerald-600">PKR {totalIncome.toLocaleString()}</h3>
        </div>
        <div className="rounded-2xl border border-border bg-white p-3.5 shadow-sm dark:bg-slate-900">
          <span className="text-[10px] font-bold uppercase tracking-wider text-rose-500">Operating Expenses</span>
          <h3 className="mt-0.5 text-xl font-black text-rose-600">PKR {totalExpense.toLocaleString()}</h3>
        </div>
        <div className="rounded-2xl border border-border bg-white p-3.5 shadow-sm dark:bg-slate-900">
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Net Farm Profit</span>
          <h3 className={`mt-0.5 text-xl font-black ${netProfit >= 0 ? 'text-emerald-600' : 'text-rose-600'}`}>
            PKR {netProfit.toLocaleString()}
          </h3>
        </div>
      </div>

      {/* Search & Filter */}
      <div className="grid grid-cols-1 gap-2.5 rounded-2xl border border-border bg-white p-2.5 shadow-sm dark:bg-slate-900 sm:grid-cols-3">
        <div className="relative sm:col-span-2">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={e => {
              setSearchQuery(e.target.value);
              setCurrentPage(1);
            }}
            placeholder="Search invoice number, category, or description..."
            className="w-full rounded-xl border border-border bg-slate-50 py-2 pl-9 pr-3 text-xs text-slate-800 dark:bg-slate-800 dark:text-slate-200"
          />
        </div>

        <div>
          <select
            value={typeFilter}
            onChange={e => {
              setTypeFilter(e.target.value);
              setCurrentPage(1);
            }}
            className="w-full rounded-xl border border-border bg-slate-50 px-3 py-2 text-xs font-medium text-slate-800 dark:bg-slate-800 dark:text-slate-200"
          >
            <option value="all">All Cashflow Types</option>
            <option value="Income">Income (+)</option>
            <option value="Expense">Expense (-)</option>
          </select>
        </div>
      </div>

      {/* Main Content: LIST VIEW (Default) */}
      {viewMode === 'list' ? (
        <div className="overflow-hidden rounded-2xl border border-border bg-white shadow-sm dark:bg-slate-900">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-600 dark:text-slate-300">
              <thead className="border-b border-border bg-slate-50 text-[11px] font-bold text-slate-700 uppercase tracking-wider dark:bg-slate-800 dark:text-slate-300">
                <tr>
                  <th className="px-4 py-3">Date</th>
                  <th className="px-4 py-3">Ref / Invoice #</th>
                  <th className="px-4 py-3">Category</th>
                  <th className="px-4 py-3">Description</th>
                  <th className="px-4 py-3">Type</th>
                  <th className="px-4 py-3">Payment Method</th>
                  <th className="px-4 py-3">Amount (PKR)</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {paginatedTransactions.map(tx => (
                  <tr
                    key={tx.id}
                    onClick={() => setViewingTx(tx)}
                    className="cursor-pointer hover:bg-slate-50/80 dark:hover:bg-slate-800/50 transition"
                  >
                    <td className="px-4 py-3 font-mono text-slate-500">{tx.date}</td>
                    <td className="px-4 py-3 font-mono font-bold text-slate-900 dark:text-white">
                      {tx.referenceNumber || '—'}
                    </td>
                    <td className="px-4 py-3 font-semibold">{tx.category}</td>
                    <td className="px-4 py-3 text-slate-600 dark:text-slate-300 truncate max-w-[200px]">{tx.description}</td>
                    <td className="px-4 py-3">
                      <span
                        className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                          tx.type === 'Income'
                            ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300'
                            : 'bg-rose-100 text-rose-800 dark:bg-rose-950/60 dark:text-rose-300'
                        }`}
                      >
                        {tx.type}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-slate-400">{tx.paymentMethod || 'Cash'}</td>
                    <td className={`px-4 py-3 font-mono font-bold ${tx.type === 'Income' ? 'text-emerald-600' : 'text-rose-600'}`}>
                      {tx.type === 'Income' ? '+' : '-'} PKR {tx.amount.toLocaleString()}
                    </td>
                    <td className="px-4 py-3 text-right" onClick={e => e.stopPropagation()}>
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          onClick={() => setViewingTx(tx)}
                          title="View Invoice"
                          className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800"
                        >
                          <Eye className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => handleOpenEdit(tx)}
                          title="Edit Transaction"
                          className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-emerald-600 dark:hover:bg-slate-800"
                        >
                          <Edit2 className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(tx.id)}
                          title="Delete"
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
            <div>Showing {paginatedTransactions.length} of {filteredTransactions.length} transactions</div>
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
          {paginatedTransactions.map(tx => (
            <div
              key={tx.id}
              onClick={() => setViewingTx(tx)}
              className="cursor-pointer rounded-2xl border border-border bg-white p-5 shadow-sm transition hover:shadow-md dark:bg-slate-900 card-hover-glow flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs font-bold text-slate-400">
                    {tx.referenceNumber || 'TXN'}
                  </span>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                      tx.type === 'Income'
                        ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300'
                        : 'bg-rose-100 text-rose-800 dark:bg-rose-950/60 dark:text-rose-300'
                    }`}
                  >
                    {tx.type}
                  </span>
                </div>
                <h3 className="mt-2 text-xl font-black text-slate-900 dark:text-white">
                  PKR {tx.amount.toLocaleString()}
                </h3>
                <p className="text-xs font-semibold text-slate-600 dark:text-slate-300 mt-1">{tx.category}</p>
                <p className="text-[11px] text-slate-400 mt-0.5 line-clamp-2">{tx.description}</p>
              </div>

              <div className="mt-4 flex items-center justify-between border-t border-border pt-3 text-[11px] text-slate-400" onClick={e => e.stopPropagation()}>
                <span>{tx.date}</span>
                <div className="flex items-center gap-2">
                  <button onClick={() => handleOpenEdit(tx)} className="text-emerald-600 hover:underline font-semibold">
                    Edit
                  </button>
                  <button onClick={() => handleDelete(tx.id)} className="text-rose-500 hover:text-rose-700">
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* FULL DETAILS VIEW MODAL */}
      {viewingTx && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm animate-in fade-in">
          <div className="w-full max-w-xl rounded-3xl border border-border bg-white p-6 shadow-2xl dark:bg-slate-900 animate-in zoom-in-95 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-border pb-4">
              <div>
                <h3 className="font-black text-lg text-slate-900 dark:text-white">
                  Transaction Voucher: {viewingTx.referenceNumber || viewingTx.id}
                </h3>
                <p className="text-xs text-slate-500">{viewingTx.date} • {viewingTx.category}</p>
              </div>
              <button
                onClick={() => setViewingTx(null)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-5 grid grid-cols-2 gap-3 text-xs">
              <div className="rounded-xl bg-slate-50 p-3 dark:bg-slate-800">
                <span className="text-slate-400 text-[10px] uppercase font-bold">Transaction Amount</span>
                <p className={`font-black text-xl mt-0.5 ${viewingTx.type === 'Income' ? 'text-emerald-600' : 'text-rose-600'}`}>
                  {viewingTx.type === 'Income' ? '+' : '-'} PKR {viewingTx.amount.toLocaleString()}
                </p>
              </div>
              <div className="rounded-xl bg-slate-50 p-3 dark:bg-slate-800">
                <span className="text-slate-400 text-[10px] uppercase font-bold">Payment Method</span>
                <p className="font-bold text-sm text-slate-900 dark:text-white mt-0.5">{viewingTx.paymentMethod || 'Bank Transfer'}</p>
              </div>
            </div>

            <div className="mt-4 rounded-xl border border-border p-3 text-xs">
              <span className="font-bold block text-slate-400 text-[10px] uppercase">Ledger Narration / Description</span>
              <p className="text-slate-800 dark:text-slate-200 mt-1">{viewingTx.description}</p>
            </div>

            <div className="mt-6 flex justify-end gap-2 border-t border-border pt-4">
              <button
                onClick={() => handleOpenEdit(viewingTx)}
                className="flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold text-white shadow-sm"
                style={{ backgroundColor: activeColor.primary }}
              >
                <Edit2 className="h-3.5 w-3.5" />
                <span>Edit Transaction</span>
              </button>
              <button
                onClick={() => setViewingTx(null)}
                className="rounded-xl border border-border px-4 py-2 text-xs font-semibold text-slate-600 dark:text-slate-300"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* EDIT MODAL */}
      {editingTx && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm animate-in fade-in">
          <div className="w-full max-w-lg rounded-3xl border border-border bg-white p-6 shadow-2xl dark:bg-slate-900 animate-in zoom-in-95 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-border pb-4">
              <h3 className="font-bold text-base text-slate-900 dark:text-white">
                Edit Transaction ({editingTx.referenceNumber || editingTx.id})
              </h3>
              <button
                onClick={() => setEditingTx(null)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSaveEdit} className="mt-4 space-y-3.5 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Flow Type</label>
                  <select
                    value={formType}
                    onChange={e => setFormType(e.target.value as TransactionType)}
                    className="w-full rounded-xl border border-border bg-slate-50 px-3 py-2 text-xs text-slate-800 dark:bg-slate-800 dark:text-slate-200"
                  >
                    <option value="Income">Income (+)</option>
                    <option value="Expense">Expense (-)</option>
                  </select>
                </div>
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Category</label>
                  <input
                    type="text"
                    required
                    value={formCategory}
                    onChange={e => setFormCategory(e.target.value)}
                    className="w-full rounded-xl border border-border bg-slate-50 px-3 py-2 text-xs text-slate-800 dark:bg-slate-800 dark:text-slate-200"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Amount (PKR) *</label>
                  <input
                    type="number"
                    required
                    value={formAmount}
                    onChange={e => setFormAmount(parseFloat(e.target.value))}
                    className="w-full rounded-xl border border-border bg-slate-50 px-3 py-2 text-xs text-slate-800 dark:bg-slate-800 dark:text-slate-200"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Date</label>
                  <input
                    type="date"
                    value={formDate}
                    onChange={e => setFormDate(e.target.value)}
                    className="w-full rounded-xl border border-border bg-slate-50 px-3 py-2 text-xs text-slate-800 dark:bg-slate-800 dark:text-slate-200"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Description / Narration</label>
                <input
                  type="text"
                  value={formDesc}
                  onChange={e => setFormDesc(e.target.value)}
                  className="w-full rounded-xl border border-border bg-slate-50 px-3 py-2 text-xs text-slate-800 dark:bg-slate-800 dark:text-slate-200"
                />
              </div>

              <div className="flex justify-end gap-2 border-t border-border pt-4">
                <button
                  type="button"
                  onClick={() => setEditingTx(null)}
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

      {/* ADD TRANSACTION MODAL */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm animate-in fade-in">
          <div className="w-full max-w-lg rounded-3xl border border-border bg-white p-6 shadow-2xl dark:bg-slate-900 animate-in zoom-in-95 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-border pb-4">
              <h3 className="font-bold text-base text-slate-900 dark:text-white">
                {t.finance.addTransaction}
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
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Transaction Type</label>
                  <select
                    value={formType}
                    onChange={e => setFormType(e.target.value as TransactionType)}
                    className="w-full rounded-xl border border-border bg-slate-50 px-3 py-2 text-xs text-slate-800 dark:bg-slate-800 dark:text-slate-200"
                  >
                    <option value="Income">Income (Revenue)</option>
                    <option value="Expense">Expense (Cost)</option>
                  </select>
                </div>
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Category</label>
                  <select
                    value={formCategory}
                    onChange={e => setFormCategory(e.target.value)}
                    className="w-full rounded-xl border border-border bg-slate-50 px-3 py-2 text-xs text-slate-800 dark:bg-slate-800 dark:text-slate-200"
                  >
                    <option value="Milk Sales">Milk Sales (Wholesale / Retail)</option>
                    <option value="Animal Sales">Livestock / Heifer Sales</option>
                    <option value="Feed Purchase">Feed & Wanda Purchase</option>
                    <option value="Silage Fodder">Silage & Green Fodder</option>
                    <option value="Veterinary Medicines">Veterinary & Meds</option>
                    <option value="Employee Salaries">Employee Payroll / Wages</option>
                    <option value="Fuel Electricity">Solar, Fuel & Electricity</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Amount (PKR) *</label>
                  <input
                    type="number"
                    required
                    value={formAmount}
                    onChange={e => setFormAmount(parseFloat(e.target.value))}
                    className="w-full rounded-xl border border-border bg-slate-50 px-3 py-2 text-xs text-slate-800 dark:bg-slate-800 dark:text-slate-200"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Invoice / Reference #</label>
                  <input
                    type="text"
                    value={formReference}
                    onChange={e => setFormReference(e.target.value)}
                    placeholder="INV-0089"
                    className="w-full rounded-xl border border-border bg-slate-50 px-3 py-2 text-xs text-slate-800 dark:bg-slate-800 dark:text-slate-200"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Description / Notes</label>
                <input
                  type="text"
                  value={formDesc}
                  onChange={e => setFormDesc(e.target.value)}
                  placeholder="e.g. Milk supply dispatch #402 to Nestlé"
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
                  Save Transaction
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
