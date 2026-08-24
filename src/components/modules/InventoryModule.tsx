'use client';

import React, { useState, useMemo } from 'react';
import {
  Package,
  Plus,
  Search,
  AlertTriangle,
  CheckCircle2,
  RefreshCw,
  Eye,
  Edit2,
  Trash2,
  X,
  ChevronLeft,
  ChevronRight,
  Boxes,
} from 'lucide-react';
import { useI18n } from '@/lib/i18n/context';
import { useTheme } from '@/lib/theme/context';
import { useData } from '@/lib/data/context';
import { InventoryItem, DateRangeFilter } from '@/lib/types';
import { ViewToggle, ViewMode } from '../common/ViewToggle';
import { DateRangePicker } from '../common/DateRangePicker';
import { ExportButtons } from '../common/ExportButtons';
import { ExportColumn } from '@/lib/export';

export function InventoryModule() {
  const { t } = useI18n();
  const { activeColor } = useTheme();
  const { inventory, addInventoryItem, updateInventoryItem, deleteInventoryItem } = useData();

  // List view by default
  const [viewMode, setViewMode] = useState<ViewMode>('list');
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [dateFilter, setDateFilter] = useState<DateRangeFilter>({ preset: 'all' });

  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(15);

  // Modals
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [viewingItem, setViewingItem] = useState<InventoryItem | null>(null);
  const [editingItem, setEditingItem] = useState<InventoryItem | null>(null);

  // Form State
  const [formCode, setFormCode] = useState('');
  const [formName, setFormName] = useState('');
  const [formCategory, setFormCategory] = useState<any>('Feed_Fodder');
  const [formQuantity, setFormQuantity] = useState<number>(50);
  const [formUnit, setFormUnit] = useState('bags (50kg)');
  const [formThreshold, setFormThreshold] = useState<number>(20);
  const [formPrice, setFormPrice] = useState<number>(2500);
  const [formLocation, setFormLocation] = useState('Warehouse A');
  const [formSupplier, setFormSupplier] = useState('');

  const filteredInventory = useMemo(() => {
    return inventory.filter(item => {
      const matchSearch =
        item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.itemCode.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.location.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (item.supplier && item.supplier.toLowerCase().includes(searchQuery.toLowerCase()));
      const matchCategory = categoryFilter === 'all' || item.category === categoryFilter;
      return matchSearch && matchCategory;
    });
  }, [inventory, searchQuery, categoryFilter]);

  const totalPages = Math.ceil(filteredInventory.length / pageSize) || 1;
  const paginatedInventory = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return filteredInventory.slice(start, start + pageSize);
  }, [filteredInventory, currentPage, pageSize]);

  const lowStockCount = inventory.filter(i => i.status === 'Low_Stock').length;
  const totalStockValue = inventory.reduce((sum, i) => sum + i.quantity * i.unitPrice, 0);

  const exportColumns: ExportColumn[] = [
    { header: 'Item Code', dataKey: 'itemCode' },
    { header: 'Item Name', dataKey: 'name' },
    { header: 'Category', dataKey: 'category' },
    { header: 'Stock Level', dataKey: 'quantity' },
    { header: 'Unit', dataKey: 'unit' },
    { header: 'Reorder Threshold', dataKey: 'minThreshold' },
    { header: 'Unit Price (PKR)', dataKey: 'unitPrice' },
    { header: 'Storage Location', dataKey: 'location' },
    { header: 'Supplier / Vendor', dataKey: 'supplier' },
    { header: 'Status', dataKey: 'status' },
  ];

  const handleOpenAdd = () => {
    setFormCode(`ITM-${Date.now().toString().slice(-4)}`);
    setFormName('');
    setFormCategory('Feed_Fodder');
    setFormQuantity(50);
    setFormUnit('bags (50kg)');
    setFormThreshold(20);
    setFormPrice(2500);
    setFormLocation('Warehouse A');
    setFormSupplier('Punjab Feeds');
    setIsAddModalOpen(true);
  };

  const handleOpenEdit = (item: InventoryItem) => {
    setEditingItem(item);
    setFormCode(item.itemCode);
    setFormName(item.name);
    setFormCategory(item.category);
    setFormQuantity(item.quantity);
    setFormUnit(item.unit);
    setFormThreshold(item.minThreshold);
    setFormPrice(item.unitPrice);
    setFormLocation(item.location);
    setFormSupplier(item.supplier || '');
  };

  const handleSaveAdd = (e: React.FormEvent) => {
    e.preventDefault();
    const qty = Number(formQuantity);
    const minT = Number(formThreshold);

    addInventoryItem({
      itemCode: formCode || `ITM-${Date.now().toString().slice(-4)}`,
      name: formName,
      category: formCategory,
      quantity: qty,
      unit: formUnit,
      minThreshold: minT,
      unitPrice: Number(formPrice),
      location: formLocation,
      supplier: formSupplier,
      lastRestockedDate: new Date().toISOString().slice(0, 10),
      status: qty <= minT ? 'Low_Stock' : 'In_Stock',
    });
    setIsAddModalOpen(false);
  };

  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingItem) return;
    const qty = Number(formQuantity);
    const minT = Number(formThreshold);

    updateInventoryItem(editingItem.id, {
      itemCode: formCode,
      name: formName,
      category: formCategory,
      quantity: qty,
      unit: formUnit,
      minThreshold: minT,
      unitPrice: Number(formPrice),
      location: formLocation,
      supplier: formSupplier,
      status: qty <= minT ? 'Low_Stock' : 'In_Stock',
    });

    setEditingItem(null);
    if (viewingItem?.id === editingItem.id) {
      setViewingItem({
        ...viewingItem,
        itemCode: formCode,
        name: formName,
        category: formCategory,
        quantity: qty,
        unit: formUnit,
        minThreshold: minT,
        unitPrice: Number(formPrice),
        location: formLocation,
        supplier: formSupplier,
        status: qty <= minT ? 'Low_Stock' : 'In_Stock',
      });
    }
  };

  const handleQuickRestock = (item: InventoryItem) => {
    const newQty = item.quantity + 25;
    updateInventoryItem(item.id, {
      quantity: newQty,
      status: newQty > item.minThreshold ? 'In_Stock' : 'Low_Stock',
      lastRestockedDate: new Date().toISOString().slice(0, 10),
    });
  };

  const handleDelete = (id: string, name: string) => {
    if (window.confirm(`Delete inventory item ${name}?`)) {
      deleteInventoryItem(id);
      if (viewingItem?.id === id) setViewingItem(null);
      if (editingItem?.id === id) setEditingItem(null);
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
              <Package className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white tracking-tight">
                {t.modules.inventory}
              </h1>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Feed bags, silage bunkers, vaccines, and automated reorder alerts
              </p>
            </div>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex flex-wrap items-center gap-2">
          <ViewToggle mode={viewMode} onChange={setViewMode} />
          <DateRangePicker value={dateFilter} onChange={setDateFilter} />
          <ExportButtons
            title="Saeed Dairies - Warehouse Inventory & Stock Audit"
            subtitle="Cataloged stock levels, reorder thresholds and total asset values"
            filename="saeed_dairies_inventory_audit"
            columns={exportColumns}
            data={filteredInventory}
          />
          <button
            onClick={handleOpenAdd}
            className="flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold text-white shadow-md transition hover:opacity-95"
            style={{ backgroundColor: activeColor.primary }}
          >
            <Plus className="h-4 w-4" />
            <span>{t.inventory.addItem}</span>
          </button>
        </div>
      </div>

      {/* Minimal Stat Bar */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        <div className="rounded-2xl border border-border bg-white p-3.5 shadow-sm dark:bg-slate-900">
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Total Stock Value</span>
          <h3 className="mt-0.5 text-xl font-black text-slate-900 dark:text-white">PKR {totalStockValue.toLocaleString()}</h3>
        </div>
        <div className="rounded-2xl border border-border bg-white p-3.5 shadow-sm dark:bg-slate-900">
          <span className="text-[10px] font-bold uppercase tracking-wider text-amber-500">Low Stock Alerts</span>
          <h3 className="mt-0.5 text-xl font-black text-amber-600">{lowStockCount} SKUs Low</h3>
        </div>
        <div className="rounded-2xl border border-border bg-white p-3.5 shadow-sm dark:bg-slate-900">
          <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-600">Active SKUs</span>
          <h3 className="mt-0.5 text-xl font-black text-emerald-600">{inventory.length} Items</h3>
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
            placeholder="Search SKU code, name, storage location, or supplier..."
            className="w-full rounded-xl border border-border bg-slate-50 py-2 pl-9 pr-3 text-xs text-slate-800 dark:bg-slate-800 dark:text-slate-200"
          />
        </div>

        <div>
          <select
            value={categoryFilter}
            onChange={e => {
              setCategoryFilter(e.target.value);
              setCurrentPage(1);
            }}
            className="w-full rounded-xl border border-border bg-slate-50 px-3 py-2 text-xs font-medium text-slate-800 dark:bg-slate-800 dark:text-slate-200"
          >
            <option value="all">All Categories</option>
            <option value="Feed_Fodder">Feed & Silage</option>
            <option value="Veterinary_Drugs">Veterinary & Meds</option>
            <option value="Semen_Straws">Semen Straws (LN2)</option>
            <option value="Milking_Supplies">Milking Equipment</option>
            <option value="General_Supplies">General Supplies</option>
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
                  <th className="px-4 py-3">SKU Code</th>
                  <th className="px-4 py-3">Item Name</th>
                  <th className="px-4 py-3">Category</th>
                  <th className="px-4 py-3">In Stock</th>
                  <th className="px-4 py-3">Threshold</th>
                  <th className="px-4 py-3">Unit Price</th>
                  <th className="px-4 py-3">Location</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {paginatedInventory.map(item => (
                  <tr
                    key={item.id}
                    onClick={() => setViewingItem(item)}
                    className="cursor-pointer hover:bg-slate-50/80 dark:hover:bg-slate-800/50 transition"
                  >
                    <td className="px-4 py-3 font-mono font-bold text-slate-900 dark:text-white">
                      {item.itemCode}
                    </td>
                    <td className="px-4 py-3 font-semibold text-slate-800 dark:text-slate-200">
                      {item.name}
                    </td>
                    <td className="px-4 py-3">{item.category.replace(/_/g, ' ')}</td>
                    <td className="px-4 py-3 font-bold text-slate-900 dark:text-white">
                      {item.quantity} {item.unit}
                    </td>
                    <td className="px-4 py-3 text-slate-400">{item.minThreshold} {item.unit}</td>
                    <td className="px-4 py-3">PKR {item.unitPrice.toLocaleString()}</td>
                    <td className="px-4 py-3 text-slate-500">{item.location}</td>
                    <td className="px-4 py-3">
                      <span
                        className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                          item.status === 'Low_Stock'
                            ? 'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300'
                            : 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300'
                        }`}
                      >
                        {item.status.replace(/_/g, ' ')}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right" onClick={e => e.stopPropagation()}>
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          onClick={() => handleQuickRestock(item)}
                          className="rounded-lg bg-emerald-50 px-2 py-1 text-[11px] font-bold text-emerald-700 hover:bg-emerald-100 dark:bg-emerald-950/60 dark:text-emerald-300"
                        >
                          +Restock
                        </button>
                        <button
                          onClick={() => setViewingItem(item)}
                          title="View Details"
                          className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800"
                        >
                          <Eye className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => handleOpenEdit(item)}
                          title="Edit Stock Item"
                          className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-emerald-600 dark:hover:bg-slate-800"
                        >
                          <Edit2 className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(item.id, item.name)}
                          title="Delete Item"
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
            <div>Showing {paginatedInventory.length} of {filteredInventory.length} items</div>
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
          {paginatedInventory.map(item => (
            <div
              key={item.id}
              onClick={() => setViewingItem(item)}
              className="cursor-pointer rounded-2xl border border-border bg-white p-5 shadow-sm transition hover:shadow-md dark:bg-slate-900 card-hover-glow flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs font-bold text-slate-400">
                    {item.itemCode}
                  </span>
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                      item.status === 'Low_Stock'
                        ? 'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300'
                        : 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300'
                    }`}
                  >
                    {item.status.replace(/_/g, ' ')}
                  </span>
                </div>
                <h3 className="mt-2 text-base font-bold text-slate-900 dark:text-white">
                  {item.name}
                </h3>
                <p className="text-xs text-slate-400">{item.category.replace(/_/g, ' ')}</p>

                <div className="mt-3 rounded-xl bg-slate-50 p-2.5 text-xs dark:bg-slate-800/60 flex justify-between items-center">
                  <span className="text-slate-400">Available:</span>
                  <span className="font-bold text-base text-slate-900 dark:text-white">
                    {item.quantity} <span className="text-xs font-normal text-slate-400">{item.unit}</span>
                  </span>
                </div>
              </div>

              <div className="mt-4 flex items-center justify-between border-t border-border pt-3 text-[11px]" onClick={e => e.stopPropagation()}>
                <button onClick={() => handleQuickRestock(item)} className="font-bold text-emerald-600 hover:underline">
                  +Restock 25
                </button>
                <div className="flex items-center gap-2">
                  <button onClick={() => handleOpenEdit(item)} className="text-emerald-600 hover:underline font-semibold">
                    Edit
                  </button>
                  <button onClick={() => handleDelete(item.id, item.name)} className="text-rose-500 hover:text-rose-700">
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* FULL DETAILS VIEW MODAL */}
      {viewingItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm animate-in fade-in">
          <div className="w-full max-w-xl rounded-3xl border border-border bg-white p-6 shadow-2xl dark:bg-slate-900 animate-in zoom-in-95 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-border pb-4">
              <div>
                <h3 className="font-black text-lg text-slate-900 dark:text-white">
                  {viewingItem.name}
                </h3>
                <p className="text-xs text-slate-500 font-mono">SKU: {viewingItem.itemCode} • {viewingItem.category.replace(/_/g, ' ')}</p>
              </div>
              <button
                onClick={() => setViewingItem(null)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-5 grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs">
              <div className="rounded-xl bg-slate-50 p-3 dark:bg-slate-800">
                <span className="text-slate-400 text-[10px] uppercase font-bold">In Stock</span>
                <p className="font-bold text-lg text-slate-900 dark:text-white mt-0.5">{viewingItem.quantity} {viewingItem.unit}</p>
              </div>
              <div className="rounded-xl bg-slate-50 p-3 dark:bg-slate-800">
                <span className="text-slate-400 text-[10px] uppercase font-bold">Min Threshold</span>
                <p className="font-bold text-sm text-amber-600 mt-0.5">{viewingItem.minThreshold} {viewingItem.unit}</p>
              </div>
              <div className="rounded-xl bg-slate-50 p-3 dark:bg-slate-800">
                <span className="text-slate-400 text-[10px] uppercase font-bold">Unit Price</span>
                <p className="font-bold text-sm text-slate-900 dark:text-white mt-0.5">PKR {viewingItem.unitPrice.toLocaleString()}</p>
              </div>
              <div className="rounded-xl bg-slate-50 p-3 dark:bg-slate-800">
                <span className="text-slate-400 text-[10px] uppercase font-bold">Storage Location</span>
                <p className="font-semibold text-slate-900 dark:text-white mt-0.5">{viewingItem.location}</p>
              </div>
              <div className="rounded-xl bg-slate-50 p-3 dark:bg-slate-800">
                <span className="text-slate-400 text-[10px] uppercase font-bold">Vendor / Supplier</span>
                <p className="font-semibold text-slate-900 dark:text-white mt-0.5">{viewingItem.supplier || 'Standard'}</p>
              </div>
              <div className="rounded-xl bg-slate-50 p-3 dark:bg-slate-800">
                <span className="text-slate-400 text-[10px] uppercase font-bold">Total Stock Value</span>
                <p className="font-bold text-sm text-emerald-600 mt-0.5">PKR {(viewingItem.quantity * viewingItem.unitPrice).toLocaleString()}</p>
              </div>
            </div>

            <div className="mt-6 flex justify-end gap-2 border-t border-border pt-4">
              <button
                onClick={() => handleOpenEdit(viewingItem)}
                className="flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold text-white shadow-sm"
                style={{ backgroundColor: activeColor.primary }}
              >
                <Edit2 className="h-3.5 w-3.5" />
                <span>Edit Stock Item</span>
              </button>
              <button
                onClick={() => setViewingItem(null)}
                className="rounded-xl border border-border px-4 py-2 text-xs font-semibold text-slate-600 dark:text-slate-300"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* EDIT MODAL */}
      {editingItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm animate-in fade-in">
          <div className="w-full max-w-lg rounded-3xl border border-border bg-white p-6 shadow-2xl dark:bg-slate-900 animate-in zoom-in-95 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-border pb-4">
              <h3 className="font-bold text-base text-slate-900 dark:text-white">
                Edit Stock Item ({editingItem.itemCode})
              </h3>
              <button
                onClick={() => setEditingItem(null)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSaveEdit} className="mt-4 space-y-3.5 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Item Code *</label>
                  <input
                    type="text"
                    required
                    value={formCode}
                    onChange={e => setFormCode(e.target.value)}
                    className="w-full rounded-xl border border-border bg-slate-50 px-3 py-2 text-xs text-slate-800 dark:bg-slate-800 dark:text-slate-200"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Item Name *</label>
                  <input
                    type="text"
                    required
                    value={formName}
                    onChange={e => setFormName(e.target.value)}
                    className="w-full rounded-xl border border-border bg-slate-50 px-3 py-2 text-xs text-slate-800 dark:bg-slate-800 dark:text-slate-200"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Quantity</label>
                  <input
                    type="number"
                    value={formQuantity}
                    onChange={e => setFormQuantity(parseFloat(e.target.value))}
                    className="w-full rounded-xl border border-border bg-slate-50 px-3 py-2 text-xs text-slate-800 dark:bg-slate-800 dark:text-slate-200"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Unit</label>
                  <input
                    type="text"
                    value={formUnit}
                    onChange={e => setFormUnit(e.target.value)}
                    className="w-full rounded-xl border border-border bg-slate-50 px-3 py-2 text-xs text-slate-800 dark:bg-slate-800 dark:text-slate-200"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Threshold</label>
                  <input
                    type="number"
                    value={formThreshold}
                    onChange={e => setFormThreshold(parseFloat(e.target.value))}
                    className="w-full rounded-xl border border-border bg-slate-50 px-3 py-2 text-xs text-slate-800 dark:bg-slate-800 dark:text-slate-200"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Unit Price (PKR)</label>
                  <input
                    type="number"
                    value={formPrice}
                    onChange={e => setFormPrice(parseFloat(e.target.value))}
                    className="w-full rounded-xl border border-border bg-slate-50 px-3 py-2 text-xs text-slate-800 dark:bg-slate-800 dark:text-slate-200"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Location</label>
                  <input
                    type="text"
                    value={formLocation}
                    onChange={e => setFormLocation(e.target.value)}
                    className="w-full rounded-xl border border-border bg-slate-50 px-3 py-2 text-xs text-slate-800 dark:bg-slate-800 dark:text-slate-200"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Supplier</label>
                <input
                  type="text"
                  value={formSupplier}
                  onChange={e => setFormSupplier(e.target.value)}
                  className="w-full rounded-xl border border-border bg-slate-50 px-3 py-2 text-xs text-slate-800 dark:bg-slate-800 dark:text-slate-200"
                />
              </div>

              <div className="flex justify-end gap-2 border-t border-border pt-4">
                <button
                  type="button"
                  onClick={() => setEditingItem(null)}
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
                {t.inventory.addItem}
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
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Item Code</label>
                  <input
                    type="text"
                    value={formCode}
                    onChange={e => setFormCode(e.target.value)}
                    placeholder="FEED-01"
                    className="w-full rounded-xl border border-border bg-slate-50 px-3 py-2 text-xs text-slate-800 dark:bg-slate-800 dark:text-slate-200"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Category</label>
                  <select
                    value={formCategory}
                    onChange={e => setFormCategory(e.target.value)}
                    className="w-full rounded-xl border border-border bg-slate-50 px-3 py-2 text-xs text-slate-800 dark:bg-slate-800 dark:text-slate-200"
                  >
                    <option value="Feed_Fodder">Feed & Silage</option>
                    <option value="Veterinary_Drugs">Veterinary & Meds</option>
                    <option value="Semen_Straws">Semen Straws</option>
                    <option value="Milking_Supplies">Milking Equipment</option>
                    <option value="General_Supplies">General Supplies</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Item Name *</label>
                <input
                  type="text"
                  required
                  value={formName}
                  onChange={e => setFormName(e.target.value)}
                  placeholder="e.g. Cottonseed Cake 50kg"
                  className="w-full rounded-xl border border-border bg-slate-50 px-3 py-2 text-xs text-slate-800 dark:bg-slate-800 dark:text-slate-200"
                />
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Quantity</label>
                  <input
                    type="number"
                    value={formQuantity}
                    onChange={e => setFormQuantity(parseFloat(e.target.value))}
                    className="w-full rounded-xl border border-border bg-slate-50 px-3 py-2 text-xs text-slate-800 dark:bg-slate-800 dark:text-slate-200"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Unit</label>
                  <input
                    type="text"
                    value={formUnit}
                    onChange={e => setFormUnit(e.target.value)}
                    placeholder="bags / doses"
                    className="w-full rounded-xl border border-border bg-slate-50 px-3 py-2 text-xs text-slate-800 dark:bg-slate-800 dark:text-slate-200"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Min Threshold</label>
                  <input
                    type="number"
                    value={formThreshold}
                    onChange={e => setFormThreshold(parseFloat(e.target.value))}
                    className="w-full rounded-xl border border-border bg-slate-50 px-3 py-2 text-xs text-slate-800 dark:bg-slate-800 dark:text-slate-200"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Unit Price (PKR)</label>
                  <input
                    type="number"
                    value={formPrice}
                    onChange={e => setFormPrice(parseFloat(e.target.value))}
                    className="w-full rounded-xl border border-border bg-slate-50 px-3 py-2 text-xs text-slate-800 dark:bg-slate-800 dark:text-slate-200"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Location</label>
                  <input
                    type="text"
                    value={formLocation}
                    onChange={e => setFormLocation(e.target.value)}
                    placeholder="Warehouse A"
                    className="w-full rounded-xl border border-border bg-slate-50 px-3 py-2 text-xs text-slate-800 dark:bg-slate-800 dark:text-slate-200"
                  />
                </div>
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
                  Save Stock Item
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
