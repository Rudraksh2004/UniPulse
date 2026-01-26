"use client";

import { useEffect, useState } from "react";
import { useAuth } from "../../context/AuthContext";

export default function AttendancePage() {
  const { user } = useAuth();
  const [token, setToken] = useState(null);

  const [records, setRecords] = useState([]);
  const [summary, setSummary] = useState([]);

  const [subject, setSubject] = useState("");
  const [date, setDate] = useState("");
  const [status, setStatus] = useState("present");

  useEffect(() => {
    const t = localStorage.getItem("token");
    setToken(t);
  }, []);

  const fetchRecords = async () => {
    if (!token) return;

    const res = await fetch("http://localhost:5000/api/attendance", {
      headers: { Authorization: `Bearer ${token}` },
    });

    const data = await res.json();
    setRecords(data);
  };

  const fetchSummary = async () => {
    if (!token) return;

    const res = await fetch("http://localhost:5000/api/attendance/summary", {
      headers: { Authorization: `Bearer ${token}` },
    });

    const data = await res.json();
    setSummary(data);
  };

  useEffect(() => {
    fetchRecords();
    fetchSummary();
  }, [token]);

  const handleAdd = async (e) => {
    e.preventDefault();
    if (!subject || !date) {
      toast.error("All fields are required");
      return;
    }

    try {
      await fetch("http://localhost:5000/api/attendance", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ subject, date, status }),
      });

      setSubject("");
      setDate("");
      setStatus("present");

      toast.success("Attendance added");
      fetchRecords();
      fetchSummary();
    } catch {
      toast.error("Failed to add attendance");
    }
  };

  if (!user) return null;

  return (
    <div className="space-y-14">
      {/* Hero (same style as other pages) */}
      <div className="relative overflow-hidden bg-gradient-to-r from-[var(--primary)] via-[var(--secondary)] to-[var(--accent)] text-white p-10 rounded-[2.5rem] shadow-xl">
        <div className="absolute inset-0 bg-black/10" />
        <div className="relative">
          <h1 className="text-4xl font-bold tracking-tight">📊 Attendance</h1>
          <p className="text-white/90 mt-2 text-lg">
            Track and manage your attendance easily
          </p>
        </div>
      </div>

      {/* Add Attendance */}
      <form
        onSubmit={handleAdd}
        className="bg-[var(--surface)] border border-[var(--border)] rounded-[2.5rem] p-10 shadow-xl space-y-8"
      >
        <h2 className="text-xl font-semibold text-[var(--text)]">
          Mark Attendance
        </h2>

        <div className="grid md:grid-cols-3 gap-6">
          <Input
            placeholder="Subject name"
            value={subject}
            onChange={setSubject}
          />

          <Input type="date" value={date} onChange={setDate} />

          <Select value={status} onChange={setStatus} />
        </div>

        <button className="px-7 py-3 rounded-xl bg-[var(--primary)] text-white font-medium shadow-lg hover:opacity-90 active:scale-[0.98] transition">
          Add Record
        </button>
      </form>

      {/* Summary */}
      <div className="bg-[var(--surface)] border border-[var(--border)] rounded-[2.5rem] p-10 shadow-xl space-y-6">
        <h2 className="text-xl font-semibold text-[var(--text)]">
          📈 Attendance Summary
        </h2>

        {summary.length === 0 ? (
          <p className="text-[var(--muted)] italic">No data yet</p>
        ) : (
          <div className="space-y-4">
            {summary.map((s, i) => (
              <div
                key={i}
                className="flex justify-between items-center p-5 rounded-2xl border border-[var(--border)] bg-[var(--surface)]"
              >
                <span className="font-medium text-[var(--text)]">
                  {s.subject}
                </span>
                <span className="text-[var(--muted)]">
                  {s.percentage}% ({s.present}/{s.total})
                </span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Records */}
      <div className="bg-[var(--surface)] border border-[var(--border)] rounded-[2.5rem] p-10 shadow-xl space-y-6">
        <h2 className="text-xl font-semibold text-[var(--text)]">
          📋 All Records
        </h2>

        {records.length === 0 ? (
          <p className="text-[var(--muted)] italic">No attendance marked yet</p>
        ) : (
          <div className="space-y-4">
            {records.map((r) => (
              <div
                key={r._id}
                className="grid grid-cols-3 gap-4 p-5 rounded-2xl border border-[var(--border)] bg-[var(--surface)]"
              >
                <span className="text-[var(--text)] font-medium">
                  {r.subject}
                </span>
                <span className="text-[var(--muted)]">{r.date}</span>
                <span
                  className={`font-medium ${
                    r.status === "present" ? "text-green-500" : "text-red-500"
                  }`}
                >
                  {r.status}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

/* ---------- Reusable Inputs ---------- */

function Input({ value, onChange, type = "text", placeholder }) {
  return (
    <input
      type={type}
      placeholder={placeholder}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="w-full px-5 py-3.5 rounded-xl bg-[var(--surface)] border border-[var(--border)] text-[var(--text)] placeholder:text-[var(--muted)] focus:ring-2 focus:ring-[var(--primary)] outline-none transition"
    />
  );
}

function Select({ value, onChange }) {
  return (
    <select
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="w-full px-5 py-3.5 rounded-xl bg-[var(--surface)] border border-[var(--border)] text-[var(--text)] focus:ring-2 focus:ring-[var(--primary)] outline-none transition"
    >
      <option value="present">Present</option>
      <option value="absent">Absent</option>
    </select>
  );
}
