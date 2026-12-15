"use client";

import { useEffect, useState, useMemo, useRef } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import toast from "react-hot-toast";
import {
  BarChart3,
  BookOpen,
  Calendar,
  CheckCircle2,
  XCircle,
  Sparkles,
  TrendingUp,
  AlertTriangle,
  ShieldCheck,
  Search,
  Filter,
  Plus,
  Loader2,
  Clock,
  Target,
  PieChart as PieIcon,
} from "lucide-react";

import { useAuth } from "../../context/AuthContext";
import AttendanceChart from "../../components/AttendanceChart";
import AttendanceDonutChart from "../../components/AttendanceDonutChart";
import Skeleton from "../../components/ui/Skeleton";
import Reveal from "../../components/ui/Reveal";

const API = process.env.NEXT_PUBLIC_API_URL;

function getTodayISO() {
  const now = new Date();
  const offset = now.getTimezoneOffset();
  const local = new Date(now.getTime() - offset * 60 * 1000);
  return local.toISOString().split("T")[0];
}

function formatDateDisplay(dateStr) {
  if (!dateStr) return "—";
  const parsed = new Date(`${dateStr}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return dateStr;
  return parsed.toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function getSubjectInsight(present, total) {
  if (!total) {
    return {
      text: "No classes logged yet",
      tone: "neutral",
    };
  }
  const pct = (present / total) * 100;
  if (pct >= 75) {
    const canSkip = Math.floor((present - 0.75 * total) / 0.75);
    if (canSkip <= 0) {
      return {
        text: "Right on the 75% line — attend next class",
        tone: "safe",
      };
    }
    return {
      text: `Safe buffer: can skip ${canSkip} ${canSkip === 1 ? "class" : "classes"}`,
      tone: "safe",
    };
  }
  const need = Math.ceil((0.75 * total - present) / 0.25);
  return {
    text: `Attend next ${need} ${need === 1 ? "class" : "classes"} to reach 75%`,
    tone: "warn",
  };
}

export default function AttendancePage() {
  const { user, token: contextToken } = useAuth();
  const router = useRouter();
  const formRef = useRef(null);

  const token =
    contextToken ||
    (typeof window !== "undefined" ? localStorage.getItem("token") : null);

  const [records, setRecords] = useState([]);
  const [summary, setSummary] = useState([]);
  const [loadingRecords, setLoadingRecords] = useState(true);
  const [loadingSummary, setLoadingSummary] = useState(true);

  // Form state
  const [subject, setSubject] = useState("");
  const [date, setDate] = useState(getTodayISO);
  const [status, setStatus] = useState("present");
  const [submitting, setSubmitting] = useState(false);

  // Filter state
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [subjectFilter, setSubjectFilter] = useState("all");

  // Auth guard
  useEffect(() => {
    if (!user && !token) {
      router.push("/login");
    }
  }, [user, token, router]);

  // =========================
  // FETCH RECORDS
  // =========================
  const fetchRecords = async () => {
    if (!token) return;
    try {
      const res = await fetch(`${API}/api/attendance`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      setRecords(Array.isArray(data) ? data : []);
    } catch {
      toast.error("Failed to load attendance records");
      setRecords([]);
    } finally {
      setLoadingRecords(false);
    }
  };

  // =========================
  // FETCH SUMMARY
  // =========================
  const fetchSummary = async () => {
    if (!token) return;
    try {
      const res = await fetch(`${API}/api/attendance/summary`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      setSummary(Array.isArray(data) ? data : []);
    } catch {
      toast.error("Failed to load summary");
      setSummary([]);
    } finally {
      setLoadingSummary(false);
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

    const trimmedSubject = subject.trim();
    if (!trimmedSubject || !date) {
      toast.error("Please enter a subject and date");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch(`${API}/api/attendance`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          subject: trimmedSubject,
          date,
          status,
        }),
      });

      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        toast.error(data.message || "Failed to add attendance");
        return;
      }

      setSubject("");
      setStatus("present");
      toast.success(
        `Marked ${status === "present" ? "Present" : "Absent"} for ${trimmedSubject}`
      );
      fetchRecords();
      fetchSummary();
    } catch {
      toast.error("Network error while adding attendance");
    } finally {
      setSubmitting(false);
    }
  };

  const quickSelectSubject = (subj) => {
    setSubject(subj);
    formRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
  };

  // =========================
  // DERIVED METRICS
  // =========================
  const safeSummary = useMemo(
    () => (Array.isArray(summary) ? summary : []),
    [summary]
  );
  const safeRecords = useMemo(
    () => (Array.isArray(records) ? records : []),
    [records]
  );

  const stats = useMemo(() => {
    const totalClasses = safeSummary.reduce(
      (acc, s) => acc + Number(s.total || 0),
      0
    );
    const totalPresent = safeSummary.reduce(
      (acc, s) => acc + Number(s.present || 0),
      0
    );
    const overallPct =
      totalClasses > 0 ? Math.round((totalPresent / totalClasses) * 100) : 0;

    const healthySubjects = safeSummary.filter(
      (s) => Number(s.percentage || 0) >= 75
    ).length;
    const atRiskSubjects = safeSummary.length - healthySubjects;

    const overallInsight = getSubjectInsight(totalPresent, totalClasses);

    return {
      totalClasses,
      totalPresent,
      totalAbsent: totalClasses - totalPresent,
      overallPct,
      healthySubjects,
      atRiskSubjects,
      overallInsight,
      isHealthy: totalClasses === 0 || overallPct >= 75,
    };
  }, [safeSummary]);

  const subjectNames = useMemo(
    () => safeSummary.map((s) => s.subject).filter(Boolean),
    [safeSummary]
  );

  const filteredRecords = useMemo(() => {
    return safeRecords.filter((r) => {
      const matchesSearch =
        !searchQuery.trim() ||
        r.subject?.toLowerCase().includes(searchQuery.trim().toLowerCase()) ||
        r.date?.includes(searchQuery.trim());
      const matchesStatus =
        statusFilter === "all" || r.status === statusFilter;
      const matchesSubject =
        subjectFilter === "all" || r.subject === subjectFilter;
      return matchesSearch && matchesStatus && matchesSubject;
    });
  }, [safeRecords, searchQuery, statusFilter, subjectFilter]);

  if (!user) return null;

  const isLoading = loadingRecords || loadingSummary;

  return (
    <div className="space-y-4 sm:space-y-10 pb-2 sm:pb-10">
      {/* ================= HERO BANNER ================= */}
      <Reveal>
        <section className="relative overflow-hidden rounded-2xl sm:rounded-[2.25rem] border border-white/20 bg-gradient-to-br from-[var(--primary)] via-[var(--secondary)] to-[var(--accent)] text-white p-3.5 sm:p-8 lg:p-10 shadow-2xl shadow-indigo-500/15">
          {/* Decorative Ambient Orbs & Dot Grid */}
          <div className="pointer-events-none absolute -top-24 -right-20 h-72 w-72 rounded-full bg-white/15 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-24 left-1/3 h-64 w-64 rounded-full bg-cyan-300/20 blur-3xl" />
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(rgba(255,255,255,0.14)_1px,transparent_1px)] [background-size:20px_20px] opacity-35" />

          <div className="relative flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3 sm:gap-8">
            <div className="space-y-2 sm:space-y-4 max-w-2xl">
              <div className="inline-flex items-center gap-1.5 sm:gap-2 rounded-full bg-white/15 backdrop-blur-md border border-white/20 px-2.5 py-0.5 sm:px-3 sm:py-1 text-[11px] sm:text-xs font-medium tracking-wide">
                <Sparkles size={12} />
                <span>Attendance &amp; Analytics</span>
              </div>

              <div className="space-y-0.5 sm:space-y-2">
                <h1 className="text-xl sm:text-4xl font-bold tracking-tight">
                  Stay Ahead of Your 75% Goal
                </h1>
                <p className="text-white/85 text-xs sm:text-base max-w-xl leading-relaxed">
                  Log daily classes in seconds, monitor subject-wise momentum,
                  and know exactly how many classes you can skip or need to
                  attend.
                </p>
              </div>
            </div>

            {/* Glassmorphic Overall Standing Card */}
            <div className="shrink-0 rounded-xl sm:rounded-2xl bg-white/15 backdrop-blur-xl border border-white/25 p-3.5 sm:p-6 w-full lg:w-auto lg:min-w-[240px] shadow-xl">
              <div className="flex items-center justify-between gap-3 sm:gap-4">
                <div>
                  <p className="text-[11px] sm:text-xs font-medium uppercase tracking-wider text-white/75">
                    Overall Standing
                  </p>
                  <div className="mt-0.5 sm:mt-1 flex items-baseline gap-2">
                    <span className="text-3xl sm:text-4xl font-bold tabular-nums">
                      {isLoading ? "—" : `${stats.overallPct}%`}
                    </span>
                    <span className="text-xs text-white/80 tabular-nums">
                      ({stats.totalPresent}/{stats.totalClasses})
                    </span>
                  </div>
                </div>
                <div
                  className={`h-10 w-10 sm:h-12 sm:w-12 rounded-xl sm:rounded-2xl flex items-center justify-center ${
                    stats.isHealthy
                      ? "bg-emerald-400/25 text-emerald-100"
                      : "bg-amber-400/25 text-amber-100"
                  }`}
                >
                  {stats.isHealthy ? (
                    <ShieldCheck size={22} />
                  ) : (
                    <AlertTriangle size={22} />
                  )}
                </div>
              </div>

              <div className="mt-2.5 sm:mt-4 pt-2 sm:pt-3 border-t border-white/15 flex items-center justify-between gap-2 text-[11px] sm:text-xs text-white/90">
                <span className="truncate">{stats.overallInsight.text}</span>
              </div>
            </div>
          </div>
        </section>
      </Reveal>

      {/* ================= KPI OVERVIEW ================= */}
      <Reveal delay={0.05}>
        <section className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
          {isLoading ? (
            Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="card p-3.5 sm:p-6 space-y-3 sm:space-y-4">
                <div className="flex items-center justify-between">
                  <Skeleton className="h-8 w-8 sm:h-10 sm:w-10 rounded-xl sm:rounded-2xl" />
                  <Skeleton className="h-4 w-12 sm:h-5 sm:w-16 rounded-full" />
                </div>
                <Skeleton className="h-7 w-16 sm:h-8 sm:w-20" />
                <Skeleton className="h-3.5 w-2/3 sm:h-4" />
              </div>
            ))
          ) : (
            <>
              <KpiCard
                icon={TrendingUp}
                iconBg="bg-indigo-500/10 text-indigo-500"
                badge={stats.isHealthy ? "On Track" : "At Risk"}
                badgeTone={stats.isHealthy ? "emerald" : "amber"}
                value={`${stats.overallPct}%`}
                label="Overall Attendance"
                sub={`${stats.totalPresent} present of ${stats.totalClasses} classes`}
              />
              <KpiCard
                icon={CheckCircle2}
                iconBg="bg-emerald-500/10 text-emerald-500"
                badge="Attended"
                badgeTone="emerald"
                value={stats.totalPresent}
                label="Classes Attended"
                sub={`${stats.totalAbsent} missed so far`}
              />
              <KpiCard
                icon={BookOpen}
                iconBg="bg-violet-500/10 text-violet-500"
                badge={`${safeSummary.length} Total`}
                badgeTone="indigo"
                value={stats.healthySubjects}
                label="Subjects ≥ 75%"
                sub={
                  stats.atRiskSubjects > 0
                    ? `${stats.atRiskSubjects} need attention`
                    : "All subjects healthy"
                }
              />
              <KpiCard
                icon={Target}
                iconBg="bg-cyan-500/10 text-cyan-500"
                badge="Target 75%"
                badgeTone={stats.isHealthy ? "emerald" : "amber"}
                value={stats.isHealthy ? "Safe" : "Recover"}
                label="Threshold Status"
                sub={stats.overallInsight.text}
              />
            </>
          )}
        </section>
      </Reveal>

      {/* ================= MARK ATTENDANCE FORM ================= */}
      <Reveal delay={0.1}>
        <form
          ref={formRef}
          onSubmit={handleAdd}
          className="card p-4 sm:p-9 space-y-4 sm:space-y-6"
        >
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 sm:gap-4">
            <div className="flex items-center gap-3">
              <div className="h-9 w-9 sm:h-11 sm:w-11 rounded-xl sm:rounded-2xl bg-[var(--primary)]/10 text-[var(--primary)] flex items-center justify-center">
                <Plus size={20} />
              </div>
              <div>
                <h2 className="text-lg sm:text-xl font-semibold tracking-tight text-[var(--text)]">
                  Mark Attendance
                </h2>
                <p className="text-xs sm:text-sm text-[var(--muted)]">
                  Record a class session in one click
                </p>
              </div>
            </div>

            {date !== getTodayISO() && (
              <button
                type="button"
                onClick={() => setDate(getTodayISO())}
                className="self-start sm:self-auto text-xs font-medium px-3 py-1.5 rounded-full border border-[var(--border)] bg-[var(--surface-muted)] text-[var(--muted)] hover:text-[var(--text)] transition"
              >
                Reset to Today
              </button>
            )}
          </div>

          {/* Quick Subject Chips */}
          {subjectNames.length > 0 && (
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-medium text-[var(--muted)] mr-1">
                Quick pick:
              </span>
              {subjectNames.map((name) => {
                const active = subject.trim().toLowerCase() === name.toLowerCase();
                return (
                  <button
                    key={name}
                    type="button"
                    onClick={() => setSubject(name)}
                    className={`px-3 py-1 rounded-full text-xs font-medium border transition ${
                      active
                        ? "bg-[var(--primary)] text-white border-[var(--primary)] shadow-sm"
                        : "bg-[var(--surface-muted)]/70 text-[var(--muted)] border-[var(--border)] hover:text-[var(--text)] hover:border-[var(--primary)]/40"
                    }`}
                  >
                    {name}
                  </button>
                );
              })}
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-end">
            {/* Subject Input */}
            <div className="md:col-span-5 space-y-1.5">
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
                  placeholder="e.g. Data Structures"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  className="w-full pl-11 pr-4 py-3 rounded-xl bg-[var(--surface-muted)]/60 border border-[var(--border)] text-[var(--text)] placeholder:text-[var(--muted)]/60 focus:outline-none focus:ring-2 focus:ring-[var(--primary)]/40 focus:border-[var(--primary)] transition"
                />
              </div>
            </div>

            {/* Date Input */}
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

            {/* Segmented Status Toggle */}
            <div className="md:col-span-4 space-y-1.5">
              <label className="text-xs font-semibold uppercase tracking-wider text-[var(--muted)]">
                Status
              </label>
              <div className="grid grid-cols-2 gap-2 p-1 rounded-xl bg-[var(--surface-muted)] border border-[var(--border)]">
                <button
                  type="button"
                  onClick={() => setStatus("present")}
                  className={`flex items-center justify-center gap-2 py-2.5 rounded-lg text-sm font-semibold transition ${
                    status === "present"
                      ? "bg-emerald-500 text-white shadow-md shadow-emerald-500/20"
                      : "text-[var(--muted)] hover:text-[var(--text)]"
                  }`}
                >
                  <CheckCircle2 size={16} />
                  Present
                </button>
                <button
                  type="button"
                  onClick={() => setStatus("absent")}
                  className={`flex items-center justify-center gap-2 py-2.5 rounded-lg text-sm font-semibold transition ${
                    status === "absent"
                      ? "bg-rose-500 text-white shadow-md shadow-rose-500/20"
                      : "text-[var(--muted)] hover:text-[var(--text)]"
                  }`}
                >
                  <XCircle size={16} />
                  Absent
                </button>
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
                  Saving...
                </>
              ) : (
                <>
                  <Plus size={18} />
                  Save Attendance
                </>
              )}
            </motion.button>
          </div>
        </form>
      </Reveal>

      {/* ================= ANALYTICS CHARTS ================= */}
      <Reveal delay={0.14}>
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 card p-6 sm:p-7 space-y-5">
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-2xl bg-[var(--primary)]/10 text-[var(--primary)] flex items-center justify-center">
                  <BarChart3 size={19} />
                </div>
                <div>
                  <h2 className="text-lg font-semibold text-[var(--text)]">
                    Subject Performance
                  </h2>
                  <p className="text-xs text-[var(--muted)]">
                    Dashed line marks the 75% minimum requirement
                  </p>
                </div>
              </div>
            </div>
            {loadingSummary ? (
              <Skeleton className="h-72 w-full rounded-2xl" />
            ) : (
              <AttendanceChart data={safeSummary} />
            )}
          </div>

          <div className="lg:col-span-5 card p-6 sm:p-7 space-y-5">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-2xl bg-[var(--secondary)]/10 text-[var(--secondary)] flex items-center justify-center">
                <PieIcon size={19} />
              </div>
              <div>
                <h2 className="text-lg font-semibold text-[var(--text)]">
                  Subject Breakdown
                </h2>
                <p className="text-xs text-[var(--muted)]">
                  Average attendance across all courses
                </p>
              </div>
            </div>
            {loadingSummary ? (
              <Skeleton className="h-64 w-full rounded-2xl" />
            ) : (
              <AttendanceDonutChart data={safeSummary} />
            )}
          </div>
        </section>
      </Reveal>

      {/* ================= SUBJECT-WISE CARDS ================= */}
      <Reveal delay={0.18}>
        <section className="space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
            <div>
              <h2 className="text-xl font-semibold tracking-tight text-[var(--text)]">
                Subject-Wise Breakdown
              </h2>
              <p className="text-sm text-[var(--muted)]">
                Click any subject to quickly log a new session
              </p>
            </div>
            <span className="text-xs font-medium text-[var(--muted)]">
              {safeSummary.length}{" "}
              {safeSummary.length === 1 ? "subject" : "subjects"} tracked
            </span>
          </div>

          {loadingSummary ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {Array.from({ length: 3 }).map((_, i) => (
                <div key={i} className="card p-6 space-y-4">
                  <Skeleton className="h-5 w-1/2" />
                  <Skeleton className="h-8 w-1/3" />
                  <Skeleton className="h-2.5 w-full rounded-full" />
                  <Skeleton className="h-4 w-3/4" />
                </div>
              ))}
            </div>
          ) : safeSummary.length === 0 ? (
            <div className="card p-12 text-center space-y-3">
              <div className="mx-auto h-12 w-12 rounded-2xl bg-[var(--primary)]/10 text-[var(--primary)] flex items-center justify-center">
                <BookOpen size={22} />
              </div>
              <p className="text-base font-semibold text-[var(--text)]">
                No subjects tracked yet
              </p>
              <p className="text-sm text-[var(--muted)] max-w-md mx-auto">
                Use the Mark Attendance form above to log your first class and
                unlock subject-level insights.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {safeSummary.map((s, idx) => {
                const pct = Number(s.percentage || 0);
                const healthy = pct >= 75;
                const insight = getSubjectInsight(
                  Number(s.present || 0),
                  Number(s.total || 0)
                );

                return (
                  <motion.button
                    key={s.subject || idx}
                    type="button"
                    onClick={() => quickSelectSubject(s.subject)}
                    whileHover={{ y: -3 }}
                    transition={{ duration: 0.2 }}
                    className="card card-glow p-6 text-left space-y-4 transition cursor-pointer group"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <h3 className="font-semibold text-base text-[var(--text)] truncate group-hover:text-[var(--primary)] transition">
                          {s.subject}
                        </h3>
                        <p className="text-xs text-[var(--muted)] mt-0.5 tabular-nums">
                          {s.present} present · {s.total - s.present} absent ·{" "}
                          {s.total} total
                        </p>
                      </div>

                      <span
                        className={`shrink-0 inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold ${
                          healthy
                            ? "bg-emerald-500/12 text-emerald-600 dark:text-emerald-400"
                            : "bg-amber-500/12 text-amber-600 dark:text-amber-400"
                        }`}
                      >
                        {healthy ? "On Track" : "Low"}
                      </span>
                    </div>

                    <div className="flex items-baseline justify-between">
                      <span className="text-3xl font-bold tracking-tight text-[var(--text)] tabular-nums">
                        {pct}%
                      </span>
                      <span className="text-xs text-[var(--muted)]">
                        Target: 75%
                      </span>
                    </div>

                    {/* Progress Bar with 75% Threshold Marker */}
                    <div className="relative h-2.5 w-full rounded-full bg-[var(--surface-muted)] overflow-visible">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${Math.min(100, Math.max(0, pct))}%` }}
                        transition={{ duration: 0.6, ease: "easeOut" }}
                        className={`h-full rounded-full ${
                          healthy
                            ? "bg-gradient-to-r from-[var(--primary)] to-[var(--accent)]"
                            : "bg-gradient-to-r from-amber-500 to-rose-500"
                        }`}
                      />
                      <span
                        title="75% Threshold"
                        className="absolute top-1/2 -translate-y-1/2 left-[75%] h-4 w-0.5 bg-[var(--text)]/40 rounded-full"
                      />
                    </div>

                    <p
                      className={`text-xs font-medium ${
                        insight.tone === "safe"
                          ? "text-emerald-600 dark:text-emerald-400"
                          : "text-amber-600 dark:text-amber-400"
                      }`}
                    >
                      {insight.text}
                    </p>
                  </motion.button>
                );
              })}
            </div>
          )}
        </section>
      </Reveal>

      {/* ================= ATTENDANCE HISTORY ================= */}
      <Reveal delay={0.22}>
        <section className="card p-6 sm:p-8 space-y-6">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-2xl bg-[var(--accent)]/10 text-[var(--accent)] flex items-center justify-center">
                <Clock size={19} />
              </div>
              <div>
                <h2 className="text-xl font-semibold text-[var(--text)]">
                  Attendance History
                </h2>
                <p className="text-xs text-[var(--muted)]">
                  {filteredRecords.length} of {safeRecords.length}{" "}
                  {safeRecords.length === 1 ? "record" : "records"} shown
                </p>
              </div>
            </div>

            {/* Search & Filters */}
            <div className="flex flex-col sm:flex-row sm:flex-wrap sm:items-center gap-3 w-full lg:w-auto">
              <div className="relative w-full sm:w-auto sm:flex-initial sm:min-w-[200px]">
                <Search
                  size={15}
                  className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--muted)]"
                />
                <input
                  type="text"
                  placeholder="Search subject or date..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-9 pr-3.5 py-2 rounded-xl text-sm bg-[var(--surface-muted)]/70 border border-[var(--border)] text-[var(--text)] placeholder:text-[var(--muted)]/70 focus:outline-none focus:ring-2 focus:ring-[var(--primary)]/40 transition"
                />
              </div>

              {subjectNames.length > 0 && (
                <div className="relative w-full sm:w-auto">
                  <Filter
                    size={14}
                    className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[var(--muted)]"
                  />
                  <select
                    value={subjectFilter}
                    onChange={(e) => setSubjectFilter(e.target.value)}
                    className="w-full sm:w-auto pl-8 pr-7 py-2 rounded-xl text-sm bg-[var(--surface-muted)]/70 border border-[var(--border)] text-[var(--text)] focus:outline-none focus:ring-2 focus:ring-[var(--primary)]/40 transition"
                  >
                    <option value="all">All Subjects</option>
                    {subjectNames.map((name) => (
                      <option key={name} value={name}>
                        {name}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div className="grid grid-cols-3 sm:inline-flex w-full sm:w-auto rounded-xl p-1 bg-[var(--surface-muted)] border border-[var(--border)]">
                {["all", "present", "absent"].map((val) => (
                  <button
                    key={val}
                    type="button"
                    onClick={() => setStatusFilter(val)}
                    className={`px-3 py-1 rounded-lg text-xs font-semibold capitalize transition ${
                      statusFilter === val
                        ? "bg-[var(--surface)] text-[var(--text)] shadow-sm"
                        : "text-[var(--muted)] hover:text-[var(--text)]"
                    }`}
                  >
                    {val}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {loadingRecords ? (
            <div className="space-y-3">
              {Array.from({ length: 4 }).map((_, i) => (
                <Skeleton key={i} className="h-16 w-full rounded-2xl" />
              ))}
            </div>
          ) : safeRecords.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-[var(--border)] bg-[var(--surface-muted)]/40 p-10 text-center space-y-2">
              <p className="text-sm font-medium text-[var(--text)]">
                No attendance records yet
              </p>
              <p className="text-xs text-[var(--muted)]">
                Your logged classes will appear here in chronological order.
              </p>
            </div>
          ) : filteredRecords.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-[var(--border)] bg-[var(--surface-muted)]/40 p-10 text-center space-y-3">
              <p className="text-sm font-medium text-[var(--text)]">
                No matching records found
              </p>
              <button
                type="button"
                onClick={() => {
                  setSearchQuery("");
                  setStatusFilter("all");
                  setSubjectFilter("all");
                }}
                className="text-xs font-semibold text-[var(--primary)] hover:underline"
              >
                Clear all filters
              </button>
            </div>
          ) : (
            <div className="space-y-2.5 max-h-[460px] overflow-y-auto pr-1">
              <AnimatePresence initial={false}>
                {filteredRecords.map((r) => {
                  const isPresent = r.status === "present";
                  return (
                    <motion.div
                      key={r._id || `${r.subject}-${r.date}`}
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0 }}
                      className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-5 py-4 rounded-2xl border border-[var(--border)] bg-[var(--surface-muted)]/40 hover:bg-[var(--surface-muted)]/80 transition"
                    >
                      <div className="flex items-center gap-3.5 min-w-0">
                        <div
                          className={`h-9 w-9 shrink-0 rounded-xl flex items-center justify-center ${
                            isPresent
                              ? "bg-emerald-500/12 text-emerald-500"
                              : "bg-rose-500/12 text-rose-500"
                          }`}
                        >
                          {isPresent ? (
                            <CheckCircle2 size={18} />
                          ) : (
                            <XCircle size={18} />
                          )}
                        </div>
                        <div className="min-w-0">
                          <p className="font-semibold text-sm text-[var(--text)] truncate">
                            {r.subject}
                          </p>
                          <p className="text-xs text-[var(--muted)]">
                            {formatDateDisplay(r.date)}
                          </p>
                        </div>
                      </div>

                      <span
                        className={`self-start sm:self-auto inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold capitalize ${
                          isPresent
                            ? "bg-emerald-500/12 text-emerald-600 dark:text-emerald-400"
                            : "bg-rose-500/12 text-rose-600 dark:text-rose-400"
                        }`}
                      >
                        <span
                          className={`h-1.5 w-1.5 rounded-full ${
                            isPresent ? "bg-emerald-500" : "bg-rose-500"
                          }`}
                        />
                        {r.status}
                      </span>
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
