"use client";

import { useEffect, useState } from "react";
import { useAuth } from "../../context/AuthContext";
import { Trash2 } from "lucide-react";
import toast from "react-hot-toast";
import Skeleton from "../../components/ui/Skeleton";

const days = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

export default function TimetablePage() {
  const { user } = useAuth();
  const [token, setToken] = useState(null);
  const [classes, setClasses] = useState([]);
  const [loading, setLoading] = useState(true);

  const [subject, setSubject] = useState("");
  const [day, setDay] = useState("Monday");
  const [startTime, setStartTime] = useState("");
  const [endTime, setEndTime] = useState("");

  // ---------------- TOKEN ----------------
  useEffect(() => {
    const t = localStorage.getItem("token");
    setToken(t);
  }, []);

  // ---------------- FETCH CLASSES ----------------
  const fetchClasses = async () => {
    if (!token) return;

    try {
      setLoading(true);

      const res = await fetch("process.env.NEXT_PUBLIC_API_URL/api/timetable", {
        headers: { Authorization: `Bearer ${token}` },
      });

      const data = await res.json();

      // ✅ HARD SAFETY NORMALIZATION
      setClasses(Array.isArray(data) ? data : []);
    } catch {
      toast.error("Failed to load timetable");
      setClasses([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchClasses();
  }, [token]);

  // ---------------- ADD CLASS ----------------
  const handleAdd = async (e) => {
    e.preventDefault();

    if (!subject || !startTime || !endTime) {
      toast.error("Please fill all fields");
      return;
    }

    try {
      await fetch("process.env.NEXT_PUBLIC_API_URL/api/timetable", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ subject, day, startTime, endTime }),
      });

      setSubject("");
      setStartTime("");
      setEndTime("");

      toast.success("Class added");
      fetchClasses();
    } catch {
      toast.error("Failed to add class");
    }
  };

  // ---------------- DELETE CLASS ----------------
  const deleteClass = async (id) => {
    if (!confirm("Delete this class?")) return;

    try {
      await fetch(`process.env.NEXT_PUBLIC_API_URL/api/timetable/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });

      toast.success("Class deleted");
      fetchClasses();
    } catch {
      toast.error("Failed to delete class");
    }
  };

  if (!user) return null;

  // ✅ ALWAYS SAFE ARRAY
  const safeClasses = Array.isArray(classes) ? classes : [];

  return (
    <div className="space-y-16">
      {/* Hero */}
      <div className="relative overflow-hidden bg-gradient-to-r from-[var(--primary)] via-[var(--secondary)] to-[var(--accent)] text-white p-10 rounded-[2.5rem] shadow-xl">
        <div className="absolute inset-0 bg-black/10" />
        <div className="relative">
          <h1 className="text-4xl font-bold tracking-tight">📅 Timetable</h1>
          <p className="text-white/90 mt-2 text-lg">
            Manage your weekly timetable with ease
          </p>
        </div>
      </div>

      {/* Add Class */}
      <form
        onSubmit={handleAdd}
        className="bg-[var(--surface)] border border-[var(--border)] rounded-[2.6rem] p-10 shadow-xl space-y-8"
      >
        <div>
          <h2 className="text-2xl font-semibold text-[var(--text)]">
            Add New Class
          </h2>
          <p className="text-sm text-[var(--muted)]">
            Fill in the details below to add a class
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          <Input
            label="Subject"
            placeholder="e.g. Data Structures"
            value={subject}
            onChange={setSubject}
          />
          <Select value={day} onChange={setDay} />
          <Input
            label="Start Time"
            type="time"
            value={startTime}
            onChange={setStartTime}
          />
          <Input
            label="End Time"
            type="time"
            value={endTime}
            onChange={setEndTime}
          />
        </div>

        <button className="px-8 py-3.5 rounded-xl bg-[var(--primary)] text-white font-medium shadow-lg hover:opacity-90 active:scale-[0.97] transition">
          Add Class
        </button>
      </form>

      {/* Weekly Cards */}
      <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-10">
        {loading
          ? Array.from({ length: 6 }).map((_, i) => (
              <div
                key={i}
                className="bg-[var(--surface)] border border-[var(--border)] rounded-[2.3rem] p-8 space-y-4"
              >
                <Skeleton className="h-6 w-1/3" />
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-5/6" />
              </div>
            ))
          : days.map((d) => {
              const dayClasses = safeClasses.filter(
                (c) => c?.day === d
              );

              return (
                <div
                  key={d}
                  className="bg-[var(--surface)] border border-[var(--border)] rounded-[2.3rem] p-8 shadow-lg hover:shadow-xl transition"
                >
                  <h3 className="text-xl font-semibold text-[var(--text)] mb-6">
                    {d}
                  </h3>

                  {dayClasses.length === 0 ? (
                    <p className="text-sm text-[var(--muted)] italic">
                      No classes scheduled 🎉
                    </p>
                  ) : (
                    <div className="space-y-4">
                      {dayClasses.map((c) => (
                        <div
                          key={c._id}
                          className="p-5 rounded-2xl bg-[var(--bg)] border border-[var(--border)] flex justify-between items-center hover:shadow-md transition"
                        >
                          <div>
                            <p className="font-medium text-[var(--text)]">
                              {c.subject}
                            </p>
                            <p className="text-sm text-[var(--muted)] mt-1">
                              {c.startTime} – {c.endTime}
                            </p>
                          </div>

                          <button
                            onClick={() => deleteClass(c._id)}
                            className="p-2.5 rounded-lg bg-red-500/10 text-red-500 hover:bg-red-500/20 active:scale-95 transition"
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
      </div>
    </div>
  );
}

/* ---------- Inputs ---------- */

function Input({ value, onChange, type = "text", placeholder, label }) {
  return (
    <div className="space-y-1.5">
      {label && (
        <label className="text-sm font-medium text-[var(--text)]">
          {label}
        </label>
      )}
      <input
        type={type}
        placeholder={placeholder}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full px-5 py-3.5 rounded-xl bg-[var(--surface)] border border-[var(--border)] text-[var(--text)] placeholder:text-[var(--muted)] focus:ring-2 focus:ring-[var(--primary)] outline-none transition"
      />
    </div>
  );
}

function Select({ value, onChange }) {
  return (
    <div className="space-y-1.5">
      <label className="text-sm font-medium text-[var(--text)]">Day</label>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full px-5 py-3.5 rounded-xl bg-[var(--surface)] border border-[var(--border)] text-[var(--text)] focus:ring-2 focus:ring-[var(--primary)] outline-none transition"
      >
        {days.map((d) => (
          <option key={d}>{d}</option>
        ))}
      </select>
    </div>
  );
}
