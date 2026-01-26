"use client";

import { useEffect, useState } from "react";
import { useAuth } from "../../context/AuthContext";
import toast from "react-hot-toast";

export default function ExamsPage() {
  const { user } = useAuth();
  const [token, setToken] = useState(null);

  const [exams, setExams] = useState([]);

  const [subject, setSubject] = useState("");
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [type, setType] = useState("Exam");

  useEffect(() => {
    const t = localStorage.getItem("token");
    setToken(t);
  }, []);

  const fetchExams = async () => {
    if (!token) return;

    const res = await fetch("http://localhost:5000/api/exams", {
      headers: { Authorization: `Bearer ${token}` },
    });

    const data = await res.json();
    setExams(data);
  };

  useEffect(() => {
    fetchExams();
  }, [token]);

  const handleAdd = async (e) => {
    e.preventDefault();
    if (!subject || !date || !time) {
      toast.error("All fields are required");
      return;
    }

    try {
      await fetch("http://localhost:5000/api/exams", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ subject, date, time, type }),
      });

      setSubject("");
      setDate("");
      setTime("");
      setType("Exam");

      toast.success("Exam added");
      fetchExams();
    } catch {
      toast.error("Failed to add exam");
    }
  };

  const deleteExam = async (id) => {
    try {
      await fetch(`http://localhost:5000/api/exams/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });

      toast.success("Exam deleted");
      fetchExams();
    } catch {
      toast.error("Failed to delete exam");
    }
  };

  if (!user) return null;

  return (
    <div className="space-y-14">
      {/* Hero */}
      <div className="relative overflow-hidden bg-gradient-to-r from-[var(--primary)] via-[var(--secondary)] to-[var(--accent)] text-white p-10 rounded-[2.5rem] shadow-xl">
        <div className="absolute inset-0 bg-black/10" />
        <div className="relative">
          <h1 className="text-4xl font-bold tracking-tight">🧪 Exams</h1>
          <p className="text-white/90 mt-2 text-lg">
            Organize and track your upcoming exams easily
          </p>
        </div>
      </div>

      {/* Add Exam */}
      <form
        onSubmit={handleAdd}
        className="bg-[var(--surface)] border border-[var(--border)] rounded-[2.5rem] p-10 shadow-xl space-y-8"
      >
        <h2 className="text-xl font-semibold text-[var(--text)]">
          Add New Exam
        </h2>

        <div className="grid md:grid-cols-4 gap-6">
          <Input
            placeholder="Subject name"
            value={subject}
            onChange={setSubject}
          />
          <Input type="date" value={date} onChange={setDate} />
          <Input type="time" value={time} onChange={setTime} />
          <Select value={type} onChange={setType} />
        </div>

        <button className="px-7 py-3 rounded-xl bg-[var(--primary)] text-white font-medium shadow-lg hover:opacity-90 active:scale-[0.98] transition">
          Add Exam
        </button>
      </form>

      {/* Upcoming Exams */}
      <div className="bg-[var(--surface)] border border-[var(--border)] rounded-[2.5rem] p-10 shadow-xl space-y-6">
        <h2 className="text-xl font-semibold text-[var(--text)]">
          📋 Upcoming Exams
        </h2>

        {exams.length === 0 ? (
          <p className="text-[var(--muted)] italic">No exams added yet</p>
        ) : (
          <div className="space-y-4">
            {exams.map((e) => (
              <div
                key={e._id}
                className="flex justify-between items-center p-6 rounded-2xl border border-[var(--border)] bg-[var(--surface)] hover:shadow-md transition"
              >
                <div>
                  <p className="font-semibold text-[var(--text)] text-lg">
                    {e.subject}
                  </p>
                  <p className="text-[var(--muted)] text-sm">
                    {e.type} • {e.date} at {e.time}
                  </p>
                </div>

                <button
                  onClick={() => deleteExam(e._id)}
                  className="px-4 py-2 rounded-xl bg-red-500/10 text-red-500 hover:bg-red-500/20 transition font-medium"
                >
                  Delete
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

/* ---------- Inputs ---------- */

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
      <option value="Exam">Exam</option>
      <option value="Endsem">Endsem</option>
      <option value="Midsem">Midsem</option>
      <option value="Quiz">Quiz</option>
      <option value="Test">Test</option>
    </select>
  );
}
