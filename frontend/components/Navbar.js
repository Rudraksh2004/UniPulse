"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import {
  LayoutDashboard,
  CalendarDays,
  BarChart3,
  GraduationCap,
  ClipboardList,
  Bell,
  LogOut,
  ChevronDown,
  User,
  Menu,
  X,
} from "lucide-react";
import Image from "next/image";
import { useAuth } from "../context/AuthContext";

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
  const { user, logout } = useAuth();

  const [open, setOpen] = useState(false);        // profile dropdown
  const [mobileOpen, setMobileOpen] = useState(false); // mobile menu
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 10);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  if (!user) return null;

  return (
    <header className="fixed top-4 left-1/2 -translate-x-1/2 z-50 w-[95%] max-w-7xl">
      <div
        className={`
          backdrop-blur-2xl border rounded-2xl px-6
          flex items-center justify-between
          transition-all duration-300
          ${
            scrolled
              ? "py-2 bg-white/85 dark:bg-zinc-900/80 shadow-2xl border-slate-200 dark:border-zinc-800"
              : "py-3 bg-white/70 dark:bg-zinc-900/60 shadow-xl border-slate-200/60 dark:border-zinc-800/60"
          }
        `}
      >
        {/* Logo */}
        <div className="flex items-center gap-3">
          <Image
            src="/icon.png"
            alt="UniPulse"
            width={42}
            height={42}
            className="rounded-xl shadow-md"
          />
          <span className="hidden sm:block font-bold text-lg bg-gradient-to-r from-indigo-500 via-violet-500 to-fuchsia-500 bg-clip-text text-transparent">
            UniPulse
          </span>
        </div>

        {/* Desktop Nav */}
        <nav className="hidden md:flex items-center gap-1 bg-slate-100/80 dark:bg-zinc-800/80 p-1 rounded-xl">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = pathname === item.href;

            return (
              <Link
                key={item.href}
                href={item.href}
                className={`
                  flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-xl transition-all
                  ${
                    active
                      ? "bg-white dark:bg-zinc-950 text-indigo-600 dark:text-indigo-400 shadow-md"
                      : "text-slate-600 dark:text-zinc-300 hover:bg-white/70 dark:hover:bg-zinc-900/70"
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
          {/* Mobile Hamburger */}
          <button
            onClick={() => setMobileOpen(!mobileOpen)}
            className="md:hidden p-2 rounded-xl hover:bg-slate-200 dark:hover:bg-zinc-800 transition"
          >
            {mobileOpen ? <X size={22} /> : <Menu size={22} />}
          </button>

          {/* Profile Button */}
          <button
            onClick={() => setOpen(!open)}
            className="flex items-center gap-2 bg-slate-100/80 dark:bg-zinc-800/80 px-3 py-2 rounded-full hover:bg-slate-200 dark:hover:bg-zinc-700 transition"
          >
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-indigo-500 to-violet-500 flex items-center justify-center text-white text-sm font-bold shadow">
              {user?.name?.[0] || "U"}
            </div>
            <span className="hidden sm:block text-sm font-medium text-slate-800 dark:text-zinc-200">
              {user?.name || "Student"}
            </span>
            <ChevronDown size={16} />
          </button>

          {/* Profile Dropdown */}
          {open && (
            <div className="absolute right-0 top-14 w-56 bg-white dark:bg-zinc-950 border border-slate-200 dark:border-zinc-800 rounded-2xl shadow-xl p-2">
              <div className="px-3 py-2">
                <p className="text-sm font-semibold text-slate-900 dark:text-zinc-100">
                  {user?.name}
                </p>
                <p className="text-xs text-slate-500 dark:text-zinc-400">
                  {user?.email}
                </p>
              </div>

              <div className="border-t my-2 border-slate-200 dark:border-zinc-800" />

              <Link
                href="/profile"
                onClick={() => setOpen(false)}
                className="w-full px-3 py-2 rounded-lg text-sm flex items-center gap-2 text-slate-700 dark:text-zinc-200 hover:bg-slate-100 dark:hover:bg-zinc-800 transition"
              >
                <User size={16} />
                Profile
              </Link>

              <button
                onClick={() => {
                  setOpen(false);
                  logout();
                }}
                className="w-full px-3 py-2 rounded-lg text-sm flex items-center gap-2 text-red-600 hover:bg-red-50 dark:hover:bg-red-500/10 transition"
              >
                <LogOut size={16} />
                Logout
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Mobile Menu */}
      {mobileOpen && (
  <div
    className="
      md:hidden mt-3 rounded-2xl
      bg-zinc-900 text-zinc-100
      border border-zinc-800
      shadow-2xl p-3 space-y-1
    "
  >
    {navItems.map((item) => {
      const Icon = item.icon;
      const active = pathname === item.href;

      return (
        <Link
          key={item.href}
          href={item.href}
          onClick={() => setMobileOpen(false)}
          className={`
            flex items-center gap-3 px-4 py-3 rounded-xl
            transition-all duration-200
            ${
              active
                ? "bg-indigo-500/15 text-indigo-400 shadow-[0_0_0_1px_rgba(99,102,241,0.4)]"
                : "text-zinc-300 hover:bg-zinc-800 hover:text-white"
            }
          `}
        >
          <Icon size={18} className="opacity-90" />
          <span className="font-medium">{item.name}</span>
        </Link>
      );
    })}

    <div className="border-t border-zinc-800 my-2" />

    {/* Profile */}
    <Link
      href="/profile"
      onClick={() => setMobileOpen(false)}
      className="
        flex items-center gap-3 px-4 py-3 rounded-xl
        text-zinc-300 hover:bg-zinc-800 hover:text-white
        transition
      "
    >
      <User size={18} />
      <span className="font-medium">Profile</span>
    </Link>

    {/* Logout */}
    <button
      onClick={logout}
      className="
        flex items-center gap-3 px-4 py-3 rounded-xl w-full
        text-red-400 hover:text-red-300
        hover:bg-red-500/10 transition
      "
    >
      <LogOut size={18} />
      <span className="font-medium">Logout</span>
    </button>
  </div>
)}

    </header>
  );
}
