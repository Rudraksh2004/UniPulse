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

  useEffect(() => {
    const t = localStorage.getItem("token");
    setToken(t);
  }, []);

  const fetchClasses = async () => {
    if (!token) return;

    try {
      setLoading(true);

      const res = await fetch("http://localhost:5000/api/timetable", {
        headers: { Authorization: `Bearer ${token}` },
      });

      const data = await res.json();
      setClasses(data);
    } catch (err) {
      toast.error("Failed to load timetable");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchClasses();
  }, [token]);

  const handleAdd = async (e) => {
    e.preventDefault();

    if (!subject || !startTime || !endTime) {
      toast.error("All fields are required");
      return;
    }

    try {
      await fetch("http://localhost:5000/api/timetable", {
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

  const deleteClass = async (id) => {
    try {
      await fetch(`http://localhost:5000/api/timetable/${id}`, {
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

  return (
    <div className="space-y-14">
      {/* Hero (unchanged) */}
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
        className="bg-[var(--surface)] border border-[var(--border)] rounded-[2.5rem] p-10 shadow-xl space-y-8"
      >
        <h2 className="text-xl font-semibold text-[var(--text)]">
          Add New Class
        </h2>

        <div className="grid md:grid-cols-2 gap-6">
          <Input placeholder="Subject name" value={subject} onChange={setSubject} />
          <Select value={day} onChange={setDay} />
          <Input type="time" value={startTime} onChange={setStartTime} />
          <Input type="time" value={endTime} onChange={setEndTime} />
        </div>

        <button className="px-7 py-3 rounded-xl bg-[var(--primary)] text-white font-medium shadow-lg hover:opacity-90 active:scale-[0.98] transition">
          Add Class
        </button>
      </form>

      {/* Weekly Cards with Skeleton */}
      <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-10">
        {loading
          ? Array.from({ length: 6 }).map((_, i) => (
              <div
                key={i}
                className="bg-[var(--surface)] border border-[var(--border)] rounded-[2.2rem] p-8 space-y-4"
              >
                <Skeleton className="h-6 w-1/2" />
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-5/6" />
              </div>
            ))
          : days.map((d) => {
              const dayClasses = classes.filter((c) => c.day === d);

              return (
                <div
                  key={d}
                  className="bg-[var(--surface)] border border-[var(--border)] rounded-[2.2rem] p-8 shadow-lg hover:shadow-xl transition-all"
                >
                  <h3 className="text-xl font-semibold text-[var(--text)] mb-6">
                    {d}
                  </h3>

                  {dayClasses.length === 0 ? (
                    <p className="text-sm text-[var(--muted)] italic">
                      No classes scheduled
                    </p>
                  ) : (
                    <div className="space-y-4">
                      {dayClasses.map((c) => (
                        <div
                          key={c._id}
                          className="p-5 rounded-2xl bg-[var(--surface)] border border-[var(--border)] flex justify-between items-center hover:shadow-md transition"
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
                            className="p-2.5 rounded-lg bg-red-500/10 text-red-500 hover:bg-red-500/20 transition"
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
      {days.map((d) => (
        <option key={d}>{d}</option>
      ))}
    </select>
  );
}
