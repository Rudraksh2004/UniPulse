"use client";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
  ReferenceLine,
  Cell,
} from "recharts";
import { BarChart3 } from "lucide-react";

function CustomTooltip({ active, payload, label }) {
  if (!active || !payload || !payload.length) return null;
  const val = Number(payload[0].value ?? 0);
  const healthy = val >= 75;

  return (
    <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)]/95 backdrop-blur-xl px-4 py-3 shadow-xl">
      <p className="text-xs font-medium text-[var(--muted)] mb-1">{label}</p>
      <div className="flex items-center gap-2">
        <span
          className={`inline-block h-2.5 w-2.5 rounded-full ${
            healthy ? "bg-emerald-500" : "bg-amber-500"
          }`}
        />
        <span className="text-base font-bold text-[var(--text)]">{val}%</span>
        <span className="text-xs text-[var(--muted)]">
          {healthy ? "On track" : "Below 75%"}
        </span>
      </div>
    </div>
  );
}

export default function AttendanceChart({ data }) {
  if (!data || data.length === 0) {
    return (
      <div className="h-64 flex flex-col items-center justify-center text-center rounded-2xl border border-dashed border-[var(--border)] bg-[var(--surface-muted)]/50 p-6">
        <div className="w-11 h-11 rounded-2xl bg-[var(--primary)]/10 text-[var(--primary)] flex items-center justify-center mb-3">
          <BarChart3 size={20} />
        </div>
        <p className="text-sm font-medium text-[var(--text)]">
          No attendance data yet
        </p>
        <p className="text-xs text-[var(--muted)] mt-1">
          Mark your classes in Attendance to see subject-wise trends.
        </p>
      </div>
    );
  }

  const formatted = data.map((item) => ({
    subject: item.subject,
    percentage: Math.round(Number(item.percentage || 0)),
  }));

  return (
    <div className="h-52 sm:h-72 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          data={formatted}
          margin={{ top: 12, right: 12, left: -18, bottom: 4 }}
        >
          <defs>
            <linearGradient id="attendanceBarHealthy" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="var(--primary)" stopOpacity={0.95} />
              <stop offset="100%" stopColor="var(--accent)" stopOpacity={0.75} />
            </linearGradient>
            <linearGradient id="attendanceBarWarn" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#f59e0b" stopOpacity={0.95} />
              <stop offset="100%" stopColor="#ef4444" stopOpacity={0.75} />
            </linearGradient>
          </defs>

          <CartesianGrid
            strokeDasharray="4 4"
            vertical={false}
            stroke="var(--border)"
          />
          <XAxis
            dataKey="subject"
            axisLine={false}
            tickLine={false}
            tick={{ fill: "var(--muted)", fontSize: 12 }}
            dy={6}
          />
          <YAxis
            domain={[0, 100]}
            axisLine={false}
            tickLine={false}
            tick={{ fill: "var(--muted)", fontSize: 12 }}
            tickFormatter={(v) => `${v}%`}
          />
          <Tooltip
            content={<CustomTooltip />}
            cursor={{ fill: "var(--primary)", opacity: 0.06, radius: 10 }}
          />
          <ReferenceLine
            y={75}
            stroke="var(--muted)"
            strokeDasharray="4 4"
            strokeOpacity={0.6}
          />
          <Bar dataKey="percentage" radius={[10, 10, 4, 4]} maxBarSize={44}>
            {formatted.map((entry, idx) => (
              <Cell
                key={idx}
                fill={
                  entry.percentage >= 75
                    ? "url(#attendanceBarHealthy)"
                    : "url(#attendanceBarWarn)"
                }
              />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
