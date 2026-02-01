"use client";

import { useEffect, useState } from "react";
import { useAuth } from "../../context/AuthContext";
import toast from "react-hot-toast";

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

  // =========================
  // FETCH RECORDS (SAFE)
  // =========================
  const fetchRecords = async () => {
    if (!token) return;

    try {
      const res = await fetch("process.env.NEXT_PUBLIC_API_URL/api/attendance", {
        headers: { Authorization: `Bearer ${token}` },
      });

      const data = await res.json();
      setRecords(Array.isArray(data) ? data : []);
    } catch {
      toast.error("Failed to load attendance records");
      setRecords([]);
    }
  };

  // =========================
  // FETCH SUMMARY (SAFE)
  // =========================
  const fetchSummary = async () => {
    if (!token) return;

    try {
      const res = await fetch("process.env.NEXT_PUBLIC_API_URL/api/attendance/summary", {
        headers: { Authorization: `Bearer ${token}` },
      });

      const data = await res.json();
      setSummary(Array.isArray(data) ? data : []);
    } catch {
      toast.error("Failed to load summary");
      setSummary([]);
    }
  };

  useEffect(() => {
    fetchRecords();
    fetchSummary();
  }, [token]);

  // =========================
  // ADD ATTENDANCE
  // =========================
  const handleAdd = async (e) => {
    e.preventDefault();

    if (!subject || !date) {
      toast.error("Please fill all fields");
      return;
    }

    try {
      await fetch("process.env.NEXT_PUBLIC_API_URL/api/attendance", {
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

  // ✅ FINAL SAFETY (extra guard)
  const safeSummary = Array.isArray(summary) ? summary : [];
  const safeRecords = Array.isArray(records) ? records : [];

  return (
    <div className="space-y-16">
      {/* Hero */}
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
        className="bg-[var(--surface)] border border-[var(--border)] rounded-[2.6rem] p-10 shadow-xl space-y-8"
      >
        <div className="space-y-1">
          <h2 className="text-2xl font-semibold text-[var(--text)]">
            Mark Attendance
          </h2>
          <p className="text-sm text-[var(--muted)]">
            Record today's attendance details
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          <Input label="Subject" value={subject} onChange={setSubject} />
          <Input label="Date" type="date" value={date} onChange={setDate} />
          <Select value={status} onChange={setStatus} />
        </div>

        <button className="px-8 py-3.5 rounded-xl bg-[var(--primary)] text-white font-medium shadow-lg hover:opacity-90 transition">
          Add Record
        </button>
      </form>

      {/* Summary */}
      <div className="bg-[var(--surface)] border border-[var(--border)] rounded-[2.6rem] p-10 shadow-xl space-y-6">
        <h2 className="text-2xl font-semibold text-[var(--text)]">
          📈 Attendance Summary
        </h2>

        {safeSummary.length === 0 ? (
          <p className="text-[var(--muted)] italic">
            No summary yet — start marking attendance 📘
          </p>
        ) : (
          <div className="space-y-5">
            {safeSummary.map((s, i) => (
              <div
                key={i}
                className="flex justify-between items-center p-6 rounded-2xl border border-[var(--border)] bg-[var(--surface)]"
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
      <div className="bg-[var(--surface)] border border-[var(--border)] rounded-[2.6rem] p-10 shadow-xl space-y-6">
        <h2 className="text-2xl font-semibold text-[var(--text)]">
          📋 All Records
        </h2>

        {safeRecords.length === 0 ? (
          <p className="text-[var(--muted)] italic">
            No attendance marked yet
          </p>
        ) : (
          <div className="space-y-5">
            {safeRecords.map((r) => (
              <div
                key={r._id}
                className="grid grid-cols-3 gap-4 p-6 rounded-2xl border border-[var(--border)] bg-[var(--surface)]"
              >
                <span className="font-medium text-[var(--text)]">
                  {r.subject}
                </span>
                <span className="text-[var(--muted)]">{r.date}</span>
                <span
                  className={
                    r.status === "present"
                      ? "text-green-500 font-medium"
                      : "text-red-500 font-medium"
                  }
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

/* ---------- Inputs ---------- */

function Input({ value, onChange, type = "text", label }) {
  return (
    <div className="space-y-1.5">
      <label className="text-sm font-medium text-[var(--text)]">{label}</label>
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full px-5 py-3.5 rounded-xl bg-[var(--surface)] border border-[var(--border)]"
      />
    </div>
  );
}

function Select({ value, onChange }) {
  return (
    <div className="space-y-1.5">
      <label className="text-sm font-medium text-[var(--text)]">Status</label>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full px-5 py-3.5 rounded-xl bg-[var(--surface)] border border-[var(--border)]"
      >
        <option value="present">Present</option>
        <option value="absent">Absent</option>
      </select>
    </div>
  );
}
