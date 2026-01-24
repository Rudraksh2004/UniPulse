"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import Link from "next/link";
import AttendanceChart from "../../components/AttendanceChart";
import AttendanceDonutChart from "../../components/AttendanceDonutChart";

export default function Dashboard() {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [notice, setNotice] = useState(null);
  const [assignments, setAssignments] = useState([]);
  const [attendanceSummary, setAttendanceSummary] = useState([]);
  const [timetable, setTimetable] = useState([]);

  const pathname = usePathname();

  useEffect(() => {
    const storedUser = localStorage.getItem("user");
    const storedToken = localStorage.getItem("token");

    if (storedUser) setUser(JSON.parse(storedUser));
    if (storedToken) setToken(storedToken);
  }, []);

  useEffect(() => {
    if (!token) return;

    fetch("http://localhost:5000/api/notices", {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => res.json())
      .then((data) => setNotice(data?.[0] || null))
      .catch(console.error);
  }, [token, pathname]);

  useEffect(() => {
    if (!token) return;

    fetch("http://localhost:5000/api/assignments", {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => res.json())
      .then(setAssignments)
      .catch(console.error);
  }, [token, pathname]);

  useEffect(() => {
    if (!token) return;

    fetch("http://localhost:5000/api/attendance/summary", {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => res.json())
      .then(setAttendanceSummary)
      .catch(console.error);
  }, [token, pathname]);

  useEffect(() => {
    if (!token) return;

    fetch("http://localhost:5000/api/timetable", {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => res.json())
      .then(setTimetable)
      .catch(console.error);
  }, [token, pathname]);

  if (!user) return <p className="p-6">Loading...</p>;

  const today = new Date().toLocaleString("en-US", { weekday: "long" });
  const todaysClasses = timetable.filter((c) => c.day === today);

  return (
    <div className="space-y-14">
      {/* Hero */}
      <div className="relative overflow-hidden bg-gradient-to-r from-[var(--primary)] via-[var(--secondary)] to-[var(--accent)] text-white p-10 rounded-[2.5rem] shadow-xl">
        <div className="absolute inset-0 bg-black/10" />
        <div className="relative">
          <h1 className="text-4xl font-bold tracking-tight">
            Welcome back, {user.name} 👋
          </h1>
          <p className="text-white/90 mt-2 text-lg">
            Here’s your productivity snapshot for today
          </p>
        </div>
      </div>

      {/* Overview */}
      <div>
        <h2 className="text-2xl font-semibold tracking-tight text-[var(--text)] mb-6">
          Overview
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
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

          <Link href="/exams">
            <Card title="🧪 Upcoming Exams" value="2" subtitle="This week" />
          </Link>

          <Link href="/assignments">
            <Card
              title="📝 Pending Assignments"
              value={assignments.filter((a) => a.status === "pending").length}
              subtitle="Due soon"
            />
          </Link>
        </div>
      </div>

      {/* Analytics */}
      <div>
        <h2 className="text-2xl font-semibold tracking-tight text-[var(--text)] mb-6">
          Analytics
        </h2>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-[var(--surface)] border border-white/10 p-8 rounded-3xl shadow-lg">
            <h2 className="text-lg font-semibold mb-4 text-[var(--text)]">
              📊 Attendance Overview
            </h2>
            <AttendanceChart data={attendanceSummary} />
          </div>

          <div className="bg-[var(--surface)] border border-white/10 p-8 rounded-3xl shadow-lg">
            <h2 className="text-lg font-semibold mb-4 text-[var(--text)]">
              🎯 Subject Distribution
            </h2>
            <AttendanceDonutChart data={attendanceSummary} />
          </div>
        </div>
      </div>

      {/* Notices */}
      <div>
        <h2 className="text-2xl font-semibold tracking-tight text-[var(--text)] mb-6">
          Latest Notices
        </h2>

        <div className="bg-[var(--surface)] border border-white/10 p-8 rounded-3xl shadow-lg space-y-4">
          {notice ? (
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
            <p className="text-[var(--muted)]">No notices yet</p>
          )}
        </div>
      </div>
    </div>
  );

  function Card({ title, value, subtitle }) {
    return (
      <div
        className="
        bg-[var(--surface)]
        border border-white/10
        p-7 rounded-3xl
        shadow-lg hover:-translate-y-1 hover:shadow-xl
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
      </div>
    );
  }
}
