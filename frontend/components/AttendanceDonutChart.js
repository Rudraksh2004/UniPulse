"use client";

import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

const COLORS = ["#6366F1", "#22C55E", "#F97316", "#EF4444", "#14B8A6"];

export default function AttendanceDonutChart({ data }) {
  if (!data || data.length === 0) {
    return <p className="text-gray-500">No attendance data yet</p>;
  }

  const formatted = data.map((item) => ({
    name: item.subject,
    value: Number(item.percentage),
  }));

  return (
    <div className="w-full h-72">
      <ResponsiveContainer>
        <PieChart>
          <Pie
            data={formatted}
            dataKey="value"
            nameKey="name"
            innerRadius={60}
            outerRadius={100}
            paddingAngle={4}
          >
            {formatted.map((_, i) => (
              <Cell key={i} fill={COLORS[i % COLORS.length]} />
            ))}
          </Pie>
          <Tooltip />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}
