"use client";

import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { PieChart as PieIcon } from "lucide-react";

const COLORS = [
  "#6366f1", // Indigo
  "#06b6d4", // Cyan
  "#8b5cf6", // Violet
  "#10b981", // Emerald
  "#f59e0b", // Amber
  "#ec4899", // Pink
];

function CustomTooltip({ active, payload }) {
  if (!active || !payload || !payload.length) return null;
  const item = payload[0];
  return (
    <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)]/95 backdrop-blur-xl px-4 py-2.5 shadow-xl">
      <p className="text-xs font-medium text-[var(--muted)]">{item.name}</p>
      <p className="text-base font-bold text-[var(--text)] mt-0.5">
        {Math.round(Number(item.value || 0))}%
      </p>
    </div>
  );
}

export default function AttendanceDonutChart({ data }) {
  if (!data || data.length === 0) {
    return (
      <div className="h-64 flex flex-col items-center justify-center text-center rounded-2xl border border-dashed border-[var(--border)] bg-[var(--surface-muted)]/50 p-6">
        <div className="w-11 h-11 rounded-2xl bg-[var(--secondary)]/10 text-[var(--secondary)] flex items-center justify-center mb-3">
          <PieIcon size={20} />
        </div>
        <p className="text-sm font-medium text-[var(--text)]">
          No subject breakdown yet
        </p>
        <p className="text-xs text-[var(--muted)] mt-1">
          Subject distribution appears once attendance is recorded.
        </p>
      </div>
    );
  }

  const formatted = data.map((item) => ({
    name: item.subject,
    value: Math.round(Number(item.percentage || 0)),
  }));

  const avg = Math.round(
    formatted.reduce((acc, item) => acc + item.value, 0) / formatted.length
  );

  return (
    <div className="flex flex-col sm:flex-row items-center gap-4 sm:gap-6">
      <div className="relative w-full sm:w-1/2 h-52 sm:h-64">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={formatted}
              dataKey="value"
              nameKey="name"
              innerRadius={62}
              outerRadius={94}
              paddingAngle={4}
              stroke="none"
            >
              {formatted.map((_, i) => (
                <Cell key={i} fill={COLORS[i % COLORS.length]} />
              ))}
            </Pie>
            <Tooltip content={<CustomTooltip />} />
          </PieChart>
        </ResponsiveContainer>

        {/* Center Metric */}
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-xs font-medium uppercase tracking-wider text-[var(--muted)]">
            Average
          </span>
          <span className="text-2xl font-bold text-[var(--text)]">{avg}%</span>
        </div>
      </div>

      {/* Legend */}
      <div className="w-full sm:w-1/2 space-y-2 sm:space-y-2.5 max-h-48 sm:max-h-60 overflow-y-auto pr-1">
        {formatted.map((item, i) => (
          <div
            key={`${item.name}-${i}`}
            className="flex items-center justify-between gap-3 rounded-xl border border-[var(--border)] bg-[var(--surface-muted)]/60 px-3 py-1.5 sm:px-3.5 sm:py-2"
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <span
                className="h-2.5 w-2.5 shrink-0 rounded-full"
                style={{ backgroundColor: COLORS[i % COLORS.length] }}
              />
              <span className="text-sm font-medium text-[var(--text)] truncate">
                {item.name}
              </span>
            </div>
            <span className="text-xs font-semibold text-[var(--muted)] tabular-nums">
              {item.value}%
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
