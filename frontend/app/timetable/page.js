"use client";

import { useEffect, useMemo, useState } from "react";
import { useAuth } from "../../context/AuthContext";
import { motion, AnimatePresence } from "framer-motion";
import {
  CalendarDays,
  Clock,
  MapPin,
  Plus,
  Trash2,
  Pencil,
  Check,
  X,
  BookOpen,
  Sparkles,
} from "lucide-react";
import toast from "react-hot-toast";
import Skeleton from "../../components/ui/Skeleton";
import Reveal from "../../components/ui/Reveal";

const API = process.env.NEXT_PUBLIC_API_URL;

const DAYS = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
];

export default function TimetablePage() {
  const { user, token: contextToken } = useAuth();
  const token =
    contextToken ||
    (typeof window !== "undefined" ? localStorage.getItem("token") : null);

  const [classes, setClasses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  // Add form state
  const [showForm, setShowForm] = useState(false);
  const [subject, setSubject] = useState("");
  const [day, setDay] = useState("Monday");
  const [startTime, setStartTime] = useState("");
  const [endTime, setEndTime] = useState("");
  const [room, setRoom] = useState("");

  // Filter state: "All" or specific day
  const [selectedDay, setSelectedDay] = useState("All");

  // Edit state
  const [editingId, setEditingId] = useState(null);
  const [editForm, setEditForm] = useState({
    subject: "",
    day: "Monday",
    startTime: "",
    endTime: "",
    room: "",
  });

  const todayName = new Date().toLocaleString("en-US", { weekday: "long" });

  // ---------------- FETCH CLASSES ----------------
  const fetchClasses = async () => {
    if (!token) return;

    try {
      setLoading(true);
      const res = await fetch(`${API}/api/timetable`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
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

    if (!subject.trim() || !startTime || !endTime) {
      toast.error("Please fill in subject, start time, and end time");
      return;
    }

    if (endTime <= startTime) {
      toast.error("End time must be after start time");
      return;
    }

    try {
      setSubmitting(true);
      const res = await fetch(`${API}/api/timetable`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          subject: subject.trim(),
          day,
          startTime,
          endTime,
          room: room.trim(),
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        toast.error(data?.message || "Failed to add class");
        return;
      }

      setSubject("");
      setStartTime("");
      setEndTime("");
      setRoom("");
      setShowForm(false);

      toast.success("Class added to timetable");
      fetchClasses();
    } catch {
      toast.error("Failed to add class");
    } finally {
      setSubmitting(false);
    }
  };

  // ---------------- UPDATE CLASS ----------------
  const startEdit = (cls) => {
    setEditingId(cls._id);
    setEditForm({
      subject: cls.subject || "",
      day: cls.day || "Monday",
      startTime: cls.startTime || "",
      endTime: cls.endTime || "",
      room: cls.room || "",
    });
  };

  const handleUpdate = async (id) => {
    if (!editForm.subject.trim() || !editForm.startTime || !editForm.endTime) {
      toast.error("Subject and times are required");
      return;
    }
    if (editForm.endTime <= editForm.startTime) {
      toast.error("End time must be after start time");
      return;
    }

    try {
      const res = await fetch(`${API}/api/timetable/${id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          ...editForm,
          subject: editForm.subject.trim(),
          room: editForm.room.trim(),
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        toast.error(data?.message || "Failed to update class");
        return;
      }

      setEditingId(null);
      toast.success("Class updated");
      fetchClasses();
    } catch {
      toast.error("Failed to update class");
    }
  };

  // ---------------- DELETE CLASS ----------------
  const deleteClass = async (id) => {
    if (!confirm("Delete this class?")) return;

    try {
      const res = await fetch(`${API}/api/timetable/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });

      if (!res.ok) {
        toast.error("Failed to delete class");
        return;
      }

      toast.success("Class deleted");
      fetchClasses();
    } catch {
      toast.error("Failed to delete class");
    }
  };

  // ---------------- DERIVED DATA ----------------
  const safeClasses = useMemo(
    () => (Array.isArray(classes) ? classes : []),
    [classes]
  );

  const todaysCount = useMemo(
    () => safeClasses.filter((c) => c?.day === todayName).length,
    [safeClasses, todayName]
  );

  const visibleDays = useMemo(
    () => (selectedDay === "All" ? DAYS : DAYS.filter((d) => d === selectedDay)),
    [selectedDay]
  );

  if (!user) return null;

  return (
    <div className="space-y-4 sm:space-y-8 pb-2 sm:pb-6">
      {/* Hero Banner */}
      <Reveal>
        <section className="relative overflow-hidden rounded-2xl sm:rounded-[2.25rem] border border-white/20 bg-gradient-to-br from-[var(--primary)] via-[var(--secondary)] to-[var(--accent)] text-white p-3.5 sm:p-8 lg:p-10 shadow-2xl shadow-indigo-500/15">
          <div className="pointer-events-none absolute -top-24 -right-20 h-72 w-72 rounded-full bg-white/15 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-24 left-1/3 h-64 w-64 rounded-full bg-cyan-300/20 blur-3xl" />
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(rgba(255,255,255,0.14)_1px,transparent_1px)] [background-size:20px_20px] opacity-35" />

          <div className="relative flex flex-col md:flex-row md:items-center md:justify-between gap-3 sm:gap-6">
            <div className="space-y-1.5 sm:space-y-3">
              <div className="inline-flex items-center gap-1.5 sm:gap-2 rounded-full bg-white/15 backdrop-blur-md border border-white/20 px-2.5 py-0.5 sm:px-3 sm:py-1 text-[11px] sm:text-xs font-medium">
                <Sparkles size={12} />
                <span>
                  {safeClasses.length} weekly{" "}
                  {safeClasses.length === 1 ? "class" : "classes"} •{" "}
                  {todaysCount} today ({todayName})
                </span>
              </div>

              <div>
                <h1 className="text-xl sm:text-4xl font-bold tracking-tight">
                  Weekly Timetable
                </h1>
                <p className="text-white/85 text-xs sm:text-base mt-1">
                  Organize your lectures, labs, and rooms in one clean schedule.
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setShowForm((v) => !v)}
              className="self-start md:self-center inline-flex items-center gap-2 rounded-xl bg-white text-slate-900 px-4 py-2.5 sm:px-5 sm:py-3 text-xs sm:text-sm font-semibold shadow-lg shadow-black/10 hover:bg-white/90 active:scale-[0.98] transition cursor-pointer"
            >
              {showForm ? (
                <>
                  <X size={16} className="text-slate-700" />
                  Close Form
                </>
              ) : (
                <>
                  <Plus size={16} className="text-indigo-600" />
                  Add New Class
                </>
              )}
            </button>
          </div>
        </section>
      </Reveal>

      {/* Collapsible Add Class Form */}
      <AnimatePresence>
        {showForm && (
          <motion.form
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
            onSubmit={handleAdd}
            className="card p-5 sm:p-8 space-y-6"
          >
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-lg font-semibold text-[var(--text)]">
                  Schedule a Class
                </h2>
                <p className="text-xs text-[var(--muted)] mt-0.5">
                  Time conflicts on the same day are automatically prevented.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
              <div className="lg:col-span-2">
                <Input
                  label="Subject *"
                  placeholder="e.g. Data Structures"
                  value={subject}
                  onChange={setSubject}
                />
              </div>

              <Select label="Day *" value={day} onChange={setDay} />

              <Input
                label="Start Time *"
                type="time"
                value={startTime}
                onChange={setStartTime}
              />

              <Input
                label="End Time *"
                type="time"
                value={endTime}
                onChange={setEndTime}
              />

              <div className="sm:col-span-2 lg:col-span-2">
                <Input
                  label="Room / Lab (optional)"
                  placeholder="e.g. Room 302, CS Lab 2"
                  value={room}
                  onChange={setRoom}
                />
              </div>

              <div className="sm:col-span-2 lg:col-span-3 flex flex-col-reverse sm:flex-row sm:items-end sm:justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  className="w-full sm:w-auto px-5 py-3 rounded-xl border border-[var(--border)] text-sm font-medium text-[var(--muted)] hover:text-[var(--text)] hover:bg-[var(--surface-muted)] transition cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-[var(--primary)] text-white text-sm font-semibold shadow-lg shadow-indigo-500/20 hover:opacity-90 active:scale-[0.98] disabled:opacity-60 transition cursor-pointer"
                >
                  <Plus size={16} />
                  {submitting ? "Adding..." : "Save Class"}
                </button>
              </div>
            </div>
          </motion.form>
        )}
      </AnimatePresence>

      {/* Day Filter Bar */}
      <Reveal delay={0.05}>
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-2">
            {["All", ...DAYS].map((d) => {
              const active = selectedDay === d;
              const isToday = d === todayName;
              const count =
                d === "All"
                  ? safeClasses.length
                  : safeClasses.filter((c) => c?.day === d).length;

              return (
                <button
                  key={d}
                  type="button"
                  onClick={() => setSelectedDay(d)}
                  className={`inline-flex items-center gap-1.5 sm:gap-2 px-3 py-1.5 sm:px-4 sm:py-2 rounded-xl text-xs sm:text-sm font-medium transition cursor-pointer border ${
                    active
                      ? "bg-[var(--primary)] text-white border-transparent shadow-md shadow-indigo-500/20"
                      : "bg-[var(--surface)] text-[var(--muted)] border-[var(--border)] hover:text-[var(--text)] hover:border-[var(--primary)]/40"
                  }`}
                >
                  <span>{d === "All" ? "All Week" : d.slice(0, 3)}</span>
                  {isToday && (
                    <span
                      className={`h-1.5 w-1.5 rounded-full ${
                        active ? "bg-white" : "bg-emerald-500"
                      }`}
                      title="Today"
                    />
                  )}
                  <span
                    className={`rounded-md px-1.5 py-0.5 text-[11px] tabular-nums ${
                      active
                        ? "bg-white/20 text-white"
                        : "bg-[var(--surface-muted)] text-[var(--muted)]"
                    }`}
                  >
                    {count}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </Reveal>

      {/* Weekly Schedule Grid */}
      <Reveal delay={0.1}>
        <div
          className={`grid gap-4 sm:gap-6 ${
            selectedDay === "All"
              ? "grid-cols-1 md:grid-cols-2 xl:grid-cols-3"
              : "grid-cols-1 max-w-3xl"
          }`}
        >
          {loading
            ? Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="card p-6 space-y-4">
                  <div className="flex items-center justify-between">
                    <Skeleton className="h-6 w-28" />
                    <Skeleton className="h-5 w-16 rounded-full" />
                  </div>
                  <Skeleton className="h-16 w-full rounded-2xl" />
                  <Skeleton className="h-16 w-full rounded-2xl" />
                </div>
              ))
            : visibleDays.map((d) => {
                const isToday = d === todayName;
                const dayClasses = safeClasses
                  .filter((c) => c?.day === d)
                  .sort((a, b) =>
                    (a.startTime || "").localeCompare(b.startTime || "")
                  );

                return (
                  <div
                    key={d}
                    className={`card p-5 sm:p-6 flex flex-col transition-all ${
                      isToday
                        ? "ring-2 ring-[var(--primary)]/40 border-[var(--primary)]/50"
                        : ""
                    }`}
                  >
                    {/* Day Card Header */}
                    <div className="flex items-center justify-between mb-5">
                      <div className="flex items-center gap-2.5">
                        <div
                          className={`w-9 h-9 rounded-xl flex items-center justify-center ${
                            isToday
                              ? "bg-[var(--primary)] text-white shadow-md shadow-indigo-500/20"
                              : "bg-[var(--surface-muted)] text-[var(--muted)]"
                          }`}
                        >
                          <CalendarDays size={16} />
                        </div>
                        <div>
                          <h3 className="text-base font-semibold text-[var(--text)] flex items-center gap-2">
                            {d}
                            {isToday && (
                              <span className="rounded-full bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider">
                                Today
                              </span>
                            )}
                          </h3>
                          <p className="text-xs text-[var(--muted)]">
                            {dayClasses.length}{" "}
                            {dayClasses.length === 1 ? "session" : "sessions"}
                          </p>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => {
                          setDay(d);
                          setShowForm(true);
                        }}
                        title={`Add class on ${d}`}
                        className="p-2 rounded-xl text-[var(--muted)] hover:text-[var(--primary)] hover:bg-[var(--surface-muted)] transition cursor-pointer"
                      >
                        <Plus size={16} />
                      </button>
                    </div>

                    {/* Class Slots */}
                    {dayClasses.length === 0 ? (
                      <div className="flex-1 flex flex-col items-center justify-center text-center rounded-2xl border border-dashed border-[var(--border)] bg-[var(--surface-muted)]/40 py-8 px-4">
                        <BookOpen
                          size={20}
                          className="text-[var(--muted)] mb-2 opacity-80"
                        />
                        <p className="text-sm font-medium text-[var(--text)]">
                          No classes scheduled
                        </p>
                        <p className="text-xs text-[var(--muted)] mt-0.5">
                          Free day to study or recharge
                        </p>
                      </div>
                    ) : (
                      <div className="space-y-3">
                        {dayClasses.map((c) => {
                          const isEditing = editingId === c._id;

                          if (isEditing) {
                            return (
                              <div
                                key={c._id}
                                className="rounded-2xl border border-[var(--primary)]/50 bg-[var(--surface-muted)]/70 p-4 space-y-3"
                              >
                                <input
                                  type="text"
                                  value={editForm.subject}
                                  onChange={(e) =>
                                    setEditForm({
                                      ...editForm,
                                      subject: e.target.value,
                                    })
                                  }
                                  placeholder="Subject"
                                  className="w-full px-3 py-2 rounded-xl bg-[var(--surface)] border border-[var(--border)] text-sm text-[var(--text)] outline-none focus:ring-2 focus:ring-[var(--primary)]"
                                />
                                <div className="grid grid-cols-2 gap-2">
                                  <input
                                    type="time"
                                    value={editForm.startTime}
                                    onChange={(e) =>
                                      setEditForm({
                                        ...editForm,
                                        startTime: e.target.value,
                                      })
                                    }
                                    className="px-3 py-2 rounded-xl bg-[var(--surface)] border border-[var(--border)] text-xs text-[var(--text)] outline-none focus:ring-2 focus:ring-[var(--primary)]"
                                  />
                                  <input
                                    type="time"
                                    value={editForm.endTime}
                                    onChange={(e) =>
                                      setEditForm({
                                        ...editForm,
                                        endTime: e.target.value,
                                      })
                                    }
                                    className="px-3 py-2 rounded-xl bg-[var(--surface)] border border-[var(--border)] text-xs text-[var(--text)] outline-none focus:ring-2 focus:ring-[var(--primary)]"
                                  />
                                </div>
                                <input
                                  type="text"
                                  value={editForm.room}
                                  onChange={(e) =>
                                    setEditForm({
                                      ...editForm,
                                      room: e.target.value,
                                    })
                                  }
                                  placeholder="Room (optional)"
                                  className="w-full px-3 py-2 rounded-xl bg-[var(--surface)] border border-[var(--border)] text-xs text-[var(--text)] outline-none focus:ring-2 focus:ring-[var(--primary)]"
                                />
                                <div className="flex justify-end gap-2 pt-1">
                                  <button
                                    type="button"
                                    onClick={() => setEditingId(null)}
                                    className="p-2 rounded-lg text-[var(--muted)] hover:bg-[var(--surface)] transition cursor-pointer"
                                    title="Cancel"
                                  >
                                    <X size={15} />
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => handleUpdate(c._id)}
                                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[var(--primary)] text-white text-xs font-semibold hover:opacity-90 transition cursor-pointer"
                                  >
                                    <Check size={14} />
                                    Save
                                  </button>
                                </div>
                              </div>
                            );
                          }

                          return (
                            <div
                              key={c._id}
                              className="group rounded-2xl border border-[var(--border)] bg-[var(--surface-muted)]/55 px-4 py-3.5 flex items-center justify-between gap-3 hover:border-[var(--primary)]/40 hover:bg-[var(--surface-muted)]/85 transition"
                            >
                              <div className="flex items-center gap-3.5 min-w-0">
                                <div className="h-10 w-1 rounded-full bg-gradient-to-b from-[var(--primary)] to-[var(--accent)] shrink-0" />
                                <div className="min-w-0">
                                  <p className="text-sm font-semibold text-[var(--text)] truncate">
                                    {c.subject}
                                  </p>
                                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[var(--muted)] mt-1">
                                    <span className="inline-flex items-center gap-1 tabular-nums">
                                      <Clock size={12} />
                                      {c.startTime} – {c.endTime}
                                    </span>
                                    {c.room && (
                                      <span className="inline-flex items-center gap-1">
                                        <MapPin size={12} />
                                        {c.room}
                                      </span>
                                    )}
                                  </div>
                                </div>
                              </div>

                              <div className="flex items-center gap-1 shrink-0 sm:opacity-75 group-hover:opacity-100 transition">
                                <button
                                  type="button"
                                  onClick={() => startEdit(c)}
                                  title="Edit class"
                                  className="p-2 rounded-xl text-[var(--muted)] hover:text-[var(--primary)] hover:bg-[var(--surface)] transition cursor-pointer"
                                >
                                  <Pencil size={15} />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => deleteClass(c._id)}
                                  title="Delete class"
                                  className="p-2 rounded-xl text-red-500/80 hover:text-red-500 hover:bg-red-500/10 transition cursor-pointer"
                                >
                                  <Trash2 size={15} />
                                </button>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              })}
        </div>
      </Reveal>
    </div>
  );
}

/* ---------- Inputs ---------- */

function Input({ value, onChange, type = "text", placeholder, label }) {
  return (
    <div className="space-y-1.5">
      {label && (
        <label className="text-xs font-medium text-[var(--muted)]">
          {label}
        </label>
      )}
      <input
        type={type}
        placeholder={placeholder}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full px-4 py-3 rounded-xl bg-[var(--surface-muted)]/60 border border-[var(--border)] text-sm text-[var(--text)] placeholder:text-[var(--muted)] focus:ring-2 focus:ring-[var(--primary)] focus:border-transparent outline-none transition"
      />
    </div>
  );
}

function Select({ value, onChange, label }) {
  return (
    <div className="space-y-1.5">
      {label && (
        <label className="text-xs font-medium text-[var(--muted)]">
          {label}
        </label>
      )}
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full px-4 py-3 rounded-xl bg-[var(--surface-muted)]/60 border border-[var(--border)] text-sm text-[var(--text)] focus:ring-2 focus:ring-[var(--primary)] focus:border-transparent outline-none transition"
      >
        {DAYS.map((d) => (
          <option key={d} value={d}>
            {d}
          </option>
        ))}
      </select>
    </div>
  );
}
