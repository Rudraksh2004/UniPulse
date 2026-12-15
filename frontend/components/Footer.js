"use client";

import Link from "next/link";
import Image from "next/image";
import {
  LayoutDashboard,
  CalendarDays,
  BarChart3,
  GraduationCap,
  ClipboardList,
  Bell,
  User,
  ArrowUp,
  Sparkles,
  Compass,
} from "lucide-react";

const academicLinks = [
  { name: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { name: "Timetable", href: "/timetable", icon: CalendarDays },
  { name: "Attendance", href: "/attendance", icon: BarChart3 },
  { name: "Exams", href: "/exams", icon: GraduationCap },
];

const campusLinks = [
  { name: "Assignments", href: "/assignments", icon: ClipboardList },
  { name: "Notices", href: "/notices", icon: Bell },
  { name: "Profile", href: "/profile", icon: User },
  { name: "Home", href: "/", icon: Sparkles },
  { name: "About Us", href: "/about", icon: Compass },
];

export default function Footer() {
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <footer className="relative mt-8 sm:mt-20 border-t border-[var(--border)] bg-[var(--surface)]/75 backdrop-blur-2xl overflow-hidden">
      {/* Glowing top accent hairline */}
      <div
        aria-hidden="true"
        className="absolute top-0 left-1/2 -translate-x-1/2 h-[1.5px] w-[min(900px,92%)] opacity-80"
        style={{
          background:
            "linear-gradient(90deg, transparent 0%, var(--primary) 25%, var(--accent) 50%, var(--secondary) 75%, transparent 100%)",
        }}
      />

      {/* Subtle ambient glow behind footer */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 h-48 w-[640px] rounded-full opacity-15 dark:opacity-25 blur-[90px]"
        style={{
          background:
            "radial-gradient(ellipse at center, var(--primary) 0%, var(--accent) 50%, transparent 75%)",
        }}
      />

      <div className="relative max-w-7xl mx-auto px-3.5 sm:px-6 pt-5 pb-24 sm:py-12 lg:pb-12">
        <div className="grid grid-cols-2 md:grid-cols-12 gap-5 sm:gap-10">
          {/* Brand & Mission */}
          <div className="col-span-2 md:col-span-5 space-y-3 sm:space-y-4">
            <Link href="/" className="inline-flex items-center gap-3 group">
              <div className="relative">
                <div className="absolute -inset-1 rounded-xl bg-gradient-to-r from-indigo-500 via-violet-500 to-cyan-400 opacity-30 blur-md group-hover:opacity-60 transition-opacity" />
                <Image
                  src="/icon.png"
                  alt="UniPulse"
                  width={38}
                  height={38}
                  className="relative rounded-xl shadow-md"
                />
              </div>
              <span className="text-xl font-bold tracking-tight bg-gradient-to-r from-indigo-500 via-violet-500 to-cyan-400 bg-clip-text text-transparent">
                UniPulse
              </span>
            </Link>

            <p className="text-sm leading-relaxed text-[var(--muted)] max-w-sm">
              Your intelligent university companion for tracking attendance,
              managing timetables, staying ahead of exams, and never missing
              campus notices.
            </p>

            {/* Live Status Pill */}
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-[var(--border)] bg-[var(--surface-muted)]/70 text-xs font-medium text-[var(--muted)]">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
              </span>
              Academic Portal Online
            </div>
          </div>

          {/* Academics Links */}
          <div className="col-span-1 md:col-span-3 space-y-2.5 sm:space-y-3">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--text)]">
              Academics
            </h3>
            <ul className="space-y-2 sm:space-y-2.5">
              {academicLinks.map((item) => {
                const Icon = item.icon;
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      className="group inline-flex items-center gap-2 text-sm text-[var(--muted)] hover:text-[var(--primary)] transition-colors"
                    >
                      <Icon
                        size={15}
                        className="opacity-70 group-hover:opacity-100 group-hover:translate-x-0.5 transition-all"
                      />
                      <span>{item.name}</span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>

          {/* Campus & Account Links */}
          <div className="col-span-1 md:col-span-4 flex flex-col justify-between gap-4 sm:gap-6">
            <div className="space-y-2.5 sm:space-y-3">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--text)]">
                Workspace
              </h3>
              <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2 sm:gap-2.5">
                {campusLinks.map((item) => {
                  const Icon = item.icon;
                  return (
                    <li key={item.href}>
                      <Link
                        href={item.href}
                        className="group inline-flex items-center gap-2 text-sm text-[var(--muted)] hover:text-[var(--accent)] transition-colors"
                      >
                        <Icon
                          size={15}
                          className="opacity-70 group-hover:opacity-100 group-hover:translate-x-0.5 transition-all"
                        />
                        <span>{item.name}</span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>

            <div className="flex items-center justify-start md:justify-end">
              <button
                type="button"
                onClick={scrollToTop}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-medium border border-[var(--border)] bg-[var(--surface-muted)]/80 text-[var(--text)] hover:border-[var(--primary)]/50 hover:text-[var(--primary)] hover:shadow-[0_0_20px_-6px_rgba(99,102,241,0.5)] transition-all cursor-pointer"
              >
                <ArrowUp size={14} />
                Back to top
              </button>
            </div>
          </div>
        </div>

        {/* Bottom Legal & Craft Bar */}
        <div className="mt-7 sm:mt-10 pt-5 sm:pt-6 border-t border-[var(--border)]/80 flex flex-col sm:flex-row items-center justify-between gap-2 sm:gap-4 text-xs text-[var(--muted)] text-center sm:text-left">
          <p>
            © {new Date().getFullYear()}{" "}
            <span className="font-semibold text-[var(--text)]">
              Rudraksh Ganguly
            </span>{" "}
            • UniPulse. All rights reserved.
          </p>
          <p className="font-mono text-[11px] tracking-wide opacity-80">
            Crafted for modern campus workflows
          </p>
        </div>
      </div>
    </footer>
  );
}
