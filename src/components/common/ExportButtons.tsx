'use client';

import React, { useState } from 'react';
import { Download, FileText, Table, FileSpreadsheet, ChevronDown } from 'lucide-react';
import { useI18n } from '@/lib/i18n/context';
import { exportToPDF, exportToExcel, exportToCSV, ExportColumn } from '@/lib/export';

interface ExportButtonsProps {
  title: string;
  subtitle: string;
  filename: string;
  columns: ExportColumn[];
  data: any[];
}

export function ExportButtons({
  title,
  subtitle,
  filename,
  columns,
  data,
}: ExportButtonsProps) {
  const { t } = useI18n();
  const [isOpen, setIsOpen] = useState(false);

  const handleExportPDF = () => {
    exportToPDF(title, subtitle, columns, data, filename);
    setIsOpen(false);
  };

  const handleExportExcel = () => {
    exportToExcel(filename, title, columns, data);
    setIsOpen(false);
  };

  const handleExportCSV = () => {
    exportToCSV(filename, columns, data);
    setIsOpen(false);
  };

  return (
    <div className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-1.5 rounded-xl border border-border bg-white px-3 py-2 text-xs font-semibold text-slate-700 shadow-sm hover:bg-slate-50 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700 transition"
      >
        <Download className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
        <span>{t.common.export}</span>
        <ChevronDown className="h-3.5 w-3.5 text-slate-400" />
      </button>

      {isOpen && (
        <div
          className="absolute right-0 mt-2 w-48 rounded-2xl border border-border bg-white p-1.5 shadow-2xl dark:bg-slate-900 z-40 animate-in fade-in zoom-in-95"
          onClick={() => setIsOpen(false)}
        >
          <button
            onClick={handleExportPDF}
            className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium text-slate-700 hover:bg-rose-50 hover:text-rose-700 dark:text-slate-200 dark:hover:bg-rose-950/40 dark:hover:text-rose-300 transition"
          >
            <FileText className="h-4 w-4 text-rose-500" />
            <span>{t.common.exportPdf}</span>
          </button>

          <button
            onClick={handleExportExcel}
            className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium text-slate-700 hover:bg-emerald-50 hover:text-emerald-700 dark:text-slate-200 dark:hover:bg-emerald-950/40 dark:hover:text-emerald-300 transition"
          >
            <FileSpreadsheet className="h-4 w-4 text-emerald-600" />
            <span>{t.common.exportExcel}</span>
          </button>

          <button
            onClick={handleExportCSV}
            className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium text-slate-700 hover:bg-sky-50 hover:text-sky-700 dark:text-slate-200 dark:hover:bg-sky-950/40 dark:hover:text-sky-300 transition"
          >
            <Table className="h-4 w-4 text-sky-500" />
            <span>{t.common.exportCsv}</span>
          </button>
        </div>
      )}
    </div>
  );
}
