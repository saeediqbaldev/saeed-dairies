'use client';

import React, { useState } from 'react';
import {
  Package,
  Plus,
  Search,
  AlertTriangle,
  CheckCircle2,
  RefreshCw,
  Trash2,
  X,
  Boxes,
  Truck,
  Building,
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

  const [viewMode, setViewMode] = useState<ViewMode>('grid');
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [dateFilter, setDateFilter] = useState<DateRangeFilter>({ preset: 'all' });
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);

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

  const filteredInventory = inventory.filter(item => {
    const matchSearch =
      item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.itemCode.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.location.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.supplier?.toLowerCase().includes(searchQuery.toLowerCase());

    const matchCategory = categoryFilter === 'all' || item.category === categoryFilter;
    const matchStatus = statusFilter === 'all' || item.status === statusFilter;

    return matchSearch && matchCategory && matchStatus;
  });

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

  const handleSaveItem = (e: React.FormEvent) => {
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
    setFormName('');
    setFormCode('');
  };

  const handleQuickRestock = (item: InventoryItem) => {
    const newQty = item.quantity + 20;
    updateInventoryItem(item.id, {
      quantity: newQty,
      status: newQty > item.minThreshold ? 'In_Stock' : 'Low_Stock',
      lastRestockedDate: new Date().toISOString().slice(0, 10),
    });
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <div
              className="flex h-9 w-9 items-center justify-center rounded-xl text-white shadow-sm"
              style={{ backgroundColor: '#F59E0B' }}
            >
              <Package className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white">
                {t.modules.inventory}
              </h1>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {t.modules.inventoryDesc}
              </p>
            </div>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex flex-wrap items-center gap-2">
          <ViewToggle mode={viewMode} onChange={setViewMode} />
          <DateRangePicker value={dateFilter} onChange={setDateFilter} />
          <ExportButtons
            title="Saeed Dairies - Warehouse Inventory & Stock Levels"
            subtitle="Feed bags, silage bunkers, vaccines, LN2 semen straws, and parlour consumables"
            filename="saeed_dairies_inventory"
            columns={exportColumns}
            data={filteredInventory}
          />
          <button
            onClick={() => setIsAddModalOpen(true)}
            className="flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold text-white shadow-md transition hover:opacity-95"
            style={{ backgroundColor: activeColor.primary }}
          >
            <Plus className="h-4 w-4" />
            <span>{t.inventory.addItem}</span>
          </button>
        </div>
      </div>

      {/* 3 Metric Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-border bg-white p-4 shadow-sm dark:bg-slate-900">
          <span className="text-[11px] font-bold text-slate-400 uppercase">Total Inventory Value</span>
          <h3 className="mt-1 text-2xl font-black text-slate-900 dark:text-white">
            PKR {totalStockValue.toLocaleString()}
          </h3>
          <p className="mt-1 text-xs text-slate-500 font-medium">Across {inventory.length} cataloged SKUs</p>
        </div>

        <div className="rounded-2xl border border-border bg-white p-4 shadow-sm dark:bg-slate-900">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-slate-400 uppercase">Low Stock Alerts</span>
            <AlertTriangle className="h-4 w-4 text-amber-500" />
          </div>
          <h3 className="mt-1 text-2xl font-black text-amber-600 dark:text-amber-400">
            {lowStockCount} <span className="text-sm font-semibold text-slate-400">Items Under Threshold</span>
          </h3>
          <p className="mt-1 text-xs text-amber-500 font-medium">Reorder recommended to avoid farm shortages</p>
        </div>

        <div className="rounded-2xl border border-border bg-white p-4 shadow-sm dark:bg-slate-900">
          <span className="text-[11px] font-bold text-slate-400 uppercase">Storage Locations</span>
          <h3 className="mt-1 text-2xl font-black text-emerald-600 dark:text-emerald-400">
            4 <span className="text-sm font-semibold text-slate-400">Hubs Active</span>
          </h3>
          <p className="mt-1 text-xs text-slate-500 font-medium">Warehouse A, Cold LN2, Bunker 1 & Meds</p>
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
            placeholder="Search item code, name, storage location, or supplier..."
            className="w-full rounded-xl border border-border bg-slate-50 py-2 pl-9 pr-3 text-xs dark:bg-slate-800 text-slate-800 dark:text-slate-200"
          />
        </div>

        <div>
          <select
            value={categoryFilter}
            onChange={e => setCategoryFilter(e.target.value)}
            className="w-full rounded-xl border border-border bg-slate-50 px-3 py-2 text-xs font-medium dark:bg-slate-800 text-slate-800 dark:text-slate-200"
          >
            <option value="all">All Categories</option>
            <option value="Feed_Fodder">Feed & Silage</option>
            <option value="Veterinary_Drugs">Veterinary & Meds</option>
            <option value="Semen_Straws">Semen Straws (LN2)</option>
            <option value="Milking_Supplies">Milking Equipment</option>
            <option value="General_Supplies">General Farm Supplies</option>
          </select>
        </div>

        <div>
          <select
            value={statusFilter}
            onChange={e => setStatusFilter(e.target.value)}
            className="w-full rounded-xl border border-border bg-slate-50 px-3 py-2 text-xs font-medium dark:bg-slate-800 text-slate-800 dark:text-slate-200"
          >
            <option value="all">All Stock Statuses</option>
            <option value="In_Stock">In Stock (Safe)</option>
            <option value="Low_Stock">Low Stock (Alert)</option>
          </select>
        </div>
      </div>

      {/* Main View: Grid vs List */}
      {viewMode === 'grid' ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3">
          {filteredInventory.map(item => (
            <div
              key={item.id}
              className="rounded-3xl border border-border bg-white p-5 shadow-sm transition hover:shadow-md dark:bg-slate-900 card-hover-glow flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs font-bold text-slate-400">
                    {item.itemCode}
                  </span>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                      item.status === 'Low_Stock'
                        ? 'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300'
                        : 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300'
                    }`}
                  >
                    {item.status.replace('_', ' ')}
                  </span>
                </div>

                <h3 className="mt-2.5 text-base font-bold text-slate-900 dark:text-white leading-snug">
                  {item.name}
                </h3>
                <p className="text-xs text-emerald-700 dark:text-emerald-400 font-semibold">
                  {item.category.replace('_', ' ')}
                </p>

                <div className="mt-3.5 space-y-1.5 rounded-2xl bg-slate-50 p-3 text-xs dark:bg-slate-800/60">
                  <div className="flex items-center justify-between">
                    <span className="text-slate-400">Available:</span>
                    <span className="font-bold text-base text-slate-900 dark:text-white">
                      {item.quantity} <span className="text-xs font-normal">{item.unit}</span>
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="text-slate-400">Min Threshold:</span>
                    <span className="font-semibold text-slate-600 dark:text-slate-300">
                      {item.minThreshold} {item.unit}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="text-slate-400">Unit Cost:</span>
                    <span className="font-semibold text-slate-600 dark:text-slate-300">
                      PKR {item.unitPrice.toLocaleString()}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="text-slate-400">Location:</span>
                    <span className="font-semibold text-slate-600 dark:text-slate-300 truncate max-w-[150px]">
                      {item.location}
                    </span>
                  </div>
                </div>
              </div>

              {/* Card Actions */}
              <div className="mt-4 flex items-center justify-between border-t border-border pt-3">
                <button
                  onClick={() => handleQuickRestock(item)}
                  className="flex items-center gap-1 text-xs font-bold text-emerald-600 hover:underline dark:text-emerald-400"
                >
                  <RefreshCw className="h-3 w-3" />
                  <span>+20 Restock</span>
                </button>

                <button
                  onClick={() => deleteInventoryItem(item.id)}
                  className="text-rose-500 hover:text-rose-700 p-1"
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
                  <th className="px-4 py-3.5">SKU / Item Code</th>
                  <th className="px-4 py-3.5">Item Name</th>
                  <th className="px-4 py-3.5">Category</th>
                  <th className="px-4 py-3.5">Stock Level</th>
                  <th className="px-4 py-3.5">Threshold</th>
                  <th className="px-4 py-3.5">Unit Price</th>
                  <th className="px-4 py-3.5">Storage Hub</th>
                  <th className="px-4 py-3.5">Status</th>
                  <th className="px-4 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {filteredInventory.map(item => (
                  <tr key={item.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/50 transition">
                    <td className="px-4 py-3 font-mono font-bold text-slate-900 dark:text-white">
                      {item.itemCode}
                    </td>
                    <td className="px-4 py-3 font-semibold text-slate-800 dark:text-slate-200">
                      {item.name}
                    </td>
                    <td className="px-4 py-3">{item.category.replace('_', ' ')}</td>
                    <td className="px-4 py-3 font-bold text-slate-900 dark:text-white">
                      {item.quantity} {item.unit}
                    </td>
                    <td className="px-4 py-3 text-slate-400">
                      {item.minThreshold} {item.unit}
                    </td>
                    <td className="px-4 py-3">PKR {item.unitPrice.toLocaleString()}</td>
                    <td className="px-4 py-3">{item.location}</td>
                    <td className="px-4 py-3">
                      <span
                        className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                          item.status === 'Low_Stock'
                            ? 'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300'
                            : 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300'
                        }`}
                      >
                        {item.status.replace('_', ' ')}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => handleQuickRestock(item)}
                          className="rounded bg-emerald-50 px-2 py-1 text-[11px] font-bold text-emerald-700 hover:bg-emerald-100 dark:bg-emerald-950/60 dark:text-emerald-300"
                        >
                          +Restock
                        </button>
                        <button
                          onClick={() => deleteInventoryItem(item.id)}
                          className="text-rose-500 hover:text-rose-700"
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

      {/* Add Item Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm animate-in fade-in">
          <div className="w-full max-w-lg rounded-3xl border border-border bg-white p-6 shadow-2xl dark:bg-slate-900 animate-in zoom-in-95 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-border pb-4">
              <h3 className="font-bold text-lg text-slate-900 dark:text-white">
                {t.inventory.addItem}
              </h3>
              <button
                onClick={() => setIsAddModalOpen(false)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSaveItem} className="mt-5 space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    {t.inventory.itemCode}
                  </label>
                  <input
                    type="text"
                    value={formCode}
                    onChange={e => setFormCode(e.target.value)}
                    placeholder="e.g. FEED-CSC-50KG"
                    className="w-full rounded-xl border border-border bg-slate-50 px-3 py-2 text-xs dark:bg-slate-800 text-slate-800 dark:text-slate-200"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    {t.inventory.category}
                  </label>
                  <select
                    value={formCategory}
                    onChange={e => setFormCategory(e.target.value)}
                    className="w-full rounded-xl border border-border bg-slate-50 px-3 py-2 text-xs dark:bg-slate-800 text-slate-800 dark:text-slate-200"
                  >
                    <option value="Feed_Fodder">Feed & Silage</option>
                    <option value="Veterinary_Drugs">Veterinary & Meds</option>
                    <option value="Semen_Straws">Semen Straws (LN2)</option>
                    <option value="Milking_Supplies">Milking Equipment</option>
                    <option value="General_Supplies">General Supplies</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  {t.inventory.itemName} *
                </label>
                <input
                  type="text"
                  required
                  value={formName}
                  onChange={e => setFormName(e.target.value)}
                  placeholder="e.g. Pure Cottonseed Cake 50kg"
                  className="w-full rounded-xl border border-border bg-slate-50 px-3 py-2 text-xs dark:bg-slate-800 text-slate-800 dark:text-slate-200"
                />
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Quantity *
                  </label>
                  <input
                    type="number"
                    required
                    value={formQuantity}
                    onChange={e => setFormQuantity(parseFloat(e.target.value))}
                    className="w-full rounded-xl border border-border bg-slate-50 px-3 py-2 text-xs dark:bg-slate-800 text-slate-800 dark:text-slate-200"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    {t.inventory.unit}
                  </label>
                  <input
                    type="text"
                    value={formUnit}
                    onChange={e => setFormUnit(e.target.value)}
                    placeholder="bags / tons / doses"
                    className="w-full rounded-xl border border-border bg-slate-50 px-3 py-2 text-xs dark:bg-slate-800 text-slate-800 dark:text-slate-200"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Min Threshold
                  </label>
                  <input
                    type="number"
                    value={formThreshold}
                    onChange={e => setFormThreshold(parseFloat(e.target.value))}
                    className="w-full rounded-xl border border-border bg-slate-50 px-3 py-2 text-xs dark:bg-slate-800 text-slate-800 dark:text-slate-200"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Unit Price (PKR)
                  </label>
                  <input
                    type="number"
                    value={formPrice}
                    onChange={e => setFormPrice(parseFloat(e.target.value))}
                    className="w-full rounded-xl border border-border bg-slate-50 px-3 py-2 text-xs dark:bg-slate-800 text-slate-800 dark:text-slate-200"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Storage Location
                  </label>
                  <input
                    type="text"
                    value={formLocation}
                    onChange={e => setFormLocation(e.target.value)}
                    placeholder="e.g. Warehouse A / Cold Tank"
                    className="w-full rounded-xl border border-border bg-slate-50 px-3 py-2 text-xs dark:bg-slate-800 text-slate-800 dark:text-slate-200"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  {t.inventory.supplier}
                </label>
                <input
                  type="text"
                  value={formSupplier}
                  onChange={e => setFormSupplier(e.target.value)}
                  placeholder="e.g. Punjab Feeds / DeLaval Pakistan"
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
