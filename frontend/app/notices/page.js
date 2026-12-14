"use client";

import { useEffect, useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import toast from "react-hot-toast";
import {
  Bell,
  Megaphone,
  Calendar,
  FileText,
  Sparkles,
  Plus,
  Trash2,
  Search,
  Clock,
  Loader2,
  Pin,
  MessageSquareText,
} from "lucide-react";

import { useAuth } from "../../context/AuthContext";
import Skeleton from "../../components/ui/Skeleton";
import Reveal from "../../components/ui/Reveal";

const safeArray = (data) => (Array.isArray(data) ? data : []);
const API = process.env.NEXT_PUBLIC_API_URL;

function getTodayISO() {
  const now = new Date();
  const offset = now.getTimezoneOffset();
  const local = new Date(now.getTime() - offset * 60 * 1000);
  return local.toISOString().split("T")[0];
}

function getDaysDiff(dateStr) {
  if (!dateStr) return null;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const target = new Date(`${dateStr}T00:00:00`);
  if (Number.isNaN(target.getTime())) return null;
  return Math.round((target.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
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

function getNoticeBadge(days) {
  if (days === null) return { label: "Notice", tone: "indigo" };
  if (days === 0) return { label: "Today", tone: "rose" };
  if (days === 1) return { label: "Tomorrow", tone: "amber" };
  if (days > 1) return { label: `In ${days} days`, tone: "indigo" };
  if (days === -1) return { label: "Yesterday", tone: "muted" };
  return { label: `${Math.abs(days)}d ago`, tone: "muted" };
}

export default function NoticesPage() {
  const { user, token: contextToken } = useAuth();
  const router = useRouter();

  const [token, setToken] = useState(null);
  const [notices, setNotices] = useState([]);
  const [loading, setLoading] = useState(true);

  // Form state
  const [title, setTitle] = useState("");
  const [message, setMessage] = useState("");
  const [date, setDate] = useState(getTodayISO);
  const [submitting, setSubmitting] = useState(false);

  // Filter & delete state
  const [searchQuery, setSearchQuery] = useState("");
  const [tab, setTab] = useState("all"); // all | upcoming | recent
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);
  const [deletingId, setDeletingId] = useState(null);

  // Sync token safely
  useEffect(() => {
    const raw =
      contextToken ||
      (typeof window !== "undefined" ? localStorage.getItem("token") : null);
    if (raw && raw !== "null" && raw !== "undefined") {
      setToken(raw);
    } else {
      setToken(null);
    }
  }, [contextToken]);

  // Auth guard
  useEffect(() => {
    if (!user && !token) {
      router.push("/login");
    }
  }, [user, token, router]);

  // =========================
  // FETCH NOTICES
  // =========================
  const fetchNotices = async () => {
    if (!token || !API) {
      setLoading(false);
      return;
    }

    try {
      const res = await fetch(`${API}/api/notices`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      const data = await res.json().catch(() => null);

      if (!res.ok) {
        setNotices([]);
        toast.error(
          data?.message ||
            (res.status === 401
              ? "Session expired. Please log in again."
              : "Failed to load notices")
        );
        return;
      }

      setNotices(safeArray(data));
    } catch {
      setNotices([]);
      toast.error("Unable to reach server. Please check your connection.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (token) {
      fetchNotices();
    }
  }, [token]);

  // =========================
  // ADD NOTICE
  // =========================
  const handleAdd = async (e) => {
    e.preventDefault();

    const trimmedTitle = title.trim();
    const trimmedMessage = message.trim();
    if (!trimmedTitle || !trimmedMessage || !date) {
      toast.error("Please fill in title, date, and message");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch(`${API}/api/notices`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          title: trimmedTitle,
          message: trimmedMessage,
          date,
        }),
      });

      const data = await res.json().catch(() => null);
      if (!res.ok) {
        toast.error(data?.message || "Failed to post notice");
        return;
      }

      setTitle("");
      setMessage("");
      setDate(getTodayISO());

      toast.success("Notice posted");
      fetchNotices();
    } catch {
      toast.error("Unable to reach server while posting notice");
    } finally {
      setSubmitting(false);
    }
  };

  // =========================
  // DELETE NOTICE
  // =========================
  const deleteNotice = async (id) => {
    setDeletingId(id);
    try {
      const res = await fetch(`${API}/api/notices/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });

      const data = await res.json().catch(() => null);
      if (!res.ok) {
        toast.error(data?.message || "Failed to delete notice");
        return;
      }

      toast.success("Notice deleted");
      setConfirmDeleteId(null);
      fetchNotices();
    } catch {
      toast.error("Failed to delete notice");
    } finally {
      setDeletingId(null);
    }
  };

  // =========================
  // DERIVED DATA
  // =========================
  const enrichedNotices = useMemo(() => {
    return safeArray(notices).map((n) => ({
      ...n,
      daysDiff: getDaysDiff(n.date),
    }));
  }, [notices]);

  const stats = useMemo(() => {
    const total = enrichedNotices.length;
    const upcoming = enrichedNotices.filter(
      (n) => n.daysDiff !== null && n.daysDiff >= 0
    );
    const recent = enrichedNotices.filter(
      (n) => n.daysDiff !== null && n.daysDiff >= -7 && n.daysDiff <= 0
    );
    const latest = enrichedNotices[0] || null;

    return {
      total,
      upcomingCount: upcoming.length,
      recentCount: recent.length,
      latest,
    };
  }, [enrichedNotices]);

  const filteredNotices = useMemo(() => {
    return enrichedNotices.filter((n) => {
      if (tab === "upcoming" && (n.daysDiff === null || n.daysDiff < 0)) {
        return false;
      }
      if (
        tab === "recent" &&
        (n.daysDiff === null || n.daysDiff < -7 || n.daysDiff > 0)
      ) {
        return false;
      }

      const q = searchQuery.trim().toLowerCase();
      if (!q) return true;
      return (
        n.title?.toLowerCase().includes(q) ||
        n.message?.toLowerCase().includes(q) ||
        n.date?.includes(q)
      );
    });
  }, [enrichedNotices, tab, searchQuery]);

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
                <span>Announcements &amp; Reminders</span>
              </div>

              <div className="space-y-1 sm:space-y-2">
                <h1 className="text-2xl sm:text-4xl font-bold tracking-tight">
                  Notice Board
                </h1>
                <p className="text-white/85 text-xs sm:text-base max-w-xl leading-relaxed">
                  Keep track of campus circulars, class reschedules, and
                  important personal reminders in one searchable feed.
                </p>
              </div>
            </div>

            {/* Latest Notice Spotlight Card */}
            <div className="shrink-0 rounded-xl sm:rounded-2xl bg-white/15 backdrop-blur-xl border border-white/25 p-3.5 sm:p-6 w-full lg:w-auto lg:min-w-[260px] lg:max-w-sm shadow-xl">
              <div className="flex items-center justify-between gap-3">
                <span className="text-xs font-medium uppercase tracking-wider text-white/75">
                  Latest Notice
                </span>
                <Pin size={15} className="text-white/80" />
              </div>

              {loading ? (
                <div className="mt-3 space-y-2">
                  <div className="h-5 w-40 rounded bg-white/20 animate-pulse" />
                  <div className="h-4 w-56 rounded bg-white/15 animate-pulse" />
                </div>
              ) : stats.latest ? (
                <div className="mt-2 space-y-1.5">
                  <p className="text-base font-bold truncate">
                    {stats.latest.title}
                  </p>
                  <p className="text-xs text-white/80 line-clamp-2 leading-relaxed">
                    {stats.latest.message}
                  </p>
                  <div className="pt-2 border-t border-white/15 text-xs text-white/90">
                    {formatDateDisplay(stats.latest.date)}
                  </div>
                </div>
              ) : (
                <div className="mt-2 space-y-1">
                  <p className="text-lg font-bold">All Caught Up</p>
                  <p className="text-xs text-white/80">
                    No notices posted yet. Add one below.
                  </p>
                </div>
              )}
            </div>
          </div>
        </section>
      </Reveal>

      {/* ================= KPI STRIP ================= */}
      <Reveal delay={0.05}>
        <section className="grid grid-cols-3 gap-2.5 sm:gap-5">
          {loading ? (
            Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="card p-3 sm:p-6 space-y-2.5 sm:space-y-4">
                <div className="flex items-center justify-between">
                  <Skeleton className="h-7 w-7 sm:h-10 sm:w-10 rounded-xl sm:rounded-2xl" />
                  <Skeleton className="h-4 w-10 sm:h-5 sm:w-16 rounded-full" />
                </div>
                <Skeleton className="h-6 w-12 sm:h-8 sm:w-16" />
                <Skeleton className="h-3 w-2/3 sm:h-4" />
              </div>
            ))
          ) : (
            <>
              <KpiCard
                icon={Megaphone}
                iconBg="bg-indigo-500/10 text-indigo-500"
                badge="Board"
                badgeTone="indigo"
                value={stats.total}
                label="Total Notices"
                sub="All pinned announcements"
              />
              <KpiCard
                icon={Bell}
                iconBg="bg-amber-500/10 text-amber-500"
                badge={stats.upcomingCount > 0 ? "Active" : "Clear"}
                badgeTone={stats.upcomingCount > 0 ? "amber" : "emerald"}
                value={stats.upcomingCount}
                label="Today & Upcoming"
                sub="Scheduled notices ahead"
              />
              <KpiCard
                icon={Clock}
                iconBg="bg-cyan-500/10 text-cyan-500"
                badge="7 Days"
                badgeTone="emerald"
                value={stats.recentCount}
                label="Recent Updates"
                sub="Posted in the last week"
              />
            </>
          )}
        </section>
      </Reveal>

      {/* ================= POST NOTICE FORM ================= */}
      <Reveal delay={0.1}>
        <form onSubmit={handleAdd} className="card p-4 sm:p-9 space-y-4 sm:space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div className="flex items-center gap-3.5">
              <div className="h-11 w-11 rounded-2xl bg-[var(--primary)]/10 text-[var(--primary)] flex items-center justify-center">
                <Plus size={22} />
              </div>
              <div>
                <h2 className="text-xl font-semibold tracking-tight text-[var(--text)]">
                  Post a Notice
                </h2>
                <p className="text-sm text-[var(--muted)]">
                  Share an announcement, circular, or reminder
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

          <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
            {/* Title */}
            <div className="md:col-span-8 space-y-1.5">
              <label className="text-xs font-semibold uppercase tracking-wider text-[var(--muted)]">
                Title
              </label>
              <div className="relative">
                <FileText
                  size={17}
                  className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[var(--muted)]"
                />
                <input
                  type="text"
                  placeholder="e.g. Lab Viva Rescheduled to Friday"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full pl-11 pr-4 py-3 rounded-xl bg-[var(--surface-muted)]/60 border border-[var(--border)] text-[var(--text)] placeholder:text-[var(--muted)]/60 focus:outline-none focus:ring-2 focus:ring-[var(--primary)]/40 focus:border-[var(--primary)] transition"
                />
              </div>
            </div>

            {/* Date */}
            <div className="md:col-span-4 space-y-1.5">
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

            {/* Message */}
            <div className="md:col-span-12 space-y-1.5">
              <label className="text-xs font-semibold uppercase tracking-wider text-[var(--muted)]">
                Message
              </label>
              <div className="relative">
                <MessageSquareText
                  size={17}
                  className="pointer-events-none absolute left-4 top-4 text-[var(--muted)]"
                />
                <textarea
                  rows={3}
                  placeholder="Write the full announcement details, room numbers, or instructions..."
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  className="w-full pl-11 pr-4 py-3 rounded-xl bg-[var(--surface-muted)]/60 border border-[var(--border)] text-[var(--text)] placeholder:text-[var(--muted)]/60 focus:outline-none focus:ring-2 focus:ring-[var(--primary)]/40 focus:border-[var(--primary)] transition resize-y"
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
                  Posting...
                </>
              ) : (
                <>
                  <Megaphone size={18} />
                  Post Notice
                </>
              )}
            </motion.button>
          </div>
        </form>
      </Reveal>

      {/* ================= NOTICE FEED ================= */}
      <Reveal delay={0.16}>
        <section className="card p-6 sm:p-8 space-y-6">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-2xl bg-[var(--secondary)]/10 text-[var(--secondary)] flex items-center justify-center">
                <Bell size={20} />
              </div>
              <div>
                <h2 className="text-xl font-semibold text-[var(--text)]">
                  All Notices
                </h2>
                <p className="text-xs text-[var(--muted)]">
                  {filteredNotices.length}{" "}
                  {filteredNotices.length === 1 ? "notice" : "notices"} shown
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
                  placeholder="Search notices..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-9 pr-3.5 py-2 rounded-xl text-sm bg-[var(--surface-muted)]/70 border border-[var(--border)] text-[var(--text)] placeholder:text-[var(--muted)]/70 focus:outline-none focus:ring-2 focus:ring-[var(--primary)]/40 transition"
                />
              </div>

              {/* Filter Tabs */}
              <div className="grid grid-cols-3 sm:inline-flex w-full sm:w-auto rounded-xl p-1 bg-[var(--surface-muted)] border border-[var(--border)]">
                {[
                  { id: "all", label: "All" },
                  { id: "upcoming", label: "Upcoming" },
                  { id: "recent", label: "Recent" },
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
                <Skeleton key={i} className="h-28 w-full rounded-2xl" />
              ))}
            </div>
          ) : enrichedNotices.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-[var(--border)] bg-[var(--surface-muted)]/40 p-12 text-center space-y-2">
              <div className="mx-auto h-12 w-12 rounded-2xl bg-[var(--primary)]/10 text-[var(--primary)] flex items-center justify-center mb-2">
                <Bell size={22} />
              </div>
              <p className="text-base font-semibold text-[var(--text)]">
                No notices posted yet
              </p>
              <p className="text-sm text-[var(--muted)] max-w-md mx-auto">
                Post your first announcement above to keep track of important
                updates.
              </p>
            </div>
          ) : filteredNotices.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-[var(--border)] bg-[var(--surface-muted)]/40 p-10 text-center space-y-3">
              <p className="text-sm font-medium text-[var(--text)]">
                No notices match your filter
              </p>
              <button
                type="button"
                onClick={() => {
                  setSearchQuery("");
                  setTab("all");
                }}
                className="text-xs font-semibold text-[var(--primary)] hover:underline"
              >
                Show all notices
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              <AnimatePresence initial={false}>
                {filteredNotices.map((n) => {
                  const badge = getNoticeBadge(n.daysDiff);
                  const isHighlight = n.daysDiff !== null && n.daysDiff >= 0;
                  const badgeColors = {
                    rose: "bg-rose-500/15 text-rose-600 dark:text-rose-400",
                    amber: "bg-amber-500/15 text-amber-600 dark:text-amber-400",
                    indigo:
                      "bg-indigo-500/12 text-indigo-600 dark:text-indigo-400",
                    muted: "bg-[var(--surface-muted)] text-[var(--muted)]",
                  };

                  return (
                    <motion.div
                      key={n._id}
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.98 }}
                      className="group flex flex-col sm:flex-row sm:items-start justify-between gap-4 p-5 sm:p-6 rounded-2xl border border-[var(--border)] bg-[var(--surface-muted)]/35 hover:bg-[var(--surface-muted)]/70 transition"
                    >
                      <div className="flex items-start gap-4 min-w-0">
                        <div
                          className={`h-11 w-11 shrink-0 rounded-2xl flex items-center justify-center ${
                            isHighlight
                              ? "bg-gradient-to-br from-[var(--primary)] to-[var(--secondary)] text-white shadow-md shadow-indigo-500/20"
                              : "bg-[var(--surface)] border border-[var(--border)] text-[var(--muted)]"
                          }`}
                        >
                          <Megaphone size={19} />
                        </div>

                        <div className="min-w-0 space-y-2">
                          <div className="flex flex-wrap items-center gap-2">
                            <h3 className="font-semibold text-base text-[var(--text)]">
                              {n.title}
                            </h3>
                            <span
                              className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                                badgeColors[badge.tone]
                              }`}
                            >
                              {badge.label}
                            </span>
                          </div>

                          <p className="text-sm text-[var(--text)]/85 whitespace-pre-line leading-relaxed">
                            {n.message}
                          </p>

                          <div className="flex items-center gap-2 text-xs text-[var(--muted)] pt-0.5">
                            <Calendar size={13} />
                            <span>{formatDateDisplay(n.date)}</span>
                          </div>
                        </div>
                      </div>

                      {/* Inline Confirm Delete */}
                      <div className="flex items-center justify-end gap-2 shrink-0">
                        {confirmDeleteId === n._id ? (
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              disabled={deletingId === n._id}
                              onClick={() => deleteNotice(n._id)}
                              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-rose-500 text-white text-xs font-semibold hover:bg-rose-600 disabled:opacity-60 transition cursor-pointer"
                            >
                              {deletingId === n._id ? (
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
                            onClick={() => setConfirmDeleteId(n._id)}
                            aria-label={`Delete ${n.title}`}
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
    indigo: "bg-indigo-500/12 text-indigo-600 dark:text-indigo-400",
  };

  return (
    <div className="card card-glow p-3 sm:p-6 space-y-2 sm:space-y-4 transition">
      <div className="flex items-center justify-between gap-1 sm:gap-2">
        <div
          className={`h-7 w-7 sm:h-10 sm:w-10 rounded-xl sm:rounded-2xl flex items-center justify-center ${iconBg}`}
        >
          <Icon size={15} />
        </div>
        <span
          className={`hidden sm:inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${
            badgeClasses[badgeTone] || badgeClasses.indigo
          }`}
        >
          {badge}
        </span>
      </div>

      <div>
        <div className="text-xl sm:text-3xl font-bold tracking-tight text-[var(--text)] tabular-nums">
          {value}
        </div>
        <div className="text-[11px] sm:text-sm font-medium text-[var(--text)] mt-0.5 truncate">
          {label}
        </div>
        <div className="hidden sm:block text-xs text-[var(--muted)] mt-1 truncate">{sub}</div>
      </div>
    </div>
  );
}
