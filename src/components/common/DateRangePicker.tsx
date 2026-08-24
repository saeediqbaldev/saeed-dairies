'use client';

import React, { useState } from 'react';
import { Calendar, ChevronDown, Check } from 'lucide-react';
import { useI18n } from '@/lib/i18n/context';
import { DateRangeFilter } from '@/lib/types';

interface DateRangePickerProps {
  value: DateRangeFilter;
  onChange: (filter: DateRangeFilter) => void;
}

export function DateRangePicker({ value, onChange }: DateRangePickerProps) {
  const { t } = useI18n();
  const [isOpen, setIsOpen] = useState(false);
  const [customStart, setCustomStart] = useState(value.startDate || '');
  const [customEnd, setCustomEnd] = useState(value.endDate || '');

  const presets: { id: DateRangeFilter['preset']; label: string }[] = [
    { id: 'all', label: t.common.all },
    { id: 'today', label: t.common.today },
    { id: 'yesterday', label: t.common.yesterday },
    { id: 'week', label: t.common.thisWeek },
    { id: 'month', label: t.common.thisMonth },
    { id: 'year', label: t.common.thisYear },
    { id: 'custom', label: t.common.customRange },
  ];

  const handleSelectPreset = (preset: DateRangeFilter['preset']) => {
    if (preset !== 'custom') {
      onChange({ preset });
      setIsOpen(false);
    } else {
      onChange({ preset: 'custom', startDate: customStart, endDate: customEnd });
    }
  };

  const handleApplyCustom = () => {
    onChange({
      preset: 'custom',
      startDate: customStart,
      endDate: customEnd,
    });
    setIsOpen(false);
  };

  const currentLabel = presets.find(p => p.id === value.preset)?.label || t.common.all;

  return (
    <div className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2 rounded-xl border border-border bg-white px-3 py-2 text-xs font-semibold text-slate-700 shadow-sm hover:bg-slate-50 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700 transition"
      >
        <Calendar className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
        <span>{currentLabel}</span>
        {value.preset === 'custom' && value.startDate && (
          <span className="text-[11px] text-slate-400 font-normal">
            ({value.startDate} to {value.endDate || 'now'})
          </span>
        )}
        <ChevronDown className="h-3.5 w-3.5 text-slate-400" />
      </button>

      {isOpen && (
        <div className="absolute right-0 mt-2 w-72 rounded-2xl border border-border bg-white p-3 shadow-2xl dark:bg-slate-900 z-40 animate-in fade-in zoom-in-95">
          <div className="space-y-1 pb-2 border-b border-border">
            {presets.map(p => (
              <button
                key={p.id}
                onClick={() => handleSelectPreset(p.id)}
                className={`flex w-full items-center justify-between rounded-lg px-2.5 py-1.5 text-xs font-medium transition ${
                  value.preset === p.id
                    ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300 font-bold'
                    : 'text-slate-700 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800'
                }`}
              >
                <span>{p.label}</span>
                {value.preset === p.id && <Check className="h-3.5 w-3.5 text-emerald-600" />}
              </button>
            ))}
          </div>

          {/* Custom Date Range Picker */}
          {value.preset === 'custom' && (
            <div className="pt-3 space-y-2">
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 uppercase">
                    {t.common.startDate}
                  </label>
                  <input
                    type="date"
                    value={customStart}
                    onChange={e => setCustomStart(e.target.value)}
                    className="w-full rounded-lg border border-border bg-slate-50 px-2 py-1.5 text-xs dark:bg-slate-800 text-slate-800 dark:text-slate-200"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 uppercase">
                    {t.common.endDate}
                  </label>
                  <input
                    type="date"
                    value={customEnd}
                    onChange={e => setCustomEnd(e.target.value)}
                    className="w-full rounded-lg border border-border bg-slate-50 px-2 py-1.5 text-xs dark:bg-slate-800 text-slate-800 dark:text-slate-200"
                  />
                </div>
              </div>

              <button
                onClick={handleApplyCustom}
                className="w-full rounded-lg bg-emerald-600 py-1.5 text-xs font-bold text-white hover:bg-emerald-700 transition"
              >
                {t.common.apply}
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
