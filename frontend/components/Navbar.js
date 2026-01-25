"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  LayoutDashboard,
  CalendarDays,
  BarChart3,
  GraduationCap,
  ClipboardList,
  Bell,
  Moon,
  Sun,
  LogOut,
  ChevronDown,
  User,
} from "lucide-react";

const navItems = [
  { name: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { name: "Timetable", href: "/timetable", icon: CalendarDays },
  { name: "Attendance", href: "/attendance", icon: BarChart3 },
  { name: "Exams", href: "/exams", icon: GraduationCap },
  { name: "Assignments", href: "/assignments", icon: ClipboardList },
  { name: "Notices", href: "/notices", icon: Bell },
];

export default function Navbar() {
  const pathname = usePathname();
  const router = useRouter();

  const [user, setUser] = useState(null);
  const [dark, setDark] = useState(false);
  const [open, setOpen] = useState(false);

  // Load user + theme
  useEffect(() => {
    const u = localStorage.getItem("user");
    if (u) setUser(JSON.parse(u));

    const savedTheme = localStorage.getItem("theme");
    if (savedTheme === "dark") {
      document.documentElement.classList.add("dark");
      setDark(true);
    }
  }, []);

  // Close dropdown on route change
  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  // Close dropdown on outside click
  useEffect(() => {
    const handleClick = (e) => {
      if (!e.target.closest(".profile-menu")) {
        setOpen(false);
      }
    };

    document.addEventListener("click", handleClick);
    return () => document.removeEventListener("click", handleClick);
  }, []);

  const toggleTheme = () => {
    const next = !dark;
    setDark(next);
    document.documentElement.classList.toggle("dark", next);
    localStorage.setItem("theme", next ? "dark" : "light");
  };

  const logout = () => {
    localStorage.clear();
    router.push("/login");
  };

  return (
    <header className="sticky top-0 z-50 backdrop-blur-xl bg-white/70 dark:bg-zinc-950/70 border-b border-gray-200 dark:border-zinc-800 transition-all duration-300">
      <div className="max-w-7xl mx-auto px-6 py-3 flex items-center justify-between">
        
        {/* Logo */}
        <h1 className="text-2xl font-bold text-indigo-600 tracking-tight">
          UniPulse
        </h1>

        {/* Navigation */}
        <nav className="hidden md:flex items-center gap-1 bg-gray-100 dark:bg-zinc-900 p-1 rounded-2xl">
          {navItems.map((item) => {
            const active = pathname === item.href;
            const Icon = item.icon;

            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-xl transition-all
                  ${
                    active
                      ? "bg-white dark:bg-zinc-800 text-indigo-600 shadow-md ring-1 ring-indigo-100 dark:ring-zinc-700"
                      : "text-gray-600 dark:text-gray-300 hover:bg-white/60 dark:hover:bg-zinc-800/60"
                  }
                `}
              >
                <Icon size={16} />
                {item.name}
              </Link>
            );
          })}
        </nav>

        {/* Right controls */}
        <div className="flex items-center gap-3 relative profile-menu">
          
          {/* Theme toggle */}
          <button
            onClick={toggleTheme}
            className="p-2 rounded-xl hover:bg-gray-100 dark:hover:bg-zinc-800 transition"
          >
            {dark ? <Sun size={18} /> : <Moon size={18} />}
          </button>

          {/* Profile button */}
          <button
            onClick={() => setOpen(!open)}
            className="flex items-center gap-2 bg-gray-100 dark:bg-zinc-900 px-3 py-2 rounded-full hover:bg-gray-200 dark:hover:bg-zinc-800 transition"
          >
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-indigo-500 to-violet-500 flex items-center justify-center text-white text-sm font-bold">
              {user?.name?.[0] || "U"}
            </div>

            <span className="hidden sm:block text-sm font-medium">
              {user?.name || "Student"}
            </span>

            <ChevronDown size={16} />
          </button>

          {/* Dropdown */}
          {open && (
            <div className="absolute right-0 top-14 w-56 bg-white dark:bg-zinc-950 border border-gray-200 dark:border-zinc-800 rounded-2xl shadow-xl p-2 animate-fade">
              
              <div className="px-3 py-2">
                <p className="text-sm font-medium">{user?.name}</p>
                <p className="text-xs text-gray-500">{user?.email}</p>
              </div>

              <div className="border-t my-2 dark:border-zinc-800" />

              <Link
                href="/profile"
                className="w-full text-left px-3 py-2 rounded-lg hover:bg-gray-100 dark:hover:bg-zinc-800 text-sm flex items-center gap-2"
              >
                <User size={16} />
                Profile
              </Link>

              <button
                onClick={logout}
                className="w-full text-left px-3 py-2 rounded-lg hover:bg-red-50 text-red-600 text-sm flex items-center gap-2"
              >
                <LogOut size={16} />
                Logout
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
