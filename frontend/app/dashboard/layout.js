"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";

export default function DashboardLayout({ children }) {
  const router = useRouter();

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    router.push("/login");
  };

  return (
    <div className="flex min-h-screen">
      {/* Sidebar */}
      <aside className="w-64 bg-black text-white p-6 space-y-4">
        <h1 className="text-2xl font-bold">UniPulse</h1>

        <nav className="space-y-2">
          <Link href="/dashboard">Dashboard</Link><br />
          <Link href="/timetable">Timetable</Link><br />
          <Link href="/attendance">Attendance</Link><br />
          <Link href="/exams">Exams</Link><br />
          <Link href="/assignments">Assignments</Link><br />
          <Link href="/notices">Notices</Link>
        </nav>

        <button
          onClick={logout}
          className="mt-6 bg-red-500 px-3 py-1 rounded"
        >
          Logout
        </button>
      </aside>

      {/* Main */}
      <main className="flex-1 bg-gray-100 p-6">
        {children}
      </main>
    </div>
  );
}
