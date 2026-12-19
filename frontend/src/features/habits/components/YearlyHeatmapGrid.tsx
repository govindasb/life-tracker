import { useMemo, useState } from 'react';
import { Calendar, Lock } from 'lucide-react';
import { Card } from '../../../shared/components/Card';
import {
  buildYearlyGrid,
  formatCellTooltip,
  getCellColorClass,
  type HeatmapCell,
} from '../shared/habitGridUtils';
import type { HabitHeatmapModel } from '../types/habit.types';

interface YearlyHeatmapGridProps {
  heatmap: HabitHeatmapModel;
  selectedYear: number;
  availableYears: number[];
  onSelectYear: (year: number) => void;
}

const WEEKDAY_LABELS = ['', 'Mon', '', 'Wed', '', 'Fri', ''];

export function YearlyHeatmapGrid({
  heatmap,
  selectedYear,
  availableYears,
  onSelectYear,
}: YearlyHeatmapGridProps) {
  const [hoveredCell, setHoveredCell] = useState<HeatmapCell | null>(null);

  const matrix = useMemo(
    () => buildYearlyGrid(heatmap.year, heatmap.today, heatmap.logsByDate),
    [heatmap.year, heatmap.today, heatmap.logsByDate],
  );

  const { habit } = heatmap;
  const winLabel = habit.polarity === 'POSITIVE' ? 'Yes (On track)' : 'No (Avoided)';
  const missLabel = habit.polarity === 'POSITIVE' ? 'No (Missed)' : 'Yes (Slip)';

  return (
    <Card>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h3 className="text-base font-semibold text-white">
            {habit.displayName} — {heatmap.year} Heatmap (Jan 1 – Dec 31)
          </h3>
          <p className="mt-0.5 flex items-center gap-1.5 text-xs text-slate-400">
            <Lock className="h-3 w-3 text-slate-500" />
            <span>Read-only yearly history. Hover any day to inspect its recorded status.</span>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-4">
          <div className="flex flex-wrap items-center gap-3 text-xs text-slate-400">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-3 w-3 rounded-[3px] border border-emerald-400/50 bg-emerald-500" />
              {winLabel}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-3 w-3 rounded-[3px] border border-rose-400/50 bg-rose-500/85" />
              {missLabel}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-3 w-3 rounded-[3px] border border-slate-700/40 bg-slate-800/80" />
              Not logged
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-3 w-3 rounded-[3px] border border-slate-800/40 bg-slate-900/50" />
              Upcoming
            </span>
          </div>

          <div className="flex items-center gap-2">
            <label htmlFor="heatmap-year-selector" className="sr-only">
              Select Year
            </label>
            <Calendar className="h-3.5 w-3.5 text-slate-400" />
            <select
              id="heatmap-year-selector"
              value={selectedYear}
              onChange={(e) => onSelectYear(Number(e.target.value))}
              className="rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-xs font-medium text-white outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20"
            >
              {availableYears.map((year) => (
                <option key={year} value={year}>
                  {year}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      <div className="mt-5 overflow-x-auto pb-2">
        <div className="inline-block min-w-max">
          {/* Month headers */}
          <div className="mb-1.5 flex items-center pl-9">
            <div className="relative h-4" style={{ width: `${matrix.weeks.length * 16}px` }}>
              {matrix.monthMarkers.map((marker) => (
                <span
                  key={marker.label}
                  className="absolute text-[11px] font-medium text-slate-400"
                  style={{ left: `${marker.weekIndex * 16}px` }}
                >
                  {marker.label}
                </span>
              ))}
            </div>
          </div>

          {/* Weekday labels + Grid */}
          <div className="flex gap-2">
            <div className="flex flex-col justify-between py-[1px] text-[10px] font-medium text-slate-500">
              {WEEKDAY_LABELS.map((label, idx) => (
                <span key={idx} className="flex h-3 w-7 items-center">
                  {label}
                </span>
              ))}
            </div>

            <div className="flex gap-[4px]">
              {matrix.weeks.map((week, weekIdx) => (
                <div key={weekIdx} className="flex flex-col gap-[4px]">
                  {week.map((cell, dayIdx) => {
                    const tooltip = formatCellTooltip(cell, habit.displayName, habit.polarity);
                    return (
                      <div
                        key={cell.dateStr ?? `pad-${weekIdx}-${dayIdx}`}
                        title={tooltip}
                        onMouseEnter={() => cell.dateStr && setHoveredCell(cell)}
                        onMouseLeave={() => setHoveredCell(null)}
                        className={`h-3 w-3 rounded-[3px] transition-transform ${
                          cell.dateStr ? 'hover:scale-125' : ''
                        } ${getCellColorClass(cell, habit.polarity)} ${
                          cell.isToday ? 'ring-2 ring-sky-400 ring-offset-1 ring-offset-slate-950' : ''
                        }`}
                      />
                    );
                  })}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="mt-3 flex min-h-[20px] items-center justify-between border-t border-slate-800/80 pt-3 text-xs text-slate-400">
        <span>
          {hoveredCell
            ? formatCellTooltip(hoveredCell, habit.displayName, habit.polarity)
            : `Showing Jan 1, ${heatmap.year} – Dec 31, ${heatmap.year} (blue ring marks today)`}
        </span>
      </div>
    </Card>
  );
}
