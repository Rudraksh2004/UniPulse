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

const API = process.env.NEXT_PUBLIC_API_URL;

export default function Dashboard() {
  const { user, token: contextToken } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  // ✅ SAFE TOKEN (context OR localStorage)
  const token =
    contextToken ||
    (typeof window !== "undefined" ? localStorage.getItem("token") : null);

  // ---------------- STATE ----------------
  const [notice, setNotice] = useState(null);
  const [assignments, setAssignments] = useState([]);
  const [attendanceSummary, setAttendanceSummary] = useState([]);
  const [timetable, setTimetable] = useState([]);

  const [loadingOverview, setLoadingOverview] = useState(true);
  const [loadingCharts, setLoadingCharts] = useState(true);
  const [loadingNotice, setLoadingNotice] = useState(true);
  const [exams, setExams] = useState([]);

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

    fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/exams`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => res.json())
      .then((data) => {
        setExams(Array.isArray(data) ? data : []);
      })
      .catch(() => setExams([]));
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
      .catch(console.error);
  }, [token, pathname]);

  // ---------------- SAFETY NORMALIZATION ----------------
  const safeAttendance = Array.isArray(attendanceSummary)
    ? attendanceSummary
    : [];

  const safeTimetable = Array.isArray(timetable) ? timetable : [];

  // ---------------- DERIVED DATA ----------------
  const today = new Date().toLocaleString("en-US", { weekday: "long" });

  const todaysClasses = safeTimetable.filter((c) => c?.day === today);

  const attendancePercentage =
    safeAttendance.length === 0
      ? "0%"
      : `${Math.round(
          safeAttendance.reduce(
            (acc, s) => acc + Number(s?.percentage || 0),
            0,
          ) / safeAttendance.length,
        )}%`;

  // ---------------- LOADING ----------------
  if (!user) {
    return <div className="p-10">Loading dashboard...</div>;
  }

  // ---------------- UI ----------------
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

                <Link href="/attendance">
                  <Card
                    title="📊 Attendance"
                    value={attendancePercentage}
                    subtitle="Overall"
                  />
                </Link>

                <Link href="/exams">
                  <Card
                    title="🧪 Upcoming Exams"
                    value={exams.length}
                    subtitle={exams.length === 0 ? "No exams" : "Scheduled"}
                  />
                </Link>

                <Link href="/assignments">
                  <Card
                    title="📝 Pending Assignments"
                    value={
                      assignments.filter((a) => a?.status === "pending").length
                    }
                    subtitle="Due soon"
                  />
                </Link>
              </>
            )}
          </div>
        </div>
      </Reveal>

      {/* Analytics */}
      <Reveal>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <motion.div className="bg-[var(--surface)] border border-[var(--border)] p-8 rounded-3xl shadow-lg">
            <h2 className="text-lg font-semibold mb-4 text-[var(--text)]">
              📊 Attendance Overview
            </h2>
            <AttendanceChart data={safeAttendance} />
          </motion.div>

          <motion.div className="bg-[var(--surface)] border border-[var(--border)] p-8 rounded-3xl shadow-lg">
            <h2 className="text-lg font-semibold mb-4 text-[var(--text)]">
              🎯 Subject Distribution
            </h2>
            <AttendanceDonutChart data={safeAttendance} />
          </motion.div>
        </div>
      </Reveal>

      {/* Notices */}
      <Reveal>
        <div className="space-y-6">
          <h2 className="text-2xl font-semibold tracking-tight text-[var(--text)]">
            Latest Notices
          </h2>

          <div className="bg-[var(--surface)] border border-[var(--border)] p-8 rounded-3xl shadow-lg">
            {loadingNotice ? (
              <Skeleton className="h-20 w-full" />
            ) : notice ? (
              <>
                <p className="font-semibold text-xl">{notice.title}</p>
                <p className="text-[var(--muted)]">{notice.message}</p>
                <p className="text-sm text-[var(--muted)]">{notice.date}</p>
              </>
            ) : (
              <p className="text-[var(--muted)] italic">No notices yet</p>
            )}
          </div>
        </div>
      </Reveal>
    </div>
  );
}

// ---------------- CARD ----------------
function Card({ title, value, subtitle }) {
  return (
    <motion.div
      whileHover={{ y: -4 }}
      whileTap={{ scale: 0.98 }}
      className="card-glow bg-[var(--surface)] border border-[var(--border)] p-8 rounded-3xl shadow-lg transition-all cursor-pointer"
    >
      <p className="text-[var(--muted)] text-sm">{title}</p>
      <h2 className="text-4xl font-bold mt-3 text-[var(--text)]">{value}</h2>
      <p className="text-[var(--muted)] text-sm mt-2">{subtitle}</p>
    </motion.div>
  );
}
