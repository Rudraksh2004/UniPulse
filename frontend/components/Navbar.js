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
import ThemeToggle from "./ThemeToggle";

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

  useEffect(() => {
    setOpen(false);
    setMobileOpen(false);
  }, [pathname]);

  if (!user) return null;

  return (
    <header className="fixed top-2.5 sm:top-4 left-1/2 -translate-x-1/2 z-50 w-[96%] sm:w-[95%] max-w-7xl">
      <div
        className={`
          backdrop-blur-2xl border rounded-xl sm:rounded-2xl px-3 sm:px-6
          flex items-center justify-between gap-2
          transition-all duration-300
          ${
            scrolled
              ? "py-1.5 sm:py-2 bg-white/85 dark:bg-zinc-900/80 shadow-2xl border-slate-200 dark:border-zinc-800"
              : "py-2 sm:py-3 bg-white/70 dark:bg-zinc-900/60 shadow-xl border-slate-200/60 dark:border-zinc-800/60"
          }
        `}
      >
        {/* Logo */}
        <Link href="/dashboard" className="flex items-center gap-2 sm:gap-2.5 shrink-0">
          <Image
            src="/icon.png"
            alt="UniPulse"
            width={38}
            height={38}
            className="rounded-lg sm:rounded-xl shadow-md w-8 h-8 sm:w-[42px] sm:h-[42px]"
          />
          <span className="font-bold text-base sm:text-lg bg-gradient-to-r from-indigo-500 via-violet-500 to-fuchsia-500 bg-clip-text text-transparent">
            UniPulse
          </span>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden lg:flex items-center gap-1 bg-slate-100/80 dark:bg-zinc-800/80 p-1 rounded-xl">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = pathname === item.href;

            return (
              <Link
                key={item.href}
                href={item.href}
                className={`
                  flex items-center gap-2 px-3.5 py-2 text-sm font-medium rounded-xl transition-all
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
        <div className="flex items-center gap-2 sm:gap-3 relative shrink-0">
          <div className="hidden sm:flex items-center">
            <ThemeToggle />
          </div>

          {/* Mobile Hamburger */}
          <button
            type="button"
            aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
            aria-expanded={mobileOpen}
            onClick={() => {
              setMobileOpen((prev) => !prev);
              setOpen(false);
            }}
            className="lg:hidden p-2 rounded-xl hover:bg-slate-200/80 dark:hover:bg-zinc-800 transition text-slate-700 dark:text-zinc-200"
          >
            {mobileOpen ? <X size={22} /> : <Menu size={22} />}
          </button>

          {/* Profile Button */}
          <button
            type="button"
            aria-label="Open profile menu"
            aria-expanded={open}
            onClick={() => {
              setOpen((prev) => !prev);
              setMobileOpen(false);
            }}
            className="flex items-center gap-2 bg-slate-100/80 dark:bg-zinc-800/80 p-1.5 sm:px-3 sm:py-1.5 rounded-full hover:bg-slate-200 dark:hover:bg-zinc-700 transition"
          >
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-indigo-500 to-violet-500 flex items-center justify-center text-white text-sm font-bold shadow">
              {user?.name?.[0] || "U"}
            </div>
            <span className="hidden sm:block text-sm font-medium text-slate-800 dark:text-zinc-200 max-w-[110px] truncate">
              {user?.name || "Student"}
            </span>
            <ChevronDown size={16} className="hidden sm:block" />
          </button>

          {/* Profile Dropdown */}
          {open && (
            <div className="absolute right-0 top-14 w-56 max-w-[calc(100vw-2rem)] bg-white dark:bg-zinc-950 border border-slate-200 dark:border-zinc-800 rounded-2xl shadow-xl p-2 z-50">
              <div className="px-3 py-2">
                <p className="text-sm font-semibold text-slate-900 dark:text-zinc-100 truncate">
                  {user?.name}
                </p>
                <p className="text-xs text-slate-500 dark:text-zinc-400 truncate">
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
                type="button"
                onClick={() => {
                  setOpen(false);
                  logout();
                }}
                className="w-full px-3 py-2 rounded-lg text-sm flex items-center gap-2 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-500/10 transition"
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
            lg:hidden mt-2 rounded-2xl
            bg-white/95 dark:bg-zinc-900/95 backdrop-blur-2xl
            text-slate-800 dark:text-zinc-100
            border border-slate-200 dark:border-zinc-800
            shadow-2xl p-2 space-y-0.5
            max-h-[calc(100vh-5rem)] overflow-y-auto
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
                  flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm
                  transition-all duration-200
                  ${
                    active
                      ? "bg-indigo-500/12 text-indigo-600 dark:text-indigo-400 shadow-[0_0_0_1px_rgba(99,102,241,0.35)]"
                      : "text-slate-600 dark:text-zinc-300 hover:bg-slate-100 dark:hover:bg-zinc-800 hover:text-slate-900 dark:hover:text-white"
                  }
                `}
              >
                <Icon size={17} className="opacity-90" />
                <span className="font-medium">{item.name}</span>
              </Link>
            );
          })}

          <div className="border-t border-slate-200 dark:border-zinc-800 my-1.5" />

          {/* Theme Toggle inside mobile menu on extra-small screens */}
          <div className="sm:hidden flex items-center justify-between px-3 py-2">
            <span className="text-sm font-medium text-slate-600 dark:text-zinc-300">
              Appearance
            </span>
            <ThemeToggle />
          </div>

          {/* Profile */}
          <Link
            href="/profile"
            onClick={() => setMobileOpen(false)}
            className="
              flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm
              text-slate-600 dark:text-zinc-300 hover:bg-slate-100 dark:hover:bg-zinc-800 hover:text-slate-900 dark:hover:text-white
              transition
            "
          >
            <User size={17} />
            <span className="font-medium">Profile</span>
          </Link>

          {/* Logout */}
          <button
            type="button"
            onClick={() => {
              setMobileOpen(false);
              logout();
            }}
            className="
              flex items-center gap-3 px-4 py-3 rounded-xl w-full
              text-red-600 dark:text-red-400 hover:text-red-500 dark:hover:text-red-300
              hover:bg-red-50 dark:hover:bg-red-500/10 transition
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
