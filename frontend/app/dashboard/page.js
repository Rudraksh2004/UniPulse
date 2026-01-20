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

  const pathname = usePathname(); // 👈 Important for syncing

  // Load user + token once
  useEffect(() => {
    const storedUser = localStorage.getItem("user");
    const storedToken = localStorage.getItem("token");

    if (storedUser) setUser(JSON.parse(storedUser));
    if (storedToken) setToken(storedToken);
  }, []);

  // Fetch latest notice (runs again when returning to /dashboard)
  useEffect(() => {
    if (!token) return;

    const fetchNotice = async () => {
      try {
        const res = await fetch("http://localhost:5000/api/notices", {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        const data = await res.json();
        if (data.length > 0) setNotice(data[0]);
        else setNotice(null);
      } catch (err) {
        console.error("Failed to fetch notice", err);
      }
    };

    fetchNotice();
  }, [token, pathname]); // 👈 KEY FIX

  // Fetch assignments (also reruns on route change)
  useEffect(() => {
    if (!token) return;

    const fetchAssignments = async () => {
      try {
        const res = await fetch("http://localhost:5000/api/assignments", {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        const data = await res.json();
        setAssignments(data);
      } catch (err) {
        console.error("Failed to fetch assignments", err);
      }
    };

    fetchAssignments();
  }, [token, pathname]); // 👈 KEY FIX

  // Fetch attendance summary
  useEffect(() => {
    if (!token) return;

    const fetchAttendance = async () => {
      try {
        const res = await fetch(
          "http://localhost:5000/api/attendance/summary",
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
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

  // Fetch timetable
  useEffect(() => {
    if (!token) return;

    const fetchTimetable = async () => {
      try {
        const res = await fetch("http://localhost:5000/api/timetable", {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        const data = await res.json();
        setTimetable(data);
      } catch (err) {
        console.error("Failed to fetch timetable", err);
      }
    };

    fetchTimetable();
  }, [token, pathname]);

  if (!user) return <p className="p-6">Loading...</p>;
  const today = new Date().toLocaleString("en-US", { weekday: "long" });
  const todaysClasses = timetable.filter((c) => c.day === today);

  return (
    <div className="space-y-10">
      {/* Hero Header */}
      <div className="bg-gradient-to-br from-black to-gray-800 text-white p-8 rounded-3xl shadow-lg">
        <h1 className="text-4xl font-bold tracking-tight">
          Welcome back, {user.name} 👋
        </h1>
        <p className="text-gray-300 mt-2">
          Here’s your productivity snapshot for today
        </p>
      </div>

      {/* Stats Section */}
      <div>
        <h2 className="text-lg font-semibold text-gray-800 mb-4">Overview</h2>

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

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Bar Chart */}
        <div className="bg-white p-6 rounded-2xl shadow">
          <h2 className="text-xl font-semibold mb-4">📊 Attendance Overview</h2>
          <AttendanceChart data={attendanceSummary} />
        </div>

        {/* Donut Chart */}
        <div className="bg-white p-6 rounded-2xl shadow">
          <h2 className="text-xl font-semibold mb-4">
            🎯 Subject Distribution
          </h2>
          <AttendanceDonutChart data={attendanceSummary} />
        </div>
      </div>

      {/* Notices Section */}
      <div>
        <h2 className="text-lg font-semibold text-gray-800 mb-4">
          Latest Notices
        </h2>

        <div className="bg-white/80 backdrop-blur p-6 rounded-3xl shadow space-y-4">
          {notice ? (
            <div className="space-y-2">
              <p className="font-semibold text-lg text-gray-900">
                {notice.title}
              </p>
              <p className="text-gray-700">{notice.message}</p>
              <p className="text-sm text-gray-500">{notice.date}</p>
            </div>
          ) : (
            <p className="text-gray-600">No notices yet</p>
          )}
        </div>
      </div>
    </div>
  );

  function Card({ title, value, subtitle }) {
    return (
      <div className="bg-white/80 backdrop-blur p-6 rounded-3xl shadow-md hover:shadow-xl hover:-translate-y-1 transition-all duration-200 cursor-pointer border border-gray-100">
        <p className="text-gray-700 text-sm font-medium">{title}</p>

        <h2 className="text-5xl font-bold mt-3 text-gray-900 tracking-tight">
          {value}
        </h2>

        <p className="text-gray-600 text-sm mt-2">{subtitle}</p>
      </div>
    );
  }
}
