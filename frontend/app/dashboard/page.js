"use client";

import { useEffect, useState, useMemo } from "react";
import { usePathname, useRouter } from "next/navigation";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  CalendarDays,
  BarChart3,
  GraduationCap,
  ClipboardList,
  Bell,
  ArrowUpRight,
  Clock,
  MapPin,
  Sparkles,
  CheckCircle2,
  AlertTriangle,
  BookOpen,
} from "lucide-react";

import { useAuth } from "../../context/AuthContext";

import AttendanceChart from "../../components/AttendanceChart";
import AttendanceDonutChart from "../../components/AttendanceDonutChart";
import Skeleton from "../../components/ui/Skeleton";
import Reveal from "../../components/ui/Reveal";

const API = process.env.NEXT_PUBLIC_API_URL;

function getGreeting() {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
}

function formatDateLabel(dateStr) {
  if (!dateStr) return "";
  const parsed = new Date(dateStr);
  if (Number.isNaN(parsed.getTime())) return dateStr;
  return parsed.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
  });
}

export default function Dashboard() {
  const { user, token: contextToken } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  const token =
    contextToken ||
    (typeof window !== "undefined" ? localStorage.getItem("token") : null);

  // ---------------- STATE ----------------
  const [notice, setNotice] = useState(null);
  const [assignments, setAssignments] = useState([]);
  const [attendanceSummary, setAttendanceSummary] = useState([]);
  const [timetable, setTimetable] = useState([]);
  const [exams, setExams] = useState([]);

  const [loadingOverview, setLoadingOverview] = useState(true);
  const [loadingCharts, setLoadingCharts] = useState(true);
  const [loadingNotice, setLoadingNotice] = useState(true);
  const [loadingTimetable, setLoadingTimetable] = useState(true);
  const [loadingExams, setLoadingExams] = useState(true);

  // ---------------- AUTH GUARD ----------------
  useEffect(() => {
    if (!user && !token) {
      router.push("/login");
    }
  }, [user, token, router]);

  // ---------------- FETCH NOTICE ----------------
  useEffect(() => {
    if (!token) return;

    fetch(`${API}/api/notices`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => res.json())
      .then((data) => {
        setNotice(Array.isArray(data) ? data[0] : null);
      })
      .catch(console.error)
      .finally(() => setLoadingNotice(false));
  }, [token, pathname]);

  // ---------------- FETCH EXAMS ----------------
  useEffect(() => {
    if (!token) return;

    fetch(`${API}/api/exams`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => res.json())
      .then((data) => {
        setExams(Array.isArray(data) ? data : []);
      })
      .catch(() => setExams([]))
      .finally(() => setLoadingExams(false));
  }, [token, pathname]);

  // ---------------- FETCH ASSIGNMENTS ----------------
  useEffect(() => {
    if (!token) return;

    fetch(`${API}/api/assignments`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => res.json())
      .then((data) => {
        setAssignments(Array.isArray(data) ? data : []);
      })
      .catch(console.error)
      .finally(() => setLoadingOverview(false));
  }, [token, pathname]);

  // ---------------- FETCH ATTENDANCE ----------------
  useEffect(() => {
    if (!token) return;

    fetch(`${API}/api/attendance/summary`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => res.json())
      .then((data) => {
        setAttendanceSummary(Array.isArray(data) ? data : []);
      })
      .catch(console.error)
      .finally(() => setLoadingCharts(false));
  }, [token, pathname]);

  // ---------------- FETCH TIMETABLE ----------------
  useEffect(() => {
    if (!token) return;

    fetch(`${API}/api/timetable`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => res.json())
      .then((data) => {
        setTimetable(Array.isArray(data) ? data : []);
      })
      .catch(console.error)
      .finally(() => setLoadingTimetable(false));
  }, [token, pathname]);

  // ---------------- DERIVED DATA ----------------
  const safeAttendance = useMemo(
    () => (Array.isArray(attendanceSummary) ? attendanceSummary : []),
    [attendanceSummary]
  );

  const safeTimetable = useMemo(
    () => (Array.isArray(timetable) ? timetable : []),
    [timetable]
  );

  const todayName = new Date().toLocaleString("en-US", { weekday: "long" });
  const todayFormatted = new Date().toLocaleDateString("en-US", {
    weekday: "long",
    month: "short",
    day: "numeric",
  });

  const todaysClasses = useMemo(
    () =>
      safeTimetable
        .filter((c) => c?.day === todayName)
        .sort((a, b) => (a.startTime || "").localeCompare(b.startTime || "")),
    [safeTimetable, todayName]
  );

  const attendanceAvg = useMemo(() => {
    if (safeAttendance.length === 0) return 0;
    return Math.round(
      safeAttendance.reduce((acc, s) => acc + Number(s?.percentage || 0), 0) /
        safeAttendance.length
    );
  }, [safeAttendance]);

  const pendingAssignments = useMemo(
    () =>
      assignments
        .filter((a) => a?.status === "pending")
        .sort((a, b) => (a.dueDate || "").localeCompare(b.dueDate || "")),
    [assignments]
  );

  const upcomingItems = useMemo(() => {
    const taskItems = pendingAssignments.slice(0, 3).map((a) => ({
      id: a._id || `a-${a.title}`,
      type: "Assignment",
      title: a.title,
      subject: a.subject,
      date: a.dueDate,
      href: "/assignments",
    }));
    const examItems = exams.slice(0, 3).map((e) => ({
      id: e._id || `e-${e.subject}`,
      type: "Exam",
      title: `${e.subject} Exam`,
      subject: e.time ? `${e.time}` : "Scheduled",
      date: e.date,
      href: "/exams",
    }));
    return [...taskItems, ...examItems]
      .sort((a, b) => (a.date || "").localeCompare(b.date || ""))
      .slice(0, 4);
  }, [pendingAssignments, exams]);

  // ---------------- LOADING ----------------
  if (!user) {
    return (
      <div className="space-y-8 py-4">
        <Skeleton className="h-48 w-full rounded-[2rem]" />
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-36 w-full rounded-3xl" />
          ))}
        </div>
      </div>
    );
  }

  const attendanceHealthy = attendanceAvg >= 75 || safeAttendance.length === 0;

  return (
    <div className="space-y-4 sm:space-y-10 pb-2 sm:pb-6">
      {/* Hero Banner */}
      <Reveal>
        <section className="relative overflow-hidden rounded-2xl sm:rounded-[2.25rem] border border-white/20 bg-gradient-to-br from-[var(--primary)] via-[var(--secondary)] to-[var(--accent)] text-white p-3.5 sm:p-8 lg:p-10 shadow-2xl shadow-indigo-500/15">
          {/* Decorative Ambient Shapes */}
          <div className="pointer-events-none absolute -top-24 -right-20 h-72 w-72 rounded-full bg-white/15 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-24 left-1/3 h-64 w-64 rounded-full bg-cyan-300/20 blur-3xl" />
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(rgba(255,255,255,0.14)_1px,transparent_1px)] [background-size:20px_20px] opacity-35" />

          <div className="relative flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3 sm:gap-8">
            <div className="space-y-2 sm:space-y-4 max-w-2xl">
              <div className="inline-flex items-center gap-1.5 sm:gap-2 rounded-full bg-white/15 backdrop-blur-md border border-white/20 px-2.5 py-0.5 sm:px-3 sm:py-1 text-[11px] sm:text-xs font-medium tracking-wide">
                <Sparkles size={12} />
                <span>{todayFormatted}</span>
              </div>

              <div className="space-y-0.5 sm:space-y-1">
                <h1 className="text-xl sm:text-4xl font-bold tracking-tight">
                  {getGreeting()}, {user.name?.split(" ")[0] || user.name}
                </h1>
                <p className="text-white/85 text-xs sm:text-base max-w-xl">
                  You have{" "}
                  <span className="font-semibold text-white">
                    {todaysClasses.length}{" "}
                    {todaysClasses.length === 1 ? "class" : "classes"}
                  </span>{" "}
                  scheduled today and{" "}
                  <span className="font-semibold text-white">
                    {pendingAssignments.length} pending{" "}
                    {pendingAssignments.length === 1
                      ? "assignment"
                      : "assignments"}
                  </span>
                  .
                </p>
              </div>
            </div>

            {/* Quick Action Pills */}
            <div className="flex flex-wrap gap-2 sm:gap-2.5">
              <Link
                href="/timetable"
                className="inline-flex items-center gap-1.5 sm:gap-2 rounded-xl bg-white text-slate-900 px-3 sm:px-4 py-2 sm:py-2.5 text-xs sm:text-sm font-semibold shadow-lg shadow-black/10 hover:bg-white/90 transition"
              >
                <CalendarDays size={15} className="text-indigo-600" />
                View Timetable
              </Link>
              <Link
                href="/attendance"
                className="inline-flex items-center gap-1.5 sm:gap-2 rounded-xl bg-white/15 hover:bg-white/25 backdrop-blur-md border border-white/25 px-3 sm:px-4 py-2 sm:py-2.5 text-xs sm:text-sm font-medium text-white transition"
              >
                <BarChart3 size={15} />
                Log Attendance
              </Link>
              <Link
                href="/assignments"
                className="inline-flex items-center gap-1.5 sm:gap-2 rounded-xl bg-white/15 hover:bg-white/25 backdrop-blur-md border border-white/25 px-3 sm:px-4 py-2 sm:py-2.5 text-xs sm:text-sm font-medium text-white transition"
              >
                <ClipboardList size={15} />
                Assignments
              </Link>
            </div>
          </div>
        </section>
      </Reveal>

      {/* KPI Overview */}
      <Reveal delay={0.05}>
        <section className="space-y-3 sm:space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg sm:text-xl font-semibold tracking-tight text-[var(--text)]">
              Academic Snapshot
            </h2>
            <span className="text-xs font-medium text-[var(--muted)]">
              Live overview
            </span>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
            {loadingOverview || loadingTimetable || loadingExams ? (
              Array.from({ length: 4 }).map((_, i) => (
                <div
                  key={i}
                  className="card p-3.5 sm:p-6 space-y-3 sm:space-y-4"
                >
                  <div className="flex items-center justify-between">
                    <Skeleton className="h-8 w-8 sm:h-10 sm:w-10 rounded-xl sm:rounded-2xl" />
                    <Skeleton className="h-4 w-12 sm:h-5 sm:w-16 rounded-full" />
                  </div>
                  <Skeleton className="h-7 w-16 sm:h-9 sm:w-20" />
                  <Skeleton className="h-3.5 w-2/3 sm:h-4" />
                </div>
              ))
            ) : (
              <>
                <StatCard
                  href="/timetable"
                  title="Classes Today"
                  value={todaysClasses.length}
                  subtitle={
                    todaysClasses.length > 0
                      ? todaysClasses
                          .map((c) => c.subject)
                          .slice(0, 2)
                          .join(" • ") +
                        (todaysClasses.length > 2
                          ? ` +${todaysClasses.length - 2}`
                          : "")
                      : "Free day — no classes"
                  }
                  icon={CalendarDays}
                  accentClass="bg-indigo-500/12 text-indigo-600 dark:text-indigo-400"
                  badge={todayName.slice(0, 3)}
                />

                <StatCard
                  href="/attendance"
                  title="Overall Attendance"
                  value={`${attendanceAvg}%`}
                  subtitle={
                    safeAttendance.length === 0
                      ? "No records yet"
                      : `${safeAttendance.length} subjects tracked`
                  }
                  icon={BarChart3}
                  accentClass={
                    attendanceHealthy
                      ? "bg-emerald-500/12 text-emerald-600 dark:text-emerald-400"
                      : "bg-amber-500/12 text-amber-600 dark:text-amber-400"
                  }
                  badge={
                    safeAttendance.length === 0
                      ? undefined
                      : attendanceHealthy
                        ? "On track"
                        : "Below 75%"
                  }
                  badgeTone={attendanceHealthy ? "success" : "warning"}
                />

                <StatCard
                  href="/exams"
                  title="Upcoming Exams"
                  value={exams.length}
                  subtitle={
                    exams.length === 0
                      ? "No exams scheduled"
                      : `Next: ${exams[0]?.subject || "Scheduled"}`
                  }
                  icon={GraduationCap}
                  accentClass="bg-violet-500/12 text-violet-600 dark:text-violet-400"
                  badge={exams.length > 0 ? "Scheduled" : undefined}
                />

                <StatCard
                  href="/assignments"
                  title="Pending Tasks"
                  value={pendingAssignments.length}
                  subtitle={
                    pendingAssignments.length === 0
                      ? "All caught up!"
                      : `Next due ${formatDateLabel(pendingAssignments[0]?.dueDate)}`
                  }
                  icon={ClipboardList}
                  accentClass="bg-cyan-500/12 text-cyan-600 dark:text-cyan-400"
                  badge={pendingAssignments.length > 0 ? "Action needed" : "Clear"}
                  badgeTone={pendingAssignments.length > 0 ? "warning" : "success"}
                />
              </>
            )}
          </div>
        </section>
      </Reveal>

      {/* Today's Schedule & Upcoming Deadlines */}
      <Reveal delay={0.1}>
        <section className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
          {/* Today's Schedule */}
          <div className="card p-4 sm:p-7 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between gap-2 mb-3.5 sm:mb-5">
                <div className="flex items-center gap-2.5 sm:gap-3">
                  <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-xl sm:rounded-2xl bg-indigo-500/12 text-indigo-600 dark:text-indigo-400 flex items-center justify-center">
                    <Clock size={16} />
                  </div>
                  <div>
                    <h3 className="text-base font-semibold text-[var(--text)]">
                      Today&apos;s Schedule
                    </h3>
                    <p className="text-xs text-[var(--muted)]">{todayName}</p>
                  </div>
                </div>
                <Link
                  href="/timetable"
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--primary)] hover:underline"
                >
                  Full week <ArrowUpRight size={14} />
                </Link>
              </div>

              {loadingTimetable ? (
                <div className="space-y-3">
                  <Skeleton className="h-16 w-full rounded-2xl" />
                  <Skeleton className="h-16 w-full rounded-2xl" />
                </div>
              ) : todaysClasses.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-[var(--border)] bg-[var(--surface-muted)]/50 p-8 text-center">
                  <BookOpen
                    size={22}
                    className="mx-auto text-[var(--muted)] mb-2"
                  />
                  <p className="text-sm font-medium text-[var(--text)]">
                    No classes scheduled for {todayName}
                  </p>
                  <p className="text-xs text-[var(--muted)] mt-1">
                    Enjoy your free time or catch up on pending tasks.
                  </p>
                </div>
              ) : (
                <div className="space-y-2 sm:space-y-3">
                  {todaysClasses.slice(0, 4).map((cls, idx) => (
                    <div
                      key={cls._id || idx}
                      className="flex items-center justify-between gap-3 sm:gap-4 rounded-xl sm:rounded-2xl border border-[var(--border)] bg-[var(--surface-muted)]/55 px-3 py-2.5 sm:px-4 sm:py-3.5 hover:border-[var(--primary)]/40 transition"
                    >
                      <div className="flex items-center gap-3.5 min-w-0">
                        <div className="h-10 w-1 rounded-full bg-gradient-to-b from-[var(--primary)] to-[var(--accent)] shrink-0" />
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-[var(--text)] truncate">
                            {cls.subject}
                          </p>
                          <div className="flex items-center gap-3 text-xs text-[var(--muted)] mt-0.5">
                            <span className="inline-flex items-center gap-1">
                              <Clock size={12} />
                              {cls.startTime} – {cls.endTime}
                            </span>
                            {cls.room && (
                              <span className="inline-flex items-center gap-1">
                                <MapPin size={12} />
                                {cls.room}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                      <span className="shrink-0 rounded-lg bg-[var(--surface)] border border-[var(--border)] px-2.5 py-1 text-[11px] font-medium text-[var(--muted)]">
                        Class
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Upcoming Deadlines & Exams */}
          <div className="card p-4 sm:p-7 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between gap-2 mb-3.5 sm:mb-5">
                <div className="flex items-center gap-2.5 sm:gap-3">
                  <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-xl sm:rounded-2xl bg-violet-500/12 text-violet-600 dark:text-violet-400 flex items-center justify-center">
                    <ClipboardList size={16} />
                  </div>
                  <div>
                    <h3 className="text-base font-semibold text-[var(--text)]">
                      Upcoming Deadlines & Exams
                    </h3>
                    <p className="text-xs text-[var(--muted)]">
                      Priority items on your radar
                    </p>
                  </div>
                </div>
                <Link
                  href="/assignments"
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--primary)] hover:underline"
                >
                  View all <ArrowUpRight size={14} />
                </Link>
              </div>

              {loadingOverview || loadingExams ? (
                <div className="space-y-3">
                  <Skeleton className="h-16 w-full rounded-2xl" />
                  <Skeleton className="h-16 w-full rounded-2xl" />
                </div>
              ) : upcomingItems.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-[var(--border)] bg-[var(--surface-muted)]/50 p-8 text-center">
                  <CheckCircle2
                    size={22}
                    className="mx-auto text-emerald-500 mb-2"
                  />
                  <p className="text-sm font-medium text-[var(--text)]">
                    You&apos;re all caught up!
                  </p>
                  <p className="text-xs text-[var(--muted)] mt-1">
                    No pending assignments or upcoming exams right now.
                  </p>
                </div>
              ) : (
                <div className="space-y-2 sm:space-y-3">
                  {upcomingItems.map((item) => (
                    <Link
                      key={item.id}
                      href={item.href}
                      className="flex items-center justify-between gap-3 sm:gap-4 rounded-xl sm:rounded-2xl border border-[var(--border)] bg-[var(--surface-muted)]/55 px-3 py-2.5 sm:px-4 sm:py-3.5 hover:border-[var(--primary)]/40 transition group"
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span
                            className={`inline-flex items-center rounded-md px-2 py-0.5 text-[11px] font-semibold ${
                              item.type === "Exam"
                                ? "bg-violet-500/15 text-violet-600 dark:text-violet-400"
                                : "bg-cyan-500/15 text-cyan-700 dark:text-cyan-400"
                            }`}
                          >
                            {item.type}
                          </span>
                          <p className="text-sm font-semibold text-[var(--text)] truncate group-hover:text-[var(--primary)] transition">
                            {item.title}
                          </p>
                        </div>
                        <p className="text-xs text-[var(--muted)] mt-1 truncate">
                          {item.subject}
                        </p>
                      </div>

                      <div className="shrink-0 text-right">
                        <span className="inline-block rounded-lg bg-[var(--surface)] border border-[var(--border)] px-2.5 py-1 text-xs font-medium text-[var(--text)]">
                          {formatDateLabel(item.date)}
                        </span>
                      </div>
                    </Link>
                  ))}
                </div>
              )}
            </div>
          </div>
        </section>
      </Reveal>

      {/* Analytics Row */}
      <Reveal delay={0.15}>
        <section className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
          <div className="card p-4 sm:p-7">
            <div className="flex items-center justify-between gap-2 mb-4 sm:mb-6">
              <div>
                <h2 className="text-base font-semibold text-[var(--text)]">
                  Attendance Overview
                </h2>
                <p className="text-xs text-[var(--muted)] mt-0.5">
                  Subject-wise percentage with 75% target line
                </p>
              </div>
              <span className="rounded-full bg-[var(--surface-muted)] border border-[var(--border)] px-3 py-1 text-xs font-medium text-[var(--muted)]">
                Target: 75%
              </span>
            </div>

            {loadingCharts ? (
              <Skeleton className="h-64 w-full rounded-2xl" />
            ) : (
              <AttendanceChart data={safeAttendance} />
            )}
          </div>

          <div className="card p-4 sm:p-7">
            <div className="flex items-center justify-between gap-2 mb-4 sm:mb-6">
              <div>
                <h2 className="text-base font-semibold text-[var(--text)]">
                  Subject Distribution
                </h2>
                <p className="text-xs text-[var(--muted)] mt-0.5">
                  Attendance balance across enrolled courses
                </p>
              </div>
              <Link
                href="/attendance"
                className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--primary)] hover:underline"
              >
                Details <ArrowUpRight size={14} />
              </Link>
            </div>

            {loadingCharts ? (
              <Skeleton className="h-64 w-full rounded-2xl" />
            ) : (
              <AttendanceDonutChart data={safeAttendance} />
            )}
          </div>
        </section>
      </Reveal>

      {/* Latest Notice */}
      <Reveal delay={0.2}>
        <section className="card p-4 sm:p-7">
          <div className="flex items-center justify-between gap-2 mb-3 sm:mb-4">
            <div className="flex items-center gap-2.5 sm:gap-3">
              <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-xl sm:rounded-2xl bg-amber-500/12 text-amber-600 dark:text-amber-400 flex items-center justify-center">
                <Bell size={16} />
              </div>
              <div>
                <h2 className="text-base font-semibold text-[var(--text)]">
                  Latest Notice
                </h2>
                <p className="text-xs text-[var(--muted)]">
                  Campus & department announcements
                </p>
              </div>
            </div>

            <Link
              href="/notices"
              className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--primary)] hover:underline"
            >
              All notices <ArrowUpRight size={14} />
            </Link>
          </div>

          {loadingNotice ? (
            <Skeleton className="h-20 w-full rounded-2xl" />
          ) : notice ? (
            <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface-muted)]/60 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1.5">
                <p className="font-semibold text-base text-[var(--text)]">
                  {notice.title}
                </p>
                <p className="text-sm text-[var(--muted)] leading-relaxed">
                  {notice.message}
                </p>
              </div>
              {notice.date && (
                <span className="shrink-0 self-start sm:self-center rounded-xl bg-[var(--surface)] border border-[var(--border)] px-3 py-1.5 text-xs font-medium text-[var(--muted)]">
                  {formatDateLabel(notice.date)}
                </span>
              )}
            </div>
          ) : (
            <div className="rounded-2xl border border-dashed border-[var(--border)] bg-[var(--surface-muted)]/40 p-6 text-center">
              <p className="text-sm text-[var(--muted)]">
                No notices posted yet.
              </p>
            </div>
          )}
        </section>
      </Reveal>
    </div>
  );
}

// ---------------- STAT CARD ----------------
function StatCard({
  href,
  title,
  value,
  subtitle,
  icon: Icon,
  accentClass,
  badge,
  badgeTone = "neutral",
}) {
  const badgeColors = {
    success: "bg-emerald-500/12 text-emerald-600 dark:text-emerald-400",
    warning: "bg-amber-500/12 text-amber-600 dark:text-amber-400",
    neutral: "bg-[var(--surface-muted)] text-[var(--muted)]",
  };

  return (
    <Link href={href} className="block group">
      <motion.div
        whileHover={{ y: -4 }}
        whileTap={{ scale: 0.985 }}
        className="card card-glow h-full p-3.5 sm:p-6 flex flex-col justify-between transition-all cursor-pointer"
      >
        <div className="flex items-center justify-between gap-1.5 sm:gap-2">
          <div
            className={`w-8 h-8 sm:w-10 sm:h-10 rounded-xl sm:rounded-2xl flex items-center justify-center ${accentClass}`}
          >
            <Icon size={17} />
          </div>

          {badge ? (
            <span
              className={`inline-flex items-center gap-1 rounded-full px-2 sm:px-2.5 py-0.5 text-[10px] sm:text-[11px] font-semibold ${badgeColors[badgeTone]}`}
            >
              {badgeTone === "warning" && <AlertTriangle size={10} />}
              {badge}
            </span>
          ) : (
            <ArrowUpRight
              size={15}
              className="text-[var(--muted)] opacity-0 group-hover:opacity-100 transition"
            />
          )}
        </div>

        <div className="mt-3 sm:mt-5">
          <p className="text-[10px] sm:text-xs font-medium uppercase tracking-wider text-[var(--muted)] truncate">
            {title}
          </p>
          <p className="text-2xl sm:text-3xl font-bold tracking-tight text-[var(--text)] mt-0.5 sm:mt-1 tabular-nums">
            {value}
          </p>
        </div>

        <p className="text-[11px] sm:text-xs text-[var(--muted)] mt-2 sm:mt-3 truncate">{subtitle}</p>
      </motion.div>
    </Link>
  );
}
