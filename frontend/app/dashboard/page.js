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

    const fetchNotice = async () => {
      try {
        const res = await fetch("http://localhost:5000/api/notices", {
          headers: { Authorization: `Bearer ${token}` },
        });

        const data = await res.json();
        if (data.length > 0) setNotice(data[0]);
        else setNotice(null);
      } catch (err) {
        console.error("Failed to fetch notice", err);
      }
    };

    fetchNotice();
  }, [token, pathname]);

  useEffect(() => {
    if (!token) return;

    const fetchAssignments = async () => {
      try {
        const res = await fetch("http://localhost:5000/api/assignments", {
          headers: { Authorization: `Bearer ${token}` },
        });

        const data = await res.json();
        setAssignments(data);
      } catch (err) {
        console.error("Failed to fetch assignments", err);
      }
    };

    fetchAssignments();
  }, [token, pathname]);

  useEffect(() => {
    if (!token) return;

    const fetchAttendance = async () => {
      try {
        const res = await fetch(
          "http://localhost:5000/api/attendance/summary",
          {
            headers: { Authorization: `Bearer ${token}` },
          },
        );

        const data = await res.json();
        setAttendanceSummary(data);
      } catch (err) {
        console.error("Failed to fetch attendance", err);
      }
    };

    fetchAttendance();
  }, [token, pathname]);

  useEffect(() => {
    if (!token) return;

    const fetchTimetable = async () => {
      try {
        const res = await fetch("http://localhost:5000/api/timetable", {
          headers: { Authorization: `Bearer ${token}` },
        });

        const data = await res.json();
        setTimetable(data);
      } catch (err) {
        console.error("Failed to fetch timetable", err);
      }
    };

    fetchTimetable();
  }, [token, pathname]);

  if (!user)
    return <p className="p-6 text-slate-900 dark:text-white">Loading...</p>;

  const today = new Date().toLocaleString("en-US", { weekday: "long" });
  const todaysClasses = timetable.filter((c) => c.day === today);

  return (
    <div className="space-y-14">
      {/* Hero */}
      <div
        className="relative overflow-hidden 
bg-gradient-to-br from-indigo-600 via-purple-600 to-fuchsia-600 
text-white p-10 rounded-[2.5rem]
shadow-[0_20px_80px_rgba(99,102,241,0.4)]
dark:shadow-[0_20px_80px_rgba(99,102,241,0.25)]"
      >
        <div className="absolute -inset-10 bg-gradient-to-r from-indigo-500/40 via-purple-500/40 to-pink-500/40 blur-3xl opacity-40" />
        <div className="relative">
          <h1 className="text-4xl font-bold tracking-tight">
            Welcome back, {user.name} 👋
          </h1>
          <p className="text-white/80 mt-2 text-lg">
            Here’s your productivity snapshot for today
          </p>
        </div>
      </div>

      {/* Overview */}
      <div>
        <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-zinc-100 mb-6">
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
        <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-zinc-100 mb-6">
          Analytics
        </h2>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <SectionCard title="📊 Attendance Overview">
            <AttendanceChart data={attendanceSummary} />
          </SectionCard>

          <SectionCard title="🎯 Subject Distribution">
            <AttendanceDonutChart data={attendanceSummary} />
          </SectionCard>
        </div>
      </div>

      {/* Notices */}
      <div>
        <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-zinc-100 mb-6">
          Latest Notices
        </h2>

        <div className="bg-white/80 dark:bg-zinc-900/80 backdrop-blur-xl p-8 rounded-3xl border border-slate-200/60 dark:border-zinc-800/60 shadow-[0_10px_40px_rgba(0,0,0,0.05)] dark:shadow-[0_10px_40px_rgba(0,0,0,0.6)] space-y-4">
          {notice ? (
            <div className="space-y-2">
              <p className="font-semibold text-xl text-slate-900 dark:text-white">
                {notice.title}
              </p>
              <p className="text-slate-700 dark:text-zinc-300 leading-relaxed">
                {notice.message}
              </p>
              <p className="text-sm text-slate-500 dark:text-zinc-400">
                {notice.date}
              </p>
            </div>
          ) : (
            <p className="text-slate-500 dark:text-zinc-400">No notices yet</p>
          )}
        </div>
      </div>
    </div>
  );

  function Card({ title, value, subtitle }) {
    return (
      <div
        className="
        bg-white/80 dark:bg-zinc-900/80 backdrop-blur-xl
        border border-slate-200/60 dark:border-zinc-800/60
        p-7 rounded-3xl
        shadow-[0_8px_30px_rgba(0,0,0,0.04)]
        dark:shadow-[0_8px_30px_rgba(0,0,0,0.6)]
        hover:-translate-y-1 hover:shadow-xl
        transition-all duration-300
        cursor-pointer group
      "
      >
        <p className="text-slate-500 dark:text-zinc-400 text-sm font-medium group-hover:text-indigo-500 transition">
          {title}
        </p>

        <h2 className="text-4xl font-bold mt-3 text-slate-900 dark:text-white tracking-tight">
          {value}
        </h2>

        <p className="text-slate-500 dark:text-zinc-500 text-sm mt-2">
          {subtitle}
        </p>
      </div>
    );
  }

  function SectionCard({ title, children }) {
    return (
      <div className="bg-white/80 dark:bg-zinc-900/80 backdrop-blur-xl p-8 rounded-3xl border border-slate-200/60 dark:border-zinc-800/60 shadow-[0_10px_40px_rgba(0,0,0,0.05)] dark:shadow-[0_10px_40px_rgba(0,0,0,0.6)]">
        <h2 className="text-lg font-semibold mb-4 text-slate-900 dark:text-white">
          {title}
        </h2>
        {children}
      </div>
    );
  }
}
