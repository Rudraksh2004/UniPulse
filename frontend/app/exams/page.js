"use client";

import { useEffect, useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import toast from "react-hot-toast";
import {
  GraduationCap,
  Calendar,
  Clock,
  BookOpen,
  Sparkles,
  Plus,
  Trash2,
  Search,
  CheckCircle2,
  AlertCircle,
  CalendarClock,
  FileText,
  Loader2,
  Timer,
} from "lucide-react";

import { useAuth } from "../../context/AuthContext";
import Skeleton from "../../components/ui/Skeleton";
import Reveal from "../../components/ui/Reveal";

const API = process.env.NEXT_PUBLIC_API_URL;

const EXAM_TYPES = ["Exam", "Midsem", "Endsem", "Quiz", "Practical"];

function getDaysUntil(dateStr) {
  if (!dateStr) return null;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const target = new Date(`${dateStr}T00:00:00`);
  if (Number.isNaN(target.getTime())) return null;
  return Math.round((target.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
}

function getDateParts(dateStr) {
  if (!dateStr) return { month: "—", day: "—", full: "—" };
  const parsed = new Date(`${dateStr}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) {
    return { month: "—", day: "—", full: dateStr };
  }
  return {
    month: parsed.toLocaleDateString("en-US", { month: "short" }).toUpperCase(),
    day: String(parsed.getDate()).padStart(2, "0"),
    full: parsed.toLocaleDateString("en-US", {
      weekday: "short",
      month: "short",
      day: "numeric",
      year: "numeric",
    }),
  };
}

function formatTime12h(timeStr) {
  if (!timeStr) return "Time TBA";
  const [hStr, mStr] = timeStr.split(":");
  const h = Number(hStr);
  const m = Number(mStr);
  if (Number.isNaN(h) || Number.isNaN(m)) return timeStr;
  const suffix = h >= 12 ? "PM" : "AM";
  const hour12 = h % 12 || 12;
  return `${hour12}:${String(m).padStart(2, "0")} ${suffix}`;
}

function getCountdownBadge(days) {
  if (days === null) {
    return { label: "Scheduled", tone: "indigo" };
  }
  if (days < 0) {
    const ago = Math.abs(days);
    return {
      label: ago === 1 ? "Yesterday" : `${ago}d ago`,
      tone: "muted",
    };
  }
  if (days === 0) return { label: "Today", tone: "rose" };
  if (days === 1) return { label: "Tomorrow", tone: "amber" };
  if (days <= 3) return { label: `In ${days} days`, tone: "amber" };
  if (days <= 7) return { label: `In ${days} days`, tone: "indigo" };
  return { label: `In ${days} days`, tone: "emerald" };
}

export default function ExamsPage() {
  const { user, token: contextToken } = useAuth();
  const router = useRouter();

  const token =
    contextToken ||
    (typeof window !== "undefined" ? localStorage.getItem("token") : null);

  const [exams, setExams] = useState([]);
  const [loading, setLoading] = useState(true);

  // Form state
  const [subject, setSubject] = useState("");
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [type, setType] = useState("Exam");
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);

  // UI state
  const [searchQuery, setSearchQuery] = useState("");
  const [tab, setTab] = useState("upcoming"); // upcoming | week | past | all
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);
  const [deletingId, setDeletingId] = useState(null);

  // Auth guard
  useEffect(() => {
    if (!user && !token) {
      router.push("/login");
    }
  }, [user, token, router]);

  // =========================
  // FETCH EXAMS
  // =========================
  const fetchExams = async () => {
    if (!token) return;
    try {
      const res = await fetch(`${API}/api/exams`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      setExams(Array.isArray(data) ? data : []);
    } catch {
      toast.error("Failed to load exams");
      setExams([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchExams();
  }, [token]);

  // =========================
  // ADD EXAM
  // =========================
  const handleAdd = async (e) => {
    e.preventDefault();

    const trimmedSubject = subject.trim();
    if (!trimmedSubject || !date || !time) {
      toast.error("Please fill in subject, date, and time");
      return;
    }

    const description = notes.trim()
      ? `${type} — ${notes.trim()}`
      : type;

    setSubmitting(true);
    try {
      const res = await fetch(`${API}/api/exams`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          subject: trimmedSubject,
          date,
          time,
          type,
          description,
        }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        toast.error(data.message || "Failed to add exam");
        return;
      }

      setSubject("");
      setDate("");
      setTime("");
      setType("Exam");
      setNotes("");

      toast.success(`Added ${trimmedSubject} exam`);
      fetchExams();
    } catch {
      toast.error("Network error while adding exam");
    } finally {
      setSubmitting(false);
    }
  };

  // =========================
  // DELETE EXAM
  // =========================
  const deleteExam = async (id) => {
    setDeletingId(id);
    try {
      const res = await fetch(`${API}/api/exams/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });

      if (!res.ok) {
        toast.error("Failed to delete exam");
        return;
      }

      toast.success("Exam removed");
      setConfirmDeleteId(null);
      fetchExams();
    } catch {
      toast.error("Failed to delete exam");
    } finally {
      setDeletingId(null);
    }
  };

  // =========================
  // DERIVED DATA
  // =========================
  const enrichedExams = useMemo(() => {
    const safe = Array.isArray(exams) ? exams : [];
    return safe
      .map((item) => ({
        ...item,
        daysUntil: getDaysUntil(item.date),
      }))
      .sort((a, b) => (a.date || "").localeCompare(b.date || ""));
  }, [exams]);

  const upcomingExams = useMemo(
    () =>
      enrichedExams.filter(
        (e) => e.daysUntil === null || e.daysUntil >= 0
      ),
    [enrichedExams]
  );

  const thisWeekExams = useMemo(
    () =>
      upcomingExams.filter(
        (e) => e.daysUntil !== null && e.daysUntil <= 7
      ),
    [upcomingExams]
  );

  const pastExams = useMemo(
    () =>
      enrichedExams
        .filter((e) => e.daysUntil !== null && e.daysUntil < 0)
        .reverse(),
    [enrichedExams]
  );

  const nextExam = upcomingExams[0] || null;

  const filteredExams = useMemo(() => {
    const base =
      tab === "upcoming"
        ? upcomingExams
        : tab === "week"
        ? thisWeekExams
        : tab === "past"
        ? pastExams
        : enrichedExams;

    const q = searchQuery.trim().toLowerCase();
    if (!q) return base;
    return base.filter(
      (e) =>
        e.subject?.toLowerCase().includes(q) ||
        e.description?.toLowerCase().includes(q) ||
        e.type?.toLowerCase().includes(q) ||
        e.date?.includes(q)
    );
  }, [tab, upcomingExams, thisWeekExams, pastExams, enrichedExams, searchQuery]);

  if (!user) return null;

  return (
    <div className="space-y-5 sm:space-y-10 pb-6 sm:pb-10">
      {/* ================= HERO BANNER ================= */}
      <Reveal>
        <section className="relative overflow-hidden rounded-2xl sm:rounded-[2.25rem] border border-white/20 bg-gradient-to-br from-[var(--primary)] via-[var(--secondary)] to-[var(--accent)] text-white p-4 sm:p-8 lg:p-10 shadow-2xl shadow-indigo-500/15">
          <div className="pointer-events-none absolute -top-24 -right-20 h-72 w-72 rounded-full bg-white/15 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-24 left-1/3 h-64 w-64 rounded-full bg-cyan-300/20 blur-3xl" />
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(rgba(255,255,255,0.14)_1px,transparent_1px)] [background-size:20px_20px] opacity-35" />

          <div className="relative flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 sm:gap-8">
            <div className="space-y-2.5 sm:space-y-4 max-w-2xl">
              <div className="inline-flex items-center gap-1.5 sm:gap-2 rounded-full bg-white/15 backdrop-blur-md border border-white/20 px-3 py-1 text-[11px] sm:text-xs font-medium tracking-wide">
                <Sparkles size={12} />
                <span>Exam Schedule &amp; Countdowns</span>
              </div>

              <div className="space-y-1 sm:space-y-2">
                <h1 className="text-2xl sm:text-4xl font-bold tracking-tight">
                  Exams &amp; Assessments
                </h1>
                <p className="text-white/85 text-xs sm:text-base max-w-xl leading-relaxed">
                  Keep every midsem, endsem, and quiz in one timeline with
                  automatic countdowns and weekly focus alerts.
                </p>
              </div>
            </div>

            {/* Next Exam Spotlight Card */}
            <div className="shrink-0 rounded-xl sm:rounded-2xl bg-white/15 backdrop-blur-xl border border-white/25 p-3.5 sm:p-6 w-full lg:w-auto lg:min-w-[260px] lg:max-w-xs shadow-xl">
              <div className="flex items-center justify-between gap-3">
                <span className="text-xs font-medium uppercase tracking-wider text-white/75">
                  Next Up
                </span>
                <Timer size={16} className="text-white/80" />
              </div>

              {loading ? (
                <div className="mt-3 space-y-2">
                  <div className="h-6 w-36 rounded bg-white/20 animate-pulse" />
                  <div className="h-4 w-24 rounded bg-white/15 animate-pulse" />
                </div>
              ) : nextExam ? (
                <div className="mt-2 space-y-2">
                  <p className="text-xl font-bold truncate">
                    {nextExam.subject}
                  </p>
                  <div className="flex items-center justify-between gap-2 text-xs text-white/85">
                    <span>
                      {getDateParts(nextExam.date).full} •{" "}
                      {formatTime12h(nextExam.time)}
                    </span>
                  </div>
                  <div className="pt-2 border-t border-white/15">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-white text-slate-900 px-3 py-1 text-xs font-bold">
                      {getCountdownBadge(nextExam.daysUntil).label}
                    </span>
                  </div>
                </div>
              ) : (
                <div className="mt-2 space-y-1">
                  <p className="text-lg font-bold">All Clear</p>
                  <p className="text-xs text-white/80">
                    No upcoming exams scheduled right now.
                  </p>
                </div>
              )}
            </div>
          </div>
        </section>
      </Reveal>

      {/* ================= KPI STRIP ================= */}
      <Reveal delay={0.05}>
        <section className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
          {loading ? (
            Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="card p-3.5 sm:p-6 space-y-3 sm:space-y-4">
                <div className="flex items-center justify-between">
                  <Skeleton className="h-8 w-8 sm:h-10 sm:w-10 rounded-xl sm:rounded-2xl" />
                  <Skeleton className="h-4 w-12 sm:h-5 sm:w-16 rounded-full" />
                </div>
                <Skeleton className="h-7 w-14 sm:h-8 sm:w-16" />
                <Skeleton className="h-3.5 w-2/3 sm:h-4" />
              </div>
            ))
          ) : (
            <>
              <KpiCard
                icon={GraduationCap}
                iconBg="bg-indigo-500/10 text-indigo-500"
                badge="Scheduled"
                badgeTone="indigo"
                value={upcomingExams.length}
                label="Upcoming Exams"
                sub={`${enrichedExams.length} total logged`}
              />
              <KpiCard
                icon={AlertCircle}
                iconBg="bg-amber-500/10 text-amber-500"
                badge={thisWeekExams.length > 0 ? "Focus" : "Clear"}
                badgeTone={thisWeekExams.length > 0 ? "amber" : "emerald"}
                value={thisWeekExams.length}
                label="Within 7 Days"
                sub={
                  thisWeekExams.length > 0
                    ? "Prioritize revision this week"
                    : "No exams in the next 7 days"
                }
              />
              <KpiCard
                icon={CalendarClock}
                iconBg="bg-cyan-500/10 text-cyan-500"
                badge={
                  nextExam
                    ? getCountdownBadge(nextExam.daysUntil).label
                    : "None"
                }
                badgeTone={
                  nextExam && nextExam.daysUntil <= 2 ? "rose" : "indigo"
                }
                value={
                  nextExam && nextExam.daysUntil !== null
                    ? `${nextExam.daysUntil}d`
                    : "—"
                }
                label="Next Countdown"
                sub={nextExam ? nextExam.subject : "Add an exam below"}
              />
              <KpiCard
                icon={CheckCircle2}
                iconBg="bg-emerald-500/10 text-emerald-500"
                badge="Done"
                badgeTone="emerald"
                value={pastExams.length}
                label="Completed"
                sub="Past assessments archived"
              />
            </>
          )}
        </section>
      </Reveal>

      {/* ================= ADD EXAM FORM ================= */}
      <Reveal delay={0.1}>
        <form onSubmit={handleAdd} className="card p-4 sm:p-9 space-y-4 sm:space-y-6">
          <div className="flex items-center gap-3">
            <div className="h-9 w-9 sm:h-11 sm:w-11 rounded-xl sm:rounded-2xl bg-[var(--primary)]/10 text-[var(--primary)] flex items-center justify-center">
              <Plus size={20} />
            </div>
            <div>
              <h2 className="text-lg sm:text-xl font-semibold tracking-tight text-[var(--text)]">
                Schedule New Exam
              </h2>
              <p className="text-xs sm:text-sm text-[var(--muted)]">
                Add exam date, time, category, and optional room or syllabus notes
              </p>
            </div>
          </div>

          {/* Exam Type Pills */}
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-[var(--muted)] mr-1">
              Type:
            </span>
            {EXAM_TYPES.map((t) => {
              const active = type === t;
              return (
                <button
                  key={t}
                  type="button"
                  onClick={() => setType(t)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-semibold border transition cursor-pointer ${
                    active
                      ? "bg-[var(--primary)] text-white border-[var(--primary)] shadow-sm"
                      : "bg-[var(--surface-muted)]/70 text-[var(--muted)] border-[var(--border)] hover:text-[var(--text)] hover:border-[var(--primary)]/40"
                  }`}
                >
                  {t}
                </button>
              );
            })}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
            {/* Subject */}
            <div className="md:col-span-4 space-y-1.5">
              <label className="text-xs font-semibold uppercase tracking-wider text-[var(--muted)]">
                Subject
              </label>
              <div className="relative">
                <BookOpen
                  size={17}
                  className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[var(--muted)]"
                />
                <input
                  type="text"
                  placeholder="e.g. Operating Systems"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  className="w-full pl-11 pr-4 py-3 rounded-xl bg-[var(--surface-muted)]/60 border border-[var(--border)] text-[var(--text)] placeholder:text-[var(--muted)]/60 focus:outline-none focus:ring-2 focus:ring-[var(--primary)]/40 focus:border-[var(--primary)] transition"
                />
              </div>
            </div>

            {/* Date */}
            <div className="md:col-span-3 space-y-1.5">
              <label className="text-xs font-semibold uppercase tracking-wider text-[var(--muted)]">
                Date
              </label>
              <div className="relative">
                <Calendar
                  size={17}
                  className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[var(--muted)]"
                />
                <input
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full pl-11 pr-4 py-3 rounded-xl bg-[var(--surface-muted)]/60 border border-[var(--border)] text-[var(--text)] focus:outline-none focus:ring-2 focus:ring-[var(--primary)]/40 focus:border-[var(--primary)] transition"
                />
              </div>
            </div>

            {/* Time */}
            <div className="md:col-span-2 space-y-1.5">
              <label className="text-xs font-semibold uppercase tracking-wider text-[var(--muted)]">
                Time
              </label>
              <div className="relative">
                <Clock
                  size={17}
                  className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[var(--muted)]"
                />
                <input
                  type="time"
                  value={time}
                  onChange={(e) => setTime(e.target.value)}
                  className="w-full pl-11 pr-3 py-3 rounded-xl bg-[var(--surface-muted)]/60 border border-[var(--border)] text-[var(--text)] focus:outline-none focus:ring-2 focus:ring-[var(--primary)]/40 focus:border-[var(--primary)] transition"
                />
              </div>
            </div>

            {/* Notes / Room */}
            <div className="md:col-span-3 space-y-1.5">
              <label className="text-xs font-semibold uppercase tracking-wider text-[var(--muted)]">
                Room / Notes (Optional)
              </label>
              <div className="relative">
                <FileText
                  size={17}
                  className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[var(--muted)]"
                />
                <input
                  type="text"
                  placeholder="e.g. Hall B • Ch 1-4"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="w-full pl-11 pr-4 py-3 rounded-xl bg-[var(--surface-muted)]/60 border border-[var(--border)] text-[var(--text)] placeholder:text-[var(--muted)]/60 focus:outline-none focus:ring-2 focus:ring-[var(--primary)]/40 focus:border-[var(--primary)] transition"
                />
              </div>
            </div>
          </div>

          <div className="flex justify-end pt-1">
            <motion.button
              whileHover={{ scale: 1.01 }}
              whileTap={{ scale: 0.98 }}
              disabled={submitting}
              type="submit"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-3 rounded-xl bg-gradient-to-r from-[var(--primary)] to-[var(--secondary)] text-white font-semibold shadow-lg shadow-indigo-500/25 hover:opacity-95 disabled:opacity-60 transition cursor-pointer"
            >
              {submitting ? (
                <>
                  <Loader2 size={18} className="animate-spin" />
                  Adding...
                </>
              ) : (
                <>
                  <Plus size={18} />
                  Add Exam
                </>
              )}
            </motion.button>
          </div>
        </form>
      </Reveal>

      {/* ================= EXAM TIMELINE LIST ================= */}
      <Reveal delay={0.16}>
        <section className="card p-6 sm:p-8 space-y-6">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-2xl bg-[var(--secondary)]/10 text-[var(--secondary)] flex items-center justify-center">
                <GraduationCap size={20} />
              </div>
              <div>
                <h2 className="text-xl font-semibold text-[var(--text)]">
                  Exam Timeline
                </h2>
                <p className="text-xs text-[var(--muted)]">
                  {filteredExams.length}{" "}
                  {filteredExams.length === 1 ? "exam" : "exams"} shown
                </p>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row sm:flex-wrap sm:items-center gap-3 w-full lg:w-auto">
              {/* Search */}
              <div className="relative w-full sm:w-auto sm:flex-initial sm:min-w-[210px]">
                <Search
                  size={15}
                  className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--muted)]"
                />
                <input
                  type="text"
                  placeholder="Search subject or notes..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-9 pr-3.5 py-2 rounded-xl text-sm bg-[var(--surface-muted)]/70 border border-[var(--border)] text-[var(--text)] placeholder:text-[var(--muted)]/70 focus:outline-none focus:ring-2 focus:ring-[var(--primary)]/40 transition"
                />
              </div>

              {/* Filter Tabs */}
              <div className="grid grid-cols-4 sm:inline-flex w-full sm:w-auto rounded-xl p-1 bg-[var(--surface-muted)] border border-[var(--border)]">
                {[
                  { id: "upcoming", label: "Upcoming" },
                  { id: "week", label: "This Week" },
                  { id: "past", label: "Past" },
                  { id: "all", label: "All" },
                ].map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setTab(item.id)}
                    className={`px-3 py-1 rounded-lg text-xs font-semibold transition cursor-pointer ${
                      tab === item.id
                        ? "bg-[var(--surface)] text-[var(--text)] shadow-sm"
                        : "text-[var(--muted)] hover:text-[var(--text)]"
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {loading ? (
            <div className="space-y-4">
              {Array.from({ length: 3 }).map((_, i) => (
                <Skeleton key={i} className="h-24 w-full rounded-2xl" />
              ))}
            </div>
          ) : enrichedExams.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-[var(--border)] bg-[var(--surface-muted)]/40 p-12 text-center space-y-2">
              <div className="mx-auto h-12 w-12 rounded-2xl bg-[var(--primary)]/10 text-[var(--primary)] flex items-center justify-center mb-2">
                <GraduationCap size={22} />
              </div>
              <p className="text-base font-semibold text-[var(--text)]">
                No exams scheduled yet
              </p>
              <p className="text-sm text-[var(--muted)] max-w-md mx-auto">
                Stay chill for now — or add your upcoming exam dates above to
                start tracking countdowns.
              </p>
            </div>
          ) : filteredExams.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-[var(--border)] bg-[var(--surface-muted)]/40 p-10 text-center space-y-3">
              <p className="text-sm font-medium text-[var(--text)]">
                No exams match this filter
              </p>
              <button
                type="button"
                onClick={() => {
                  setSearchQuery("");
                  setTab("all");
                }}
                className="text-xs font-semibold text-[var(--primary)] hover:underline"
              >
                Show all exams
              </button>
            </div>
          ) : (
            <div className="space-y-3.5">
              <AnimatePresence initial={false}>
                {filteredExams.map((exam) => {
                  const dateParts = getDateParts(exam.date);
                  const countdown = getCountdownBadge(exam.daysUntil);
                  const isUrgent =
                    exam.daysUntil !== null &&
                    exam.daysUntil >= 0 &&
                    exam.daysUntil <= 3;
                  const isPast = exam.daysUntil !== null && exam.daysUntil < 0;

                  const badgeColors = {
                    rose: "bg-rose-500/15 text-rose-600 dark:text-rose-400",
                    amber: "bg-amber-500/15 text-amber-600 dark:text-amber-400",
                    indigo:
                      "bg-indigo-500/12 text-indigo-600 dark:text-indigo-400",
                    emerald:
                      "bg-emerald-500/12 text-emerald-600 dark:text-emerald-400",
                    muted: "bg-[var(--surface-muted)] text-[var(--muted)]",
                  };

                  return (
                    <motion.div
                      key={exam._id}
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.98 }}
                      className={`group flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 sm:p-5 rounded-2xl border border-[var(--border)] bg-[var(--surface-muted)]/35 hover:bg-[var(--surface-muted)]/70 transition ${
                        isPast ? "opacity-75" : ""
                      }`}
                    >
                      <div className="flex items-center gap-4 min-w-0">
                        {/* Calendar Date Tile */}
                        <div
                          className={`h-14 w-14 shrink-0 rounded-2xl flex flex-col items-center justify-center border ${
                            isUrgent
                              ? "bg-gradient-to-br from-[var(--primary)] to-[var(--secondary)] text-white border-transparent shadow-md shadow-indigo-500/20"
                              : "bg-[var(--surface)] text-[var(--text)] border-[var(--border)]"
                          }`}
                        >
                          <span
                            className={`text-[10px] font-bold tracking-wider ${
                              isUrgent ? "text-white/80" : "text-[var(--muted)]"
                            }`}
                          >
                            {dateParts.month}
                          </span>
                          <span className="text-lg font-bold leading-tight tabular-nums">
                            {dateParts.day}
                          </span>
                        </div>

                        {/* Details */}
                        <div className="min-w-0 space-y-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <h3 className="font-semibold text-base text-[var(--text)] truncate">
                              {exam.subject}
                            </h3>
                            <span
                              className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                                badgeColors[countdown.tone]
                              }`}
                            >
                              {countdown.label}
                            </span>
                          </div>

                          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[var(--muted)]">
                            <span className="inline-flex items-center gap-1">
                              <Calendar size={13} />
                              {dateParts.full}
                            </span>
                            <span className="inline-flex items-center gap-1">
                              <Clock size={13} />
                              {formatTime12h(exam.time)}
                            </span>
                            {(exam.description || exam.type) && (
                              <span className="inline-flex items-center gap-1 text-[var(--text)]/80 font-medium">
                                • {exam.description || exam.type}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>

                      {/* Inline Confirm Delete */}
                      <div className="flex items-center justify-end gap-2 shrink-0">
                        {confirmDeleteId === exam._id ? (
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              disabled={deletingId === exam._id}
                              onClick={() => deleteExam(exam._id)}
                              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-rose-500 text-white text-xs font-semibold hover:bg-rose-600 disabled:opacity-60 transition cursor-pointer"
                            >
                              {deletingId === exam._id ? (
                                <Loader2 size={13} className="animate-spin" />
                              ) : (
                                "Confirm"
                              )}
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(null)}
                              className="px-3 py-1.5 rounded-xl bg-[var(--surface)] border border-[var(--border)] text-xs font-medium text-[var(--muted)] hover:text-[var(--text)] transition cursor-pointer"
                            >
                              Cancel
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(exam._id)}
                            aria-label={`Delete ${exam.subject} exam`}
                            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-rose-500/10 text-rose-500 hover:bg-rose-500/20 text-xs font-semibold transition cursor-pointer"
                          >
                            <Trash2 size={14} />
                            <span>Delete</span>
                          </button>
                        )}
                      </div>
                    </motion.div>
                  );
                })}
              </AnimatePresence>
            </div>
          )}
        </section>
      </Reveal>
    </div>
  );
}

/* ================= KPI CARD COMPONENT ================= */

function KpiCard({
  icon: Icon,
  iconBg,
  badge,
  badgeTone = "indigo",
  value,
  label,
  sub,
}) {
  const badgeClasses = {
    emerald: "bg-emerald-500/12 text-emerald-600 dark:text-emerald-400",
    amber: "bg-amber-500/12 text-amber-600 dark:text-amber-400",
    rose: "bg-rose-500/12 text-rose-600 dark:text-rose-400",
    indigo: "bg-indigo-500/12 text-indigo-600 dark:text-indigo-400",
  };

  return (
    <div className="card card-glow p-3.5 sm:p-6 space-y-2.5 sm:space-y-4 transition">
      <div className="flex items-center justify-between gap-1.5 sm:gap-2">
        <div
          className={`h-8 w-8 sm:h-10 sm:w-10 rounded-xl sm:rounded-2xl flex items-center justify-center ${iconBg}`}
        >
          <Icon size={17} />
        </div>
        <span
          className={`rounded-full px-2 sm:px-2.5 py-0.5 text-[10px] sm:text-xs font-semibold ${
            badgeClasses[badgeTone] || badgeClasses.indigo
          }`}
        >
          {badge}
        </span>
      </div>

      <div>
        <div className="text-2xl sm:text-3xl font-bold tracking-tight text-[var(--text)] tabular-nums">
          {value}
        </div>
        <div className="text-xs sm:text-sm font-medium text-[var(--text)] mt-0.5 truncate">
          {label}
        </div>
        <div className="text-[11px] sm:text-xs text-[var(--muted)] mt-0.5 sm:mt-1 truncate">{sub}</div>
      </div>
    </div>
  );
}
