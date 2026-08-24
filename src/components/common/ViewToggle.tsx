'use client';

import React from 'react';
import { LayoutGrid, List } from 'lucide-react';
import { useI18n } from '@/lib/i18n/context';

export type ViewMode = 'grid' | 'list';

interface ViewToggleProps {
  mode: ViewMode;
  onChange: (mode: ViewMode) => void;
}

export function ViewToggle({ mode, onChange }: ViewToggleProps) {
  const { t } = useI18n();

  return (
    <div className="flex items-center rounded-xl border border-border bg-slate-100/80 p-1 dark:bg-slate-800/80">
      <button
        onClick={() => onChange('grid')}
        className={`flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-semibold transition ${
          mode === 'grid'
            ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-700 dark:text-white'
            : 'text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
        }`}
        title={t.common.gridView}
      >
        <LayoutGrid className="h-3.5 w-3.5" />
        <span className="hidden sm:inline">{t.common.gridView}</span>
      </button>

      <button
        onClick={() => onChange('list')}
        className={`flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-semibold transition ${
          mode === 'list'
            ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-700 dark:text-white'
            : 'text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
        }`}
        title={t.common.listView}
      >
        <List className="h-3.5 w-3.5" />
        <span className="hidden sm:inline">{t.common.listView}</span>
      </button>
    </div>
  );
}
