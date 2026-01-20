"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";

export default function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);

  const logout = () => {
    localStorage.clear();
    router.push("/login");
  };

  const navItems = [
    { name: "Dashboard", path: "/dashboard" },
    { name: "Timetable", path: "/timetable" },
    { name: "Attendance", path: "/attendance" },
    { name: "Exams", path: "/exams" },
    { name: "Assignments", path: "/assignments" },
    { name: "Notices", path: "/notices" },
  ];

  return (
    <header className="sticky top-0 z-50 bg-white/70 backdrop-blur-lg border-b border-gray-200">
      <div className="max-w-7xl mx-auto px-6 py-3 flex items-center justify-between">

        {/* Logo */}
        <div className="text-2xl font-bold text-indigo-600">
          UniPulse
        </div>

        {/* Navigation */}
        <nav className="hidden md:flex gap-2">
          {navItems.map((item) => (
            <Link
              key={item.path}
              href={item.path}
              className={`px-4 py-2 rounded-xl text-sm font-medium transition
                ${
                  pathname === item.path
                    ? "bg-indigo-600 text-white shadow"
                    : "text-gray-600 hover:bg-gray-100"
                }`}
            >
              {item.name}
            </Link>
          ))}
        </nav>

        {/* Right side */}
        <div className="relative">
          <button
            onClick={() => setOpen(!open)}
            className="flex items-center gap-2 bg-gray-100 hover:bg-gray-200 px-3 py-2 rounded-full transition"
          >
            <div className="w-8 h-8 bg-indigo-600 text-white flex items-center justify-center rounded-full font-bold">
              R
            </div>
            <span className="text-sm font-medium text-gray-700 hidden md:block">
              Rudraksh
            </span>
          </button>

          {/* Dropdown */}
          {open && (
            <div className="absolute right-0 mt-3 w-48 bg-white rounded-2xl shadow-lg border p-2 space-y-1 animate-fade-in">
              <button className="w-full text-left px-3 py-2 rounded-lg hover:bg-gray-100 text-sm">
                👤 Profile
              </button>

              <button className="w-full text-left px-3 py-2 rounded-lg hover:bg-gray-100 text-sm">
                ⚙ Settings
              </button>

              <button
                onClick={logout}
                className="w-full text-left px-3 py-2 rounded-lg hover:bg-red-50 text-red-600 text-sm"
              >
                🚪 Logout
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
