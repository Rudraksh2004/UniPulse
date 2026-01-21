"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";

const navItems = [
  { name: "Dashboard", href: "/dashboard" },
  { name: "Timetable", href: "/timetable" },
  { name: "Attendance", href: "/attendance" },
  { name: "Exams", href: "/exams" },
  { name: "Assignments", href: "/assignments" },
  { name: "Notices", href: "/notices" },
];

export default function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const [user, setUser] = useState(null);

  useEffect(() => {
    const u = localStorage.getItem("user");
    if (u) setUser(JSON.parse(u));
  }, []);

  const logout = () => {
    localStorage.clear();
    router.push("/login");
  };

  return (
    <nav className="sticky top-0 z-50 bg-white/70 backdrop-blur-xl border-b border-gray-200">
      <div className="max-w-7xl mx-auto px-6 py-3 flex items-center justify-between">
        
        {/* Logo */}
        <div className="text-2xl font-bold text-indigo-600">
          UniPulse
        </div>

        {/* Links */}
        <div className="hidden md:flex gap-2">
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={`px-4 py-2 rounded-xl text-sm font-medium transition
              ${
                pathname === item.href
                  ? "bg-indigo-100 text-indigo-600"
                  : "text-gray-600 hover:bg-gray-100"
              }`}
            >
              {item.name}
            </Link>
          ))}
        </div>

        {/* Right */}
        <div className="flex items-center gap-4">
          {user && (
            <div className="text-right hidden sm:block">
              <p className="text-sm font-semibold">{user.name}</p>
              <p className="text-xs text-gray-500">{user.email}</p>
            </div>
          )}

          <div className="w-10 h-10 bg-indigo-600 text-white rounded-full flex items-center justify-center font-bold">
            {user?.name?.[0]}
          </div>

          <button
            onClick={logout}
            className="text-red-500 hover:text-red-600 transition"
          >
            Logout →
          </button>
        </div>
      </div>
    </nav>
  );
}
