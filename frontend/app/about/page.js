"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import {
  Sparkles,
  Compass,
  Users,
  Lock,
  HeartHandshake,
  Zap,
  ShieldCheck,
  LayoutDashboard,
  CalendarDays,
  BarChart3,
  GraduationCap,
  ClipboardList,
  Bell,
  ArrowRight,
  ArrowLeft,
  CheckCircle2,
} from "lucide-react";

import { useAuth } from "../../context/AuthContext";
import Reveal from "../../components/ui/Reveal";

const modules = [
  {
    name: "Dashboard",
    href: "/dashboard",
    icon: LayoutDashboard,
    accent: "var(--primary)",
    description:
      "A unified morning snapshot of today's classes, pending tasks, and attendance health.",
  },
  {
    name: "Timetable",
    href: "/timetable",
    icon: CalendarDays,
    accent: "var(--secondary)",
    description:
      "Your weekly lecture and lab schedule organized cleanly by day, time, and room.",
  },
  {
    name: "Attendance",
    href: "/attendance",
    icon: BarChart3,
    accent: "var(--accent)",
    description:
      "Live per-subject percentage tracking so you always stay safely above 75%.",
  },
  {
    name: "Exams",
    href: "/exams",
    icon: GraduationCap,
    accent: "var(--teal)",
    description:
      "Mid-sem and final exam countdowns with clear dates, timings, and subjects.",
  },
  {
    name: "Assignments",
    href: "/assignments",
    icon: ClipboardList,
    accent: "var(--primary)",
    description:
      "Track upcoming submissions, due dates, and completed coursework without stress.",
  },
  {
    name: "Notices",
    href: "/notices",
    icon: Bell,
    accent: "var(--warning)",
    description:
      "Keep important department announcements, holidays, and campus updates in one place.",
  },
];

const principles = [
  {
    icon: Users,
    accent: "var(--primary)",
    title: "Student-First Design",
    description:
      "Every screen is shaped around real campus routines — checking your next room between classes, logging attendance in two taps, and spotting deadlines early.",
  },
  {
    icon: Lock,
    accent: "var(--secondary)",
    title: "Private by Default",
    description:
      "Your timetable, attendance logs, and academic records belong to you. Authenticated access keeps your personal workspace secure and isolated.",
  },
  {
    icon: HeartHandshake,
    accent: "var(--accent)",
    title: "Zero Clutter",
    description:
      "No ads, no bloated feeds, and no unnecessary popups. Just clean typography, thoughtful dark and light themes, and instant clarity.",
  },
  {
    icon: Zap,
    accent: "var(--teal)",
    title: "Built for Speed",
    description:
      "Designed to load fast and stay responsive on both desktop and mobile so you can check your schedule in seconds.",
  },
];

export default function AboutPage() {
  const { user } = useAuth();

  return (
    <div className="max-w-5xl mx-auto space-y-6 sm:space-y-10 pb-8 sm:pb-12">
      {/* Top Breadcrumb / Back Bar */}
      <div className="flex items-center justify-between">
        <Link
          href={user ? "/dashboard" : "/"}
          className="inline-flex items-center gap-2 text-sm font-medium text-[var(--muted)] hover:text-[var(--text)] transition-colors"
        >
          <ArrowLeft size={16} />
          <span>{user ? "Back to Dashboard" : "Back to Home"}</span>
        </Link>

        {!user && (
          <Link
            href="/login"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl gradient-brand text-white text-sm font-semibold shadow-md shadow-[var(--primary)]/20 hover:opacity-95 transition"
          >
            Sign In
            <ArrowRight size={14} />
          </Link>
        )}
      </div>

      {/* Hero Banner */}
      <Reveal>
        <section className="relative overflow-hidden rounded-2xl sm:rounded-[2.25rem] border border-white/20 bg-gradient-to-br from-[var(--primary)] via-[var(--secondary)] to-[var(--accent)] text-white p-5 sm:p-12 shadow-2xl shadow-indigo-500/15">
          <div className="pointer-events-none absolute -top-24 -right-20 h-72 w-72 rounded-full bg-white/15 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-24 left-1/3 h-64 w-64 rounded-full bg-cyan-300/20 blur-3xl" />
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(rgba(255,255,255,0.15)_1px,transparent_1px)] [background-size:20px_20px] opacity-35" />

          <div className="relative max-w-3xl space-y-3 sm:space-y-5">
            <div className="inline-flex items-center gap-1.5 sm:gap-2 rounded-full bg-white/15 backdrop-blur-md border border-white/20 px-3 py-1 sm:px-3.5 sm:py-1.5 text-[11px] sm:text-xs font-medium tracking-wide">
              <Compass size={13} />
              <span>About UniPulse</span>
            </div>

            <h1 className="text-2xl sm:text-5xl font-bold tracking-tight leading-[1.15] sm:leading-[1.12]">
              Built by students, for calmer semesters.
            </h1>

            <p className="text-white/85 text-sm sm:text-lg leading-relaxed max-w-2xl">
              We created UniPulse because college life shouldn&apos;t mean
              juggling five different apps, messy spreadsheets, and last-minute
              attendance math. Everything you need for your degree belongs in
              one calm command center.
            </p>

            <div className="pt-2 flex flex-wrap gap-3">
              <Link
                href={user ? "/dashboard" : "/login?mode=signup"}
                className="inline-flex items-center gap-2 rounded-xl bg-white text-slate-900 px-5 py-3 text-sm font-semibold shadow-lg shadow-black/10 hover:bg-white/90 transition"
              >
                <Sparkles size={16} className="text-indigo-600" />
                {user ? "Open Dashboard" : "Get Started Free"}
              </Link>
              <Link
                href="/profile"
                className="inline-flex items-center gap-2 rounded-xl bg-white/15 hover:bg-white/25 backdrop-blur-md border border-white/25 px-5 py-3 text-sm font-medium text-white transition"
              >
                View Profile
                <ArrowRight size={15} />
              </Link>
            </div>
          </div>
        </section>
      </Reveal>

      {/* Mission & Stats Row */}
      <Reveal delay={0.05}>
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-6">
          <div className="lg:col-span-8 card p-5 sm:p-9 space-y-3 sm:space-y-4">
            <span className="text-xs font-semibold uppercase tracking-widest text-[var(--primary)]">
              Why We Built It
            </span>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[var(--text)]">
              Replacing scattered portals with a single daily rhythm.
            </h2>
            <p className="text-sm sm:text-base text-[var(--muted)] leading-relaxed">
              Most university portals are slow, fragmented, and hard to check
              on the go. Students end up keeping timetables in gallery
              screenshots, attendance in spreadsheets, and exam dates in random
              chat threads.
            </p>
            <p className="text-sm sm:text-base text-[var(--muted)] leading-relaxed">
              UniPulse brings all six core academic workflows together with
              clear visual hierarchy, real-time attendance safety indicators,
              and a distraction-free interface that works effortlessly in both
              light and dark modes.
            </p>
          </div>

          <div className="lg:col-span-4 grid grid-cols-2 lg:grid-cols-1 gap-3 sm:gap-4">
            <div className="card card-glow p-4 sm:p-6 flex flex-col justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-[var(--muted)]">
                Unified Modules
              </span>
              <div className="mt-2 flex items-baseline gap-2">
                <span className="text-3xl sm:text-4xl font-extrabold bg-gradient-to-r from-[var(--primary)] to-[var(--accent)] bg-clip-text text-transparent">
                  6
                </span>
                <span className="text-xs sm:text-sm text-[var(--muted)]">
                  core academic tools
                </span>
              </div>
            </div>

            <div className="card card-glow p-4 sm:p-6 flex flex-col justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-[var(--muted)]">
                Attendance Guard
              </span>
              <div className="mt-2 flex items-baseline gap-2">
                <span className="text-3xl sm:text-4xl font-extrabold bg-gradient-to-r from-[var(--secondary)] to-[var(--accent)] bg-clip-text text-transparent">
                  75%
                </span>
                <span className="text-xs sm:text-sm text-[var(--muted)]">
                  live safety threshold
                </span>
              </div>
            </div>

            <div className="col-span-2 lg:col-span-1 card card-glow p-4 sm:p-6 flex items-center justify-between">
              <div>
                <span className="text-xs font-semibold uppercase tracking-wider text-[var(--muted)]">
                  Experience
                </span>
                <p className="text-lg font-bold text-[var(--text)] mt-1">
                  100% Ad-Free
                </p>
              </div>
              <ShieldCheck className="w-8 h-8 text-emerald-500 shrink-0" />
            </div>
          </div>
        </section>
      </Reveal>

      {/* Core Principles */}
      <Reveal delay={0.1}>
        <section className="space-y-6">
          <div className="space-y-1">
            <span className="text-xs font-semibold uppercase tracking-widest text-[var(--secondary)]">
              Our Principles
            </span>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[var(--text)]">
              What guides every feature
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {principles.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="card card-glow p-6 sm:p-7 flex items-start gap-4"
                >
                  <div
                    className="w-11 h-11 shrink-0 rounded-2xl flex items-center justify-center border border-[var(--border)]"
                    style={{
                      backgroundColor: `color-mix(in srgb, ${item.accent} 12%, transparent)`,
                    }}
                  >
                    <Icon className="w-5 h-5" style={{ color: item.accent }} />
                  </div>
                  <div className="space-y-1.5">
                    <h3 className="text-base font-semibold text-[var(--text)]">
                      {item.title}
                    </h3>
                    <p className="text-sm text-[var(--muted)] leading-relaxed">
                      {item.description}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </Reveal>

      {/* Unified Ecosystem */}
      <Reveal delay={0.15}>
        <section className="space-y-6">
          <div className="space-y-1">
            <span className="text-xs font-semibold uppercase tracking-widest text-[var(--accent)]">
              The Workspace
            </span>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[var(--text)]">
              Everything inside UniPulse
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {modules.map((mod) => {
              const Icon = mod.icon;
              return (
                <Link
                  key={mod.name}
                  href={user ? mod.href : "/login"}
                  className="card card-glow p-6 space-y-3 group transition-all"
                >
                  <div className="flex items-center justify-between">
                    <div
                      className="w-10 h-10 rounded-xl flex items-center justify-center border border-[var(--border)]"
                      style={{
                        backgroundColor: `color-mix(in srgb, ${mod.accent} 12%, transparent)`,
                      }}
                    >
                      <Icon className="w-5 h-5" style={{ color: mod.accent }} />
                    </div>
                    <ArrowRight
                      size={16}
                      className="text-[var(--muted)] group-hover:text-[var(--primary)] group-hover:translate-x-0.5 transition-all"
                    />
                  </div>
                  <h3 className="text-base font-semibold text-[var(--text)]">
                    {mod.name}
                  </h3>
                  <p className="text-sm text-[var(--muted)] leading-relaxed">
                    {mod.description}
                  </p>
                </Link>
              );
            })}
          </div>
        </section>
      </Reveal>

      {/* Bottom CTA */}
      <Reveal delay={0.2}>
        <section className="card p-6 sm:p-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2 max-w-xl">
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
              <CheckCircle2 size={14} />
              <span>Ready in under a minute</span>
            </div>
            <h2 className="text-2xl font-bold text-[var(--text)]">
              Take control of your semester today.
            </h2>
            <p className="text-sm text-[var(--muted)]">
              Set up your timetable, track your attendance, and stay ahead of
              every deadline with UniPulse.
            </p>
          </div>

          <div className="flex flex-wrap gap-3 shrink-0">
            <Link
              href={user ? "/dashboard" : "/login?mode=signup"}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl gradient-brand text-white text-sm font-semibold shadow-lg shadow-[var(--primary)]/25 hover:opacity-95 transition"
            >
              {user ? "Go to Dashboard" : "Create Free Account"}
              <ArrowRight size={15} />
            </Link>
          </div>
        </section>
      </Reveal>
    </div>
  );
}
