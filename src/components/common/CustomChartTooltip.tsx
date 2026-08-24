'use client';

import React from 'react';

interface CustomTooltipProps {
  active?: boolean;
  payload?: Array<{
    name?: string;
    value?: any;
    unit?: string;
    color?: string;
    fill?: string;
    dataKey?: string;
    payload?: any;
  }>;
  label?: string;
  valuePrefix?: string;
  valueSuffix?: string;
  showColorDot?: boolean;
}

export function CustomChartTooltip({
  active,
  payload,
  label,
  valuePrefix = '',
  valueSuffix = '',
  showColorDot = true,
}: CustomTooltipProps) {
  if (!active || !payload || payload.length === 0) {
    return null;
  }

  return (
    <div className="z-50 min-w-[140px] rounded-xl border border-slate-700/80 bg-slate-900/95 p-3 shadow-2xl backdrop-blur-md transition-all animate-in fade-in zoom-in-95">
      {label && (
        <p className="mb-2 text-[11px] font-bold text-slate-300 uppercase tracking-wider border-b border-slate-800 pb-1">
          {label}
        </p>
      )}

      <div className="space-y-1.5">
        {payload.map((item, index) => {
          const itemColor = item.color || item.fill || '#38BDF8';
          const itemName = item.name || item.dataKey || 'Value';
          const itemVal = item.value !== undefined ? item.value : item.payload?.value;

          return (
            <div key={`tt-item-${index}`} className="flex items-center justify-between gap-4 text-xs">
              <div className="flex items-center gap-1.5">
                {showColorDot && (
                  <span
                    className="h-2.5 w-2.5 shrink-0 rounded-full ring-1 ring-white/20"
                    style={{ backgroundColor: itemColor }}
                  />
                )}
                <span className="font-medium text-slate-200">{itemName}</span>
              </div>
              <span className="font-mono font-bold text-white">
                {valuePrefix}
                {typeof itemVal === 'number' ? itemVal.toLocaleString() : itemVal}
                {item.unit || valueSuffix}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
