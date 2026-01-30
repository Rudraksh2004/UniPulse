"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import Link from "next/link";
import { motion } from "framer-motion";

import { useAuth } from "../../context/AuthContext";

import AttendanceChart from "../../components/AttendanceChart";
import AttendanceDonutChart from "../../components/AttendanceDonutChart";
import Skeleton from "../../components/ui/Skeleton";
import Reveal from "../../components/ui/Reveal";

export default function Dashboard() {
  const { user, token: contextToken } = useAuth();
  const router = useRouter();

  // ✅ SAFE TOKEN FIX (context OR localStorage)
  const token =
    contextToken ||
    (typeof window !== "undefined" ? localStorage.getItem("token") : null);

  const [notice, setNotice] = useState(null);
  const [assignments, setAssignments] = useState([]);
  const [attendanceSummary, setAttendanceSummary] = useState([]);
  const [timetable, setTimetable] = useState([]);

  const [loadingOverview, setLoadingOverview] = useState(true);
  const [loadingCharts, setLoadingCharts] = useState(true);
  const [loadingNotice, setLoadingNotice] = useState(true);

  const pathname = usePathname();

  // Redirect if not logged in
  useEffect(() => {
    if (!user && !token) {
      router.push("/login");
    }
  }, [user, token, router]);

  // ============================
  // FETCH NOTICE
  // ============================
  useEffect(() => {
    if (!token) return;

    fetch("http://localhost:5000/api/notices", {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => res.json())
      .then((data) => setNotice(data?.[0] || null))
      .finally(() => setLoadingNotice(false))
      .catch(console.error);
  }, [token, pathname]);

  // ============================
  // FETCH ASSIGNMENTS
  // ============================
  useEffect(() => {
    if (!token) return;

    fetch("http://localhost:5000/api/assignments", {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => res.json())
      .then(setAssignments)
      .finally(() => setLoadingOverview(false))
      .catch(console.error);
  }, [token, pathname]);

  // ============================
  // FETCH ATTENDANCE
  // ============================
  useEffect(() => {
    if (!token) return;

    fetch("http://localhost:5000/api/attendance/summary", {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => res.json())
      .then(setAttendanceSummary)
      .finally(() => setLoadingCharts(false))
      .catch(console.error);
  }, [token, pathname]);

  // ============================
  // FETCH TIMETABLE
  // ============================
  useEffect(() => {
    if (!token) return;

    fetch("http://localhost:5000/api/timetable", {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => res.json())
      .then(setTimetable)
      .catch(console.error);
  }, [token, pathname]);

  if (!user) {
    return <div className="p-10">Loading dashboard...</div>;
  }

  const today = new Date().toLocaleString("en-US", { weekday: "long" });
  const todaysClasses = timetable.filter((c) => c.day === today);

  return (
    <div className="space-y-16">
      {/* Hero */}
      <div className="relative overflow-hidden bg-gradient-to-r from-[var(--primary)] via-[var(--secondary)] to-[var(--accent)] text-white p-12 rounded-[2.8rem] shadow-xl">
        <div className="absolute inset-0 bg-black/10" />
        <div className="relative space-y-2">
          <h1 className="text-4xl font-bold tracking-tight">
            Welcome back, {user.name} 👋
          </h1>
          <p className="text-white/90 text-lg">
            Here’s your productivity snapshot for today
          </p>
        </div>
      </div>

      {/* Overview */}
      <Reveal>
        <div className="space-y-6">
          <h2 className="text-2xl font-semibold tracking-tight text-[var(--text)]">
            Overview
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {loadingOverview ? (
              Array.from({ length: 4 }).map((_, i) => (
                <div
                  key={i}
                  className="bg-[var(--surface)] border border-[var(--border)] p-8 rounded-3xl space-y-4"
                >
                  <Skeleton className="h-4 w-1/2" />
                  <Skeleton className="h-10 w-2/3" />
                  <Skeleton className="h-4 w-1/3" />
                </div>
              ))
            ) : (
              <>
                <Reveal delay={0.1}>
                  <Link href="/timetable">
                    <Card
                      title="📅 Classes Today"
                      value={todaysClasses.length}
                      subtitle={
                        todaysClasses.length > 0
                          ? todaysClasses
                              .map((c) => c.subject)
                              .slice(0, 3)
                              .join(", ")
                          : "No classes"
                      }
                    />
                  </Link>
                </Reveal>

                <Reveal delay={0.2}>
                  <Link href="/attendance">
                    <Card
                      title="📊 Attendance"
                      value={
                        attendanceSummary.length === 0
                          ? "0%"
                          : `${Math.round(
                              attendanceSummary.reduce(
                                (acc, s) => acc + Number(s.percentage),
                                0,
                              ) / attendanceSummary.length,
                            )}%`
                      }
                      subtitle="Overall"
                    />
                  </Link>
                </Reveal>

                <Reveal delay={0.3}>
                  <Link href="/exams">
                    <Card
                      title="🧪 Upcoming Exams"
                      value="2"
                      subtitle="This week"
                    />
                  </Link>
                </Reveal>

                <Reveal delay={0.4}>
                  <Link href="/assignments">
                    <Card
                      title="📝 Pending Assignments"
                      value={
                        assignments.filter((a) => a.status === "pending").length
                      }
                      subtitle="Due soon"
                    />
                  </Link>
                </Reveal>
              </>
            )}
          </div>
        </div>
      </Reveal>

      {/* Analytics */}
      <Reveal>
        <div className="space-y-6">
          <h2 className="text-2xl font-semibold tracking-tight text-[var(--text)]">
            Analytics
          </h2>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {loadingCharts ? (
              Array.from({ length: 2 }).map((_, i) => (
                <div
                  key={i}
                  className="bg-[var(--surface)] border border-[var(--border)] p-8 rounded-3xl space-y-4"
                >
                  <Skeleton className="h-6 w-1/2" />
                  <Skeleton className="h-40 w-full" />
                </div>
              ))
            ) : (
              <>
                <motion.div
                  whileHover={{ y: -3 }}
                  className="bg-[var(--surface)] border border-[var(--border)] p-8 rounded-3xl shadow-lg"
                >
                  <h2 className="text-lg font-semibold mb-4 text-[var(--text)]">
                    📊 Attendance Overview
                  </h2>
                  <AttendanceChart data={attendanceSummary} />
                </motion.div>

                <motion.div
                  whileHover={{ y: -3 }}
                  className="bg-[var(--surface)] border border-[var(--border)] p-8 rounded-3xl shadow-lg"
                >
                  <h2 className="text-lg font-semibold mb-4 text-[var(--text)]">
                    🎯 Subject Distribution
                  </h2>
                  <AttendanceDonutChart data={attendanceSummary} />
                </motion.div>
              </>
            )}
          </div>
        </div>
      </Reveal>

      {/* Notices */}
      <Reveal>
        <div className="space-y-6">
          <h2 className="text-2xl font-semibold tracking-tight text-[var(--text)]">
            Latest Notices
          </h2>

          <div className="bg-[var(--surface)] border border-[var(--border)] p-8 rounded-3xl shadow-lg space-y-4">
            {loadingNotice ? (
              <>
                <Skeleton className="h-6 w-2/3" />
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-5/6" />
              </>
            ) : notice ? (
              <div className="space-y-2">
                <p className="font-semibold text-xl text-[var(--text)]">
                  {notice.title}
                </p>
                <p className="text-[var(--muted)] leading-relaxed">
                  {notice.message}
                </p>
                <p className="text-sm text-[var(--muted)]">{notice.date}</p>
              </div>
            ) : (
              <p className="text-[var(--muted)] italic">No notices yet</p>
            )}
          </div>
        </div>
      </Reveal>
    </div>
  );

  function Card({ title, value, subtitle }) {
    return (
      <motion.div
        whileHover={{ y: -4 }}
        whileTap={{ scale: 0.98 }}
        transition={{ type: "spring", stiffness: 300, damping: 22 }}
        className="
  card-glow
  bg-[var(--surface)]
  border border-[var(--border)]
  p-8 rounded-3xl
  shadow-lg
  transition-all duration-300
  cursor-pointer group
"
      >
        <p className="text-[var(--muted)] text-sm font-medium group-hover:text-[var(--primary)] transition">
          {title}
        </p>

        <h2 className="text-4xl font-bold mt-3 text-[var(--text)] tracking-tight">
          {value}
        </h2>

        <p className="text-[var(--muted)] text-sm mt-2">{subtitle}</p>
      </motion.div>
    );
  }
}
