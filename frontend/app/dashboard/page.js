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
      <div
        className="
  bg-linear-to-r 
  from-[#4F46E5] to-[#6366F1]
  dark:from-[#6366F1] dark:to-[#38BDF8]
  text-white p-10 rounded-3xl
  shadow-xl
"
      >
        <h1 className="text-4xl font-bold">Welcome back, {user.name} 👋</h1>
        <p className="text-white/80 mt-2 text-lg">
          Here’s your productivity snapshot for today
        </p>
      </div>

      {/* Overview */}
      <section>
        <h2 className="text-2xl font-semibold mb-6 text-[#4F46E5] dark:text-[#38BDF8]">
          Overview
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <Link href="/timetable">
            <Card
              title="📅 Classes Today"
              value={todaysClasses.length}
              subtitle="Today"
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
      </section>

      {/* Analytics */}
      <section>
        <h2 className="text-2xl font-semibold mb-6">Analytics</h2>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="card">
            <h3 className="font-semibold mb-4">📊 Attendance Overview</h3>
            <AttendanceChart data={attendanceSummary} />
          </div>

          <div className="card">
            <h3 className="font-semibold mb-4">🎯 Subject Distribution</h3>
            <AttendanceDonutChart data={attendanceSummary} />
          </div>
        </div>
      </section>

      {/* Notices */}
      <section>
        <h2 className="text-2xl font-semibold mb-6">Latest Notices</h2>

        <div className="card">
          {notice ? (
            <>
              <h3 className="text-xl font-semibold">{notice.title}</h3>
              <p className="text-slate-600 dark:text-slate-300">
                {notice.message}
              </p>
              <p className="text-sm text-slate-500 mt-2">{notice.date}</p>
            </>
          ) : (
            <p className="text-slate-500">No notices yet</p>
          )}
        </div>
      </section>
    </div>
  );

  function Card({ title, value, subtitle }) {
    return (
      <div
        className="
  bg-white dark:bg-[#0F172A]
  border border-slate-200 dark:border-slate-800
  p-7 rounded-2xl
  shadow-sm
  hover:border-[#22C55E] dark:hover:border-[#38BDF8]
  transition-all duration-300
  cursor-pointer
"
      >
        <p className="text-sm text-slate-500 dark:text-slate-400">{title}</p>

        <h2 className="text-4xl font-bold mt-2 text-slate-900 dark:text-white">
          {value}
        </h2>

        <p className="text-sm text-slate-500 mt-1 dark:text-slate-400">
          {subtitle}
        </p>
      </div>
    );
  }
}
