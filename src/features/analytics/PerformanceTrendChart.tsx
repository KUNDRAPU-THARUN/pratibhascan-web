import React from 'react';
import type { TimedMetricPoint } from './analyticsCalculations';

interface PerformanceTrendChartProps {
  title: string;
  unit: string;
  points: TimedMetricPoint[];
  lowerIsBetter?: boolean;
  emptyMessage?: string;
}

/**
 * Accessible, dependency-free SVG/CSS chart for longitudinal assessment points.
 * Uses honest non-truncated bar heights relative to series max and displays exact dates & units.
 */
export const PerformanceTrendChart: React.FC<PerformanceTrendChartProps> = ({
  title,
  unit,
  points,
  lowerIsBetter = false,
  emptyMessage = 'Record at least one assessment session to view longitudinal bars.',
}) => {
  if (points.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-navy-200 bg-navy-50/40 p-5 text-center text-xs text-navy-500">
        {emptyMessage}
      </div>
    );
  }

  const maxVal = Math.max(...points.map((p) => p.value), 1);

  return (
    <div
      className="rounded-xl border border-navy-200 bg-white p-4 space-y-3"
      role="region"
      aria-label={`${title} (${unit}) chart`}
    >
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <p className="text-xs font-bold text-navy-900">{title}</p>
        <span className="text-[11px] text-navy-500">
          Unit: {unit} • {lowerIsBetter ? 'Lower is faster/better' : 'Higher is better'}
        </span>
      </div>

      <div className="flex items-end gap-3 h-36 pt-4 border-b border-navy-200 px-2 overflow-x-auto">
        {points.map((pt, idx) => {
          const heightPercent = Math.max(12, Math.round((pt.value / maxVal) * 100));
          return (
            <div
              key={`${pt.date}-${idx}`}
              className="flex flex-col items-center justify-end h-full min-w-[56px] flex-1 gap-1"
            >
              <span className="text-[10px] font-mono font-bold text-navy-800">
                {pt.value}
              </span>
              <div
                className="w-8 rounded-t-md bg-primary-600 transition-all"
                style={{ height: `${heightPercent}%` }}
                title={`${pt.date}: ${pt.value} ${unit}`}
                aria-label={`${pt.date}: ${pt.value} ${unit}`}
              />
            </div>
          );
        })}
      </div>

      <div className="flex items-center gap-3 px-2 overflow-x-auto">
        {points.map((pt, idx) => (
          <div key={`${pt.date}-lbl-${idx}`} className="min-w-[56px] flex-1 text-center">
            <span className="text-[10px] text-navy-500">{pt.date}</span>
          </div>
        ))}
      </div>
    </div>
  );
};
