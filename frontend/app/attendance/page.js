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

  // Get token
  useEffect(() => {
    const t = localStorage.getItem("token");
    setToken(t);
  }, []);

  // Fetch attendance records
  const fetchRecords = async () => {
    if (!token) return;

    const res = await fetch("http://localhost:5000/api/attendance", {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    const data = await res.json();
    setRecords(data);
  };

  // Fetch summary
  const fetchSummary = async () => {
    if (!token) return;

    const res = await fetch("http://localhost:5000/api/attendance/summary", {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    const data = await res.json();
    setSummary(data);
  };

  useEffect(() => {
    fetchRecords();
    fetchSummary();
  }, [token]);

  // Add attendance
  const handleAdd = async (e) => {
    e.preventDefault();

    if (!subject || !date) return;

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

    fetchRecords();
    fetchSummary();
  };

  if (!user) return null;

  return (
    <div className="space-y-10">
      <h1 className="text-3xl font-bold">📊 Attendance</h1>

      {/* Add Attendance */}
      <form
        onSubmit={handleAdd}
        className="bg-white p-6 rounded-xl shadow space-y-4"
      >
        <h2 className="font-semibold text-lg">Mark Attendance</h2>

        <input
          placeholder="Subject"
          value={subject}
          onChange={(e) => setSubject(e.target.value)}
          className="w-full border p-2 rounded"
        />

        <input
          type="date"
          value={date}
          onChange={(e) => setDate(e.target.value)}
          className="w-full border p-2 rounded"
        />

        <select
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          className="w-full border p-2 rounded"
        >
          <option value="present">Present</option>
          <option value="absent">Absent</option>
        </select>

        <button className="bg-black text-white px-4 py-2 rounded">
          Add Record
        </button>
      </form>

      {/* Summary */}
      <div className="bg-white p-6 rounded-xl shadow">
        <h2 className="font-semibold text-lg mb-4">📈 Attendance Summary</h2>

        {summary.length === 0 ? (
          <p className="text-gray-500">No data yet</p>
        ) : (
          <div className="space-y-2">
            {summary.map((s, i) => (
              <div
                key={i}
                className="flex justify-between border-b pb-2 text-sm"
              >
                <span>{s.subject}</span>
                <span>{s.percentage}% ({s.present}/{s.total})</span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Records */}
      <div className="bg-white p-6 rounded-xl shadow">
        <h2 className="font-semibold text-lg mb-4">📋 All Records</h2>

        {records.length === 0 ? (
          <p className="text-gray-500">No attendance marked yet</p>
        ) : (
          <div className="space-y-2">
            {records.map((r) => (
              <div
                key={r._id}
                className="flex justify-between border-b pb-2 text-sm"
              >
                <span>{r.subject}</span>
                <span>{r.date}</span>
                <span
                  className={
                    r.status === "present"
                      ? "text-green-600"
                      : "text-red-600"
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
