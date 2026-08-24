'use client';

import React from 'react';
import { X, Check, Palette, Moon, Sun, Monitor, Sparkles } from 'lucide-react';
import { useI18n } from '@/lib/i18n/context';
import { useTheme, THEME_PALETTES, ThemeMode } from '@/lib/theme/context';

interface ThemeCustomizerModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function ThemeCustomizerModal({ isOpen, onClose }: ThemeCustomizerModalProps) {
  const { t } = useI18n();
  const { mode, setMode, activeColor, setColorPalette, customHex, setCustomHex } = useTheme();

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm animate-in fade-in">
      <div className="w-full max-w-md rounded-3xl border border-border bg-white p-6 shadow-2xl dark:bg-slate-900 animate-in zoom-in-95">
        {/* Modal Header */}
        <div className="flex items-center justify-between border-b border-border pb-4">
          <div className="flex items-center gap-2.5">
            <div
              className="flex h-9 w-9 items-center justify-center rounded-xl text-white shadow-sm"
              style={{ backgroundColor: activeColor.primary }}
            >
              <Palette className="h-5 w-5" />
            </div>
            <div>
              <h3 className="font-bold text-base text-slate-900 dark:text-white">
                {t.common.theme}
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Customize Saeed Dairies visual palette & contrast
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Theme Mode Selector */}
        <div className="mt-5 space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-2">
              Appearance Mode
            </label>
            <div className="grid grid-cols-3 gap-2">
              {[
                { id: 'light', label: 'Light', icon: Sun },
                { id: 'dark', label: 'Dark', icon: Moon },
                { id: 'system', label: 'System', icon: Monitor },
              ].map(m => {
                const Icon = m.icon;
                const isSelected = mode === m.id;
                return (
                  <button
                    key={m.id}
                    onClick={() => setMode(m.id as ThemeMode)}
                    className={`flex items-center justify-center gap-2 rounded-xl border p-2.5 text-xs font-semibold transition ${
                      isSelected
                        ? 'border-emerald-500 bg-emerald-50 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300 ring-2 ring-emerald-500/20'
                        : 'border-border bg-slate-50 text-slate-600 hover:bg-slate-100 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700'
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                    <span>{m.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Preset Palettes */}
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-2">
              Brand Color Palette
            </label>
            <div className="grid grid-cols-1 gap-2">
              {THEME_PALETTES.map(palette => {
                const isSelected = activeColor.id === palette.id;
                return (
                  <button
                    key={palette.id}
                    onClick={() => setColorPalette(palette.id)}
                    className={`flex items-center justify-between rounded-xl border p-2.5 text-xs font-semibold transition ${
                      isSelected
                        ? 'border-emerald-500 bg-emerald-50/70 text-slate-900 dark:bg-slate-800 dark:text-white ring-2 ring-emerald-500/20'
                        : 'border-border bg-slate-50/50 text-slate-700 hover:bg-slate-100 dark:bg-slate-800/50 dark:text-slate-300 dark:hover:bg-slate-800'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div
                        className="h-6 w-6 rounded-lg shadow-sm"
                        style={{ backgroundColor: palette.primary }}
                      />
                      <span className="font-medium">{palette.name}</span>
                    </div>
                    {isSelected && <Check className="h-4 w-4 text-emerald-600" />}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Custom Hex Picker */}
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-2">
              Custom Primary Color (Hex)
            </label>
            <div className="flex items-center gap-3">
              <input
                type="color"
                value={customHex}
                onChange={e => setCustomHex(e.target.value)}
                className="h-10 w-12 cursor-pointer rounded-lg border border-border p-1 bg-transparent"
              />
              <input
                type="text"
                value={customHex}
                onChange={e => setCustomHex(e.target.value)}
                placeholder="#0B8D74"
                className="flex-1 rounded-xl border border-border bg-slate-50 px-3 py-2 text-xs font-mono dark:bg-slate-800 text-slate-800 dark:text-slate-200"
              />
            </div>
          </div>
        </div>

        {/* Modal Footer */}
        <div className="mt-6 border-t border-border pt-4 flex justify-end">
          <button
            onClick={onClose}
            className="rounded-xl px-5 py-2 text-xs font-bold text-white shadow-md transition"
            style={{ backgroundColor: activeColor.primary }}
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
}
