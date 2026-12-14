"use client";

import { useEffect, useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import toast from "react-hot-toast";
import {
  ClipboardList,
  BookOpen,
  Calendar,
  FileText,
  Sparkles,
  Plus,
  Trash2,
  Search,
  Filter,
  CheckCircle2,
  Circle,
  AlertTriangle,
  Clock,
  Loader2,
  RotateCcw,
  Check,
} from "lucide-react";

import { useAuth } from "../../context/AuthContext";
import Skeleton from "../../components/ui/Skeleton";
import Reveal from "../../components/ui/Reveal";

const API = process.env.NEXT_PUBLIC_API_URL;
const safeArray = (data) => (Array.isArray(data) ? data : []);

function getDaysUntil(dateStr) {
  if (!dateStr) return null;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const target = new Date(`${dateStr}T00:00:00`);
  if (Number.isNaN(target.getTime())) return null;
  return Math.round((target.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
}

function formatDueDate(dateStr) {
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

function getDeadlineBadge(days, isSubmitted) {
  if (isSubmitted) {
    return { label: "Submitted", tone: "emerald" };
  }
  if (days === null) {
    return { label: "Pending", tone: "indigo" };
  }
  if (days < 0) {
    const overdue = Math.abs(days);
    return {
      label: `Overdue ${overdue}d`,
      tone: "rose",
    };
  }
  if (days === 0) return { label: "Due Today", tone: "rose" };
  if (days === 1) return { label: "Due Tomorrow", tone: "amber" };
  if (days <= 3) return { label: `In ${days} days`, tone: "amber" };
  if (days <= 7) return { label: `In ${days} days`, tone: "indigo" };
  return { label: `In ${days} days`, tone: "emerald" };
}

export default function AssignmentsPage() {
  const { user, token: contextToken } = useAuth();
  const router = useRouter();

  const token =
    contextToken ||
    (typeof window !== "undefined" ? localStorage.getItem("token") : null);

  const [assignments, setAssignments] = useState([]);
  const [loading, setLoading] = useState(true);

  // Form state
  const [title, setTitle] = useState("");
  const [subject, setSubject] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [description, setDescription] = useState("");
  const [submitting, setSubmitting] = useState(false);

  // UI & filter state
  const [searchQuery, setSearchQuery] = useState("");
  const [tab, setTab] = useState("pending"); // pending | overdue | submitted | all
  const [subjectFilter, setSubjectFilter] = useState("all");
  const [togglingId, setTogglingId] = useState(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);
  const [deletingId, setDeletingId] = useState(null);

  // Auth guard
  useEffect(() => {
    if (!user && !token) {
      router.push("/login");
    }
  }, [user, token, router]);

  // =========================
  // FETCH ASSIGNMENTS
  // =========================
  const fetchAssignments = async () => {
    if (!token) return;
    try {
      const res = await fetch(`${API}/api/assignments`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      setAssignments(safeArray(data));
    } catch {
      toast.error("Failed to load assignments");
      setAssignments([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAssignments();
  }, [token]);

  // =========================
  // ADD ASSIGNMENT
  // =========================
  const handleAdd = async (e) => {
    e.preventDefault();

    const trimmedTitle = title.trim();
    const trimmedSubject = subject.trim();
    if (!trimmedTitle || !trimmedSubject || !dueDate) {
      toast.error("Please fill in title, subject, and due date");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch(`${API}/api/assignments`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          title: trimmedTitle,
          subject: trimmedSubject,
          dueDate,
          description: description.trim() || undefined,
        }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        toast.error(data.message || "Failed to add assignment");
        return;
      }

      setTitle("");
      setSubject("");
      setDueDate("");
      setDescription("");

      toast.success(`Added "${trimmedTitle}"`);
      fetchAssignments();
    } catch {
      toast.error("Network error while adding assignment");
    } finally {
      setSubmitting(false);
    }
  };

  // =========================
  // TOGGLE STATUS
  // =========================
  const toggleStatus = async (assignment) => {
    const nextStatus =
      assignment.status === "submitted" ? "pending" : "submitted";

    setTogglingId(assignment._id);
    try {
      const res = await fetch(`${API}/api/assignments/${assignment._id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ status: nextStatus }),
      });

      if (!res.ok) {
        toast.error("Failed to update assignment");
        return;
      }

      toast.success(
        nextStatus === "submitted"
          ? "Marked as submitted"
          : "Moved back to pending"
      );
      fetchAssignments();
    } catch {
      toast.error("Failed to update assignment");
    } finally {
      setTogglingId(null);
    }
  };

  // =========================
  // DELETE ASSIGNMENT
  // =========================
  const deleteAssignment = async (id) => {
    setDeletingId(id);
    try {
      const res = await fetch(`${API}/api/assignments/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });

      if (!res.ok) {
        toast.error("Failed to delete assignment");
        return;
      }

      toast.success("Assignment deleted");
      setConfirmDeleteId(null);
      fetchAssignments();
    } catch {
      toast.error("Failed to delete assignment");
    } finally {
      setDeletingId(null);
    }
  };

  // =========================
  // DERIVED DATA
  // =========================
  const enriched = useMemo(() => {
    return safeArray(assignments).map((a) => ({
      ...a,
      daysUntil: getDaysUntil(a.dueDate),
      isSubmitted: a.status === "submitted",
    }));
  }, [assignments]);

  const stats = useMemo(() => {
    const total = enriched.length;
    const submitted = enriched.filter((a) => a.isSubmitted);
    const pending = enriched.filter((a) => !a.isSubmitted);
    const overdue = pending.filter(
      (a) => a.daysUntil !== null && a.daysUntil < 0
    );
    const dueThisWeek = pending.filter(
      (a) => a.daysUntil !== null && a.daysUntil >= 0 && a.daysUntil <= 7
    );
    const completionPct =
      total > 0 ? Math.round((submitted.length / total) * 100) : 0;

    return {
      total,
      submittedCount: submitted.length,
      pendingCount: pending.length,
      overdueCount: overdue.length,
      dueThisWeekCount: dueThisWeek.length,
      completionPct,
    };
  }, [enriched]);

  const subjectNames = useMemo(() => {
    const set = new Set(
      enriched.map((a) => a.subject?.trim()).filter(Boolean)
    );
    return Array.from(set).sort();
  }, [enriched]);

  const filteredAssignments = useMemo(() => {
    return enriched.filter((a) => {
      if (tab === "pending" && a.isSubmitted) return false;
      if (
        tab === "overdue" &&
        (a.isSubmitted || a.daysUntil === null || a.daysUntil >= 0)
      ) {
        return false;
      }
      if (tab === "submitted" && !a.isSubmitted) return false;

      if (subjectFilter !== "all" && a.subject !== subjectFilter) {
        return false;
      }

      const q = searchQuery.trim().toLowerCase();
      if (!q) return true;
      return (
        a.title?.toLowerCase().includes(q) ||
        a.subject?.toLowerCase().includes(q) ||
        a.description?.toLowerCase().includes(q)
      );
    });
  }, [enriched, tab, subjectFilter, searchQuery]);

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
                <span>Deadlines &amp; Submissions</span>
              </div>

              <div className="space-y-1 sm:space-y-2">
                <h1 className="text-2xl sm:text-4xl font-bold tracking-tight">
                  Assignments &amp; Tasks
                </h1>
                <p className="text-white/85 text-xs sm:text-base max-w-xl leading-relaxed">
                  Organize coursework by subject, catch upcoming deadlines early,
                  and check off submissions as you finish.
                </p>
              </div>
            </div>

            {/* Glassmorphic Completion Progress Card */}
            <div className="shrink-0 rounded-xl sm:rounded-2xl bg-white/15 backdrop-blur-xl border border-white/25 p-3.5 sm:p-6 w-full lg:w-auto lg:min-w-[250px] shadow-xl space-y-2 sm:space-y-3">
              <div className="flex items-center justify-between gap-3">
                <span className="text-[11px] sm:text-xs font-medium uppercase tracking-wider text-white/75">
                  Completion Rate
                </span>
                <span className="text-xs font-semibold text-white/90 tabular-nums">
                  {stats.submittedCount}/{stats.total} done
                </span>
              </div>

              <div className="flex items-baseline gap-2">
                <span className="text-3xl sm:text-4xl font-bold tabular-nums">
                  {loading ? "—" : `${stats.completionPct}%`}
                </span>
                {stats.overdueCount > 0 && (
                  <span className="text-xs font-semibold bg-rose-500/80 text-white px-2 py-0.5 rounded-full">
                    {stats.overdueCount} overdue
                  </span>
                )}
              </div>

              <div className="h-2 w-full rounded-full bg-white/20 overflow-hidden">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${stats.completionPct}%` }}
                  transition={{ duration: 0.6, ease: "easeOut" }}
                  className="h-full rounded-full bg-white"
                />
              </div>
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
                icon={ClipboardList}
                iconBg="bg-indigo-500/10 text-indigo-500"
                badge={stats.pendingCount > 0 ? "Active" : "Clear"}
                badgeTone={stats.pendingCount > 0 ? "indigo" : "emerald"}
                value={stats.pendingCount}
                label="Pending Tasks"
                sub={`${stats.total} total assignments`}
              />
              <KpiCard
                icon={Clock}
                iconBg="bg-amber-500/10 text-amber-500"
                badge={stats.dueThisWeekCount > 0 ? "Due Soon" : "Relaxed"}
                badgeTone={stats.dueThisWeekCount > 0 ? "amber" : "emerald"}
                value={stats.dueThisWeekCount}
                label="Due This Week"
                sub="Deadlines within 7 days"
              />
              <KpiCard
                icon={AlertTriangle}
                iconBg="bg-rose-500/10 text-rose-500"
                badge={stats.overdueCount > 0 ? "Action Needed" : "On Time"}
                badgeTone={stats.overdueCount > 0 ? "rose" : "emerald"}
                value={stats.overdueCount}
                label="Overdue"
                sub={
                  stats.overdueCount > 0
                    ? "Submit as soon as possible"
                    : "Zero missed deadlines"
                }
              />
              <KpiCard
                icon={CheckCircle2}
                iconBg="bg-emerald-500/10 text-emerald-500"
                badge={`${stats.completionPct}%`}
                badgeTone="emerald"
                value={stats.submittedCount}
                label="Submitted"
                sub="Completed coursework"
              />
            </>
          )}
        </section>
      </Reveal>

      {/* ================= ADD ASSIGNMENT FORM ================= */}
      <Reveal delay={0.1}>
        <form onSubmit={handleAdd} className="card p-4 sm:p-9 space-y-4 sm:space-y-6">
          <div className="flex items-center gap-3">
            <div className="h-9 w-9 sm:h-11 sm:w-11 rounded-xl sm:rounded-2xl bg-[var(--primary)]/10 text-[var(--primary)] flex items-center justify-center">
              <Plus size={20} />
            </div>
            <div>
              <h2 className="text-lg sm:text-xl font-semibold tracking-tight text-[var(--text)]">
                Add New Assignment
              </h2>
              <p className="text-xs sm:text-sm text-[var(--muted)]">
                Capture a deadline and optional submission notes
              </p>
            </div>
          </div>

          {subjectNames.length > 0 && (
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-medium text-[var(--muted)] mr-1">
                Quick pick subject:
              </span>
              {subjectNames.map((name) => {
                const active =
                  subject.trim().toLowerCase() === name.toLowerCase();
                return (
                  <button
                    key={name}
                    type="button"
                    onClick={() => setSubject(name)}
                    className={`px-3 py-1 rounded-full text-xs font-medium border transition cursor-pointer ${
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

          <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
            {/* Title */}
            <div className="md:col-span-4 space-y-1.5">
              <label className="text-xs font-semibold uppercase tracking-wider text-[var(--muted)]">
                Title
              </label>
              <div className="relative">
                <ClipboardList
                  size={17}
                  className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[var(--muted)]"
                />
                <input
                  type="text"
                  placeholder="e.g. Lab Report 3"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full pl-11 pr-4 py-3 rounded-xl bg-[var(--surface-muted)]/60 border border-[var(--border)] text-[var(--text)] placeholder:text-[var(--muted)]/60 focus:outline-none focus:ring-2 focus:ring-[var(--primary)]/40 focus:border-[var(--primary)] transition"
                />
              </div>
            </div>

            {/* Subject */}
            <div className="md:col-span-3 space-y-1.5">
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
                  placeholder="e.g. DBMS"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  className="w-full pl-11 pr-4 py-3 rounded-xl bg-[var(--surface-muted)]/60 border border-[var(--border)] text-[var(--text)] placeholder:text-[var(--muted)]/60 focus:outline-none focus:ring-2 focus:ring-[var(--primary)]/40 focus:border-[var(--primary)] transition"
                />
              </div>
            </div>

            {/* Due Date */}
            <div className="md:col-span-2 space-y-1.5">
              <label className="text-xs font-semibold uppercase tracking-wider text-[var(--muted)]">
                Due Date
              </label>
              <div className="relative">
                <Calendar
                  size={17}
                  className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[var(--muted)]"
                />
                <input
                  type="date"
                  value={dueDate}
                  onChange={(e) => setDueDate(e.target.value)}
                  className="w-full pl-11 pr-3 py-3 rounded-xl bg-[var(--surface-muted)]/60 border border-[var(--border)] text-[var(--text)] focus:outline-none focus:ring-2 focus:ring-[var(--primary)]/40 focus:border-[var(--primary)] transition"
                />
              </div>
            </div>

            {/* Notes */}
            <div className="md:col-span-3 space-y-1.5">
              <label className="text-xs font-semibold uppercase tracking-wider text-[var(--muted)]">
                Notes (Optional)
              </label>
              <div className="relative">
                <FileText
                  size={17}
                  className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[var(--muted)]"
                />
                <input
                  type="text"
                  placeholder="e.g. Submit PDF on portal"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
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
                  Add Assignment
                </>
              )}
            </motion.button>
          </div>
        </form>
      </Reveal>

      {/* ================= ASSIGNMENTS LIST ================= */}
      <Reveal delay={0.16}>
        <section className="card p-6 sm:p-8 space-y-6">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-2xl bg-[var(--secondary)]/10 text-[var(--secondary)] flex items-center justify-center">
                <ClipboardList size={20} />
              </div>
              <div>
                <h2 className="text-xl font-semibold text-[var(--text)]">
                  Your Assignments
                </h2>
                <p className="text-xs text-[var(--muted)]">
                  {filteredAssignments.length}{" "}
                  {filteredAssignments.length === 1
                    ? "assignment"
                    : "assignments"}{" "}
                  shown
                </p>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row sm:flex-wrap sm:items-center gap-3 w-full lg:w-auto">
              {/* Search */}
              <div className="relative w-full sm:w-auto sm:flex-initial sm:min-w-[200px]">
                <Search
                  size={15}
                  className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--muted)]"
                />
                <input
                  type="text"
                  placeholder="Search title or subject..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-9 pr-3.5 py-2 rounded-xl text-sm bg-[var(--surface-muted)]/70 border border-[var(--border)] text-[var(--text)] placeholder:text-[var(--muted)]/70 focus:outline-none focus:ring-2 focus:ring-[var(--primary)]/40 transition"
                />
              </div>

              {/* Subject Filter */}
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

              {/* Status Tabs */}
              <div className="grid grid-cols-4 sm:inline-flex w-full sm:w-auto rounded-xl p-1 bg-[var(--surface-muted)] border border-[var(--border)]">
                {[
                  { id: "pending", label: "Pending" },
                  { id: "overdue", label: "Overdue" },
                  { id: "submitted", label: "Submitted" },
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
          ) : enriched.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-[var(--border)] bg-[var(--surface-muted)]/40 p-12 text-center space-y-2">
              <div className="mx-auto h-12 w-12 rounded-2xl bg-[var(--primary)]/10 text-[var(--primary)] flex items-center justify-center mb-2">
                <ClipboardList size={22} />
              </div>
              <p className="text-base font-semibold text-[var(--text)]">
                No assignments added yet
              </p>
              <p className="text-sm text-[var(--muted)] max-w-md mx-auto">
                Add your first assignment above to start tracking deadlines and
                completion progress.
              </p>
            </div>
          ) : filteredAssignments.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-[var(--border)] bg-[var(--surface-muted)]/40 p-10 text-center space-y-3">
              <p className="text-sm font-medium text-[var(--text)]">
                No assignments match this filter
              </p>
              <button
                type="button"
                onClick={() => {
                  setSearchQuery("");
                  setSubjectFilter("all");
                  setTab("all");
                }}
                className="text-xs font-semibold text-[var(--primary)] hover:underline"
              >
                Show all assignments
              </button>
            </div>
          ) : (
            <div className="space-y-3.5">
              <AnimatePresence initial={false}>
                {filteredAssignments.map((a) => {
                  const badge = getDeadlineBadge(a.daysUntil, a.isSubmitted);
                  const badgeColors = {
                    rose: "bg-rose-500/15 text-rose-600 dark:text-rose-400",
                    amber: "bg-amber-500/15 text-amber-600 dark:text-amber-400",
                    indigo:
                      "bg-indigo-500/12 text-indigo-600 dark:text-indigo-400",
                    emerald:
                      "bg-emerald-500/12 text-emerald-600 dark:text-emerald-400",
                  };

                  return (
                    <motion.div
                      key={a._id}
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.98 }}
                      className={`group flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 sm:p-5 rounded-2xl border border-[var(--border)] bg-[var(--surface-muted)]/35 hover:bg-[var(--surface-muted)]/70 transition ${
                        a.isSubmitted ? "opacity-80" : ""
                      }`}
                    >
                      <div className="flex items-start sm:items-center gap-4 min-w-0">
                        {/* Interactive Completion Toggle */}
                        <button
                          type="button"
                          disabled={togglingId === a._id}
                          onClick={() => toggleStatus(a)}
                          aria-label={
                            a.isSubmitted
                              ? `Mark ${a.title} as pending`
                              : `Mark ${a.title} as submitted`
                          }
                          className={`mt-0.5 sm:mt-0 h-10 w-10 shrink-0 rounded-2xl border flex items-center justify-center transition cursor-pointer ${
                            a.isSubmitted
                              ? "bg-emerald-500 border-emerald-500 text-white shadow-md shadow-emerald-500/20"
                              : "bg-[var(--surface)] border-[var(--border)] text-[var(--muted)] hover:border-[var(--primary)] hover:text-[var(--primary)]"
                          }`}
                        >
                          {togglingId === a._id ? (
                            <Loader2 size={16} className="animate-spin" />
                          ) : a.isSubmitted ? (
                            <Check size={18} />
                          ) : (
                            <Circle size={18} />
                          )}
                        </button>

                        {/* Details */}
                        <div className="min-w-0 space-y-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <h3
                              className={`font-semibold text-base truncate ${
                                a.isSubmitted
                                  ? "line-through text-[var(--muted)]"
                                  : "text-[var(--text)]"
                              }`}
                            >
                              {a.title}
                            </h3>
                            <span
                              className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                                badgeColors[badge.tone]
                              }`}
                            >
                              {badge.label}
                            </span>
                          </div>

                          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[var(--muted)]">
                            <span className="inline-flex items-center gap-1 font-medium text-[var(--text)]/80">
                              <BookOpen size={13} />
                              {a.subject}
                            </span>
                            <span className="inline-flex items-center gap-1">
                              <Calendar size={13} />
                              Due {formatDueDate(a.dueDate)}
                            </span>
                            {a.description && (
                              <span className="truncate max-w-xs">
                                • {a.description}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>

                      {/* Actions */}
                      <div className="flex items-center justify-end gap-2 shrink-0">
                        <button
                          type="button"
                          disabled={togglingId === a._id}
                          onClick={() => toggleStatus(a)}
                          className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold transition cursor-pointer ${
                            a.isSubmitted
                              ? "bg-[var(--surface)] border border-[var(--border)] text-[var(--muted)] hover:text-[var(--text)]"
                              : "bg-emerald-500/12 text-emerald-600 dark:text-emerald-400 hover:bg-emerald-500/20"
                          }`}
                        >
                          {a.isSubmitted ? (
                            <>
                              <RotateCcw size={13} />
                              Reopen
                            </>
                          ) : (
                            <>
                              <CheckCircle2 size={14} />
                              Submit
                            </>
                          )}
                        </button>

                        {confirmDeleteId === a._id ? (
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              disabled={deletingId === a._id}
                              onClick={() => deleteAssignment(a._id)}
                              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-rose-500 text-white text-xs font-semibold hover:bg-rose-600 disabled:opacity-60 transition cursor-pointer"
                            >
                              {deletingId === a._id ? (
                                <Loader2 size={13} className="animate-spin" />
                              ) : (
                                "Confirm"
                              )}
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(null)}
                              className="px-3 py-2 rounded-xl bg-[var(--surface)] border border-[var(--border)] text-xs font-medium text-[var(--muted)] hover:text-[var(--text)] transition cursor-pointer"
                            >
                              Cancel
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(a._id)}
                            aria-label={`Delete ${a.title}`}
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
