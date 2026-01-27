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
import Image from "next/image";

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
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    try {
      const u = localStorage.getItem("user");

      if (u) {
        const parsed = JSON.parse(u);
        if (parsed && typeof parsed === "object") {
          setUser(parsed);
        }
      }
    } catch {
      localStorage.removeItem("user");
      setUser(null);
    }

    const theme = localStorage.getItem("theme");
    if (theme === "dark") {
      document.documentElement.classList.add("dark");
      setDark(true);
    }

    const onScroll = () => setScrolled(window.scrollY > 10);

    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const toggleTheme = () => {
    if (document.documentElement.classList.contains("dark")) {
      document.documentElement.classList.remove("dark");
      localStorage.setItem("theme", "light");
      setDark(false);
    } else {
      document.documentElement.classList.add("dark");
      localStorage.setItem("theme", "dark");
      setDark(true);
    }
  };

  const logout = () => {
    localStorage.clear();
    router.push("/login");
  };

  return (
    <header className="fixed top-4 left-1/2 -translate-x-1/2 z-50 w-[95%] max-w-7xl">
      <div
        className={`
          backdrop-blur-xl
          border
          rounded-2xl
          px-6
          flex items-center justify-between
          transition-all duration-300
          ${
            scrolled
              ? "py-2 bg-white/80 dark:bg-zinc-950/80 shadow-xl border-slate-200/60 dark:border-zinc-800/60"
              : "py-3 bg-white/60 dark:bg-zinc-950/60 shadow-lg border-slate-200/40 dark:border-zinc-800/40"
          }
        `}
      >
        {/* Logo */}
        <div className="flex items-center gap-3">
          <Image
            src="/icon.png"
            alt="UniPulse"
            width={40}
            height={40}
            className="rounded-xl"
          />
          <span className="hidden sm:block font-bold text-lg bg-gradient-to-r from-indigo-500 via-violet-500 to-fuchsia-500 bg-clip-text text-transparent">
            UniPulse
          </span>
        </div>

        {/* Nav */}
        <nav className="hidden md:flex items-center gap-1 bg-slate-100/70 dark:bg-zinc-900/70 p-1 rounded-xl">
          {navItems.map((item) => {
            const active = pathname === item.href;
            const Icon = item.icon;

            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-xl transition
                  ${
                    active
                      ? "bg-white dark:bg-zinc-800 text-indigo-600 shadow"
                      : "text-slate-600 dark:text-zinc-300 hover:bg-white/60 dark:hover:bg-zinc-800/60"
                  }
                `}
              >
                <Icon size={16} />
                {item.name}
              </Link>
            );
          })}
        </nav>

        {/* Right Controls */}
        <div className="flex items-center gap-3 relative">
          {/* Theme */}
          <button
            onClick={toggleTheme}
            className="p-2 rounded-full hover:bg-slate-200 dark:hover:bg-zinc-800 transition"
          >
            {dark ? (
              <Sun className="w-5 h-5 text-yellow-400" />
            ) : (
              <Moon className="w-5 h-5 text-slate-700" />
            )}
          </button>

          {/* Profile */}
          <button
            onClick={() => setOpen(!open)}
            className="flex items-center gap-2 bg-slate-100/70 dark:bg-zinc-900/70 px-3 py-2 rounded-full hover:bg-slate-200 dark:hover:bg-zinc-800 transition"
          >
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-indigo-500 to-violet-500 flex items-center justify-center text-white text-sm font-bold">
              {user?.name?.[0] || "U"}
            </div>

            <span className="hidden sm:block text-sm font-medium text-slate-800 dark:text-zinc-200">
              {user?.name || "Student"}
            </span>

            <ChevronDown size={16} />
          </button>

          {/* Dropdown */}
          {open && (
            <div className="absolute right-0 top-14 w-56 bg-white dark:bg-zinc-950 border border-slate-200 dark:border-zinc-800 rounded-2xl shadow-xl p-2">
              <div className="px-3 py-2">
                <p className="text-sm font-medium">{user?.name}</p>
                <p className="text-xs text-slate-500">{user?.email}</p>
              </div>

              <div className="border-t my-2 dark:border-zinc-800" />

              <button className="w-full text-left px-3 py-2 rounded-lg hover:bg-slate-100 dark:hover:bg-zinc-800 text-sm flex items-center gap-2">
                <User size={16} />
                Profile
              </button>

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
