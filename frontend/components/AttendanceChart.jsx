"use client";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

export default function AttendanceChart({ data }) {
  if (!data || data.length === 0) {
    return <p className="text-gray-600">No attendance data yet</p>;
  }

  return (
    <div className="bg-white/80 backdrop-blur p-6 rounded-3xl shadow border">
      <h2 className="text-lg font-semibold text-gray-800 mb-4">
        📊 Attendance Overview
      </h2>

      <div className="h-64">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data}>
            <XAxis dataKey="subject" />
            <YAxis domain={[0, 100]} />
            <Tooltip />
            <Bar dataKey="percentage" fill="#000000" radius={[6, 6, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
