"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import ThemeToggle from "../components/ThemeToggle";
import {
  CalendarDays,
  BarChart3,
  GraduationCap,
  ClipboardList,
  Bell,
  Sparkles,
  ArrowRight,
  CheckCircle2,
  Clock,
  ShieldCheck,
  Zap,
  LayoutDashboard,
  Compass,
  Users,
  Lock,
  HeartHandshake,
  Menu,
  X,
} from "lucide-react";

const fadeUp = {
  hidden: { opacity: 0, y: 22 },
  visible: (i = 0) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.55, delay: i * 0.08, ease: [0.22, 1, 0.36, 1] },
  }),
};

export default function LandingPage() {
  const router = useRouter();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleGetStarted = () => {
    try {
      const token = localStorage.getItem("token");
      const userRaw = localStorage.getItem("user");

      if (!token || !userRaw) {
        router.push("/login");
        return;
      }

      const user = JSON.parse(userRaw);

      if (user && user.email) {
        router.push("/dashboard");
      } else {
        router.push("/login");
      }
    } catch {
      router.push("/login");
    }
  };

  return (
    <div className="relative overflow-hidden">
      {/* Top Landing Header */}
      <header className="sticky top-0 z-40 pt-2 sm:pt-4 px-2.5 sm:px-6">
        <div className="max-w-6xl mx-auto">
          <div className="flex items-center justify-between gap-2 rounded-xl sm:rounded-2xl border border-[var(--border)] bg-[var(--surface)]/85 backdrop-blur-2xl px-3 sm:px-6 py-1.5 sm:py-3 shadow-sm">
            <motion.div
              whileHover={{ y: -2, scale: 1.02 }}
              whileTap={{ scale: 0.97 }}
              transition={{ type: "spring", stiffness: 460, damping: 24 }}
              className="shrink-0"
            >
              <Link href="/" className="flex items-center gap-2 sm:gap-2.5 group">
                <Image
                  src="/icon.png"
                  alt="UniPulse"
                  width={34}
                  height={34}
                  className="rounded-lg sm:rounded-xl shadow-sm w-7 h-7 sm:w-[34px] sm:h-[34px]"
                />
                <span className="font-bold text-sm sm:text-lg tracking-tight bg-gradient-to-r from-[var(--primary)] via-[var(--secondary)] to-[var(--accent)] bg-clip-text text-transparent">
                  UniPulse
                </span>
              </Link>
            </motion.div>

            <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-[var(--muted)]">
              <Link
                href="#preview"
                className="hover:text-[var(--text)] transition-colors"
              >
                Preview
              </Link>
              <Link
                href="#features"
                className="hover:text-[var(--text)] transition-colors"
              >
                Features
              </Link>
              <Link
                href="#how-it-works"
                className="hover:text-[var(--text)] transition-colors"
              >
                How it works
              </Link>
              <Link
                href="/about"
                className="hover:text-[var(--text)] transition-colors"
              >
                About
              </Link>
            </nav>

            <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
              <div className="hidden sm:flex items-center">
                <ThemeToggle />
              </div>
              <Link
                href="/login"
                className="hidden sm:inline-flex px-3.5 py-2 text-sm font-medium text-[var(--muted)] hover:text-[var(--text)] rounded-xl transition-colors"
              >
                Log in
              </Link>
              <motion.button
                whileHover={{ y: -1.5, scale: 1.02 }}
                whileTap={{ scale: 0.96 }}
                transition={{ type: "spring", stiffness: 460, damping: 24 }}
                onClick={handleGetStarted}
                className="inline-flex items-center gap-1.5 px-3 sm:px-4 py-1.5 sm:py-2 text-xs sm:text-sm font-semibold text-white rounded-lg sm:rounded-xl gradient-brand shadow-md shadow-[var(--primary)]/20 hover:opacity-95 transition cursor-pointer"
              >
                Get Started
                <ArrowRight className="w-3.5 h-3.5" />
              </motion.button>
              <motion.button
                type="button"
                whileTap={{ scale: 0.92 }}
                aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
                aria-expanded={mobileMenuOpen}
                onClick={() => setMobileMenuOpen((v) => !v)}
                className="md:hidden p-1.5 rounded-lg text-[var(--muted)] hover:text-[var(--text)] hover:bg-[var(--surface-muted)] transition cursor-pointer"
              >
                {mobileMenuOpen ? <X size={19} /> : <Menu size={19} />}
              </motion.button>
            </div>
          </div>

          <AnimatePresence>
            {mobileMenuOpen && (
              <motion.div
                initial={{ opacity: 0, y: -10, scale: 0.97 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -8, scale: 0.97 }}
                transition={{ type: "spring", stiffness: 420, damping: 28 }}
                className="md:hidden mt-2 rounded-2xl border border-[var(--border)] bg-[var(--surface)]/95 backdrop-blur-2xl shadow-xl p-2 space-y-0.5 origin-top"
              >
                {[
                  { label: "Preview", href: "#preview" },
                  { label: "Features", href: "#features" },
                  { label: "How it works", href: "#how-it-works" },
                  { label: "About", href: "/about" },
                  { label: "Log in", href: "/login" },
                ].map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className="block px-3.5 py-2 rounded-xl text-sm font-medium text-[var(--text)] hover:bg-[var(--surface-muted)] transition"
                  >
                    {item.label}
                  </Link>
                ))}
                <div className="sm:hidden flex items-center justify-between px-3.5 pt-2 mt-1 border-t border-[var(--border)]">
                  <span className="text-xs font-medium text-[var(--muted)]">
                    Appearance
                  </span>
                  <div className="scale-90 origin-right">
                    <ThemeToggle />
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </header>

      {/* HERO SECTION */}
      <section className="relative pt-3 pb-6 sm:pt-24 sm:pb-24 px-2.5 sm:px-6">
        <div className="max-w-5xl mx-auto text-center space-y-3.5 sm:space-y-8">
          <motion.div
            variants={fadeUp}
            initial="hidden"
            animate="visible"
            custom={0}
            className="inline-flex items-center gap-1.5 sm:gap-2 px-2.5 sm:px-4 py-1 sm:py-1.5 rounded-full border border-[var(--border)] bg-[var(--surface)]/85 backdrop-blur-md text-[11px] sm:text-sm font-medium text-[var(--muted)] shadow-sm"
          >
            <span className="flex h-1.5 w-1.5 sm:h-2 sm:w-2 rounded-full bg-[var(--accent)] animate-pulse" />
            <span>Your all-in-one academic command center</span>
          </motion.div>

          <motion.h1
            variants={fadeUp}
            initial="hidden"
            animate="visible"
            custom={1}
            className="text-[1.75rem] sm:text-6xl lg:text-7xl font-extrabold tracking-tight leading-[1.1] sm:leading-[1.08] text-[var(--text)]"
          >
            Master your semester,{" "}
            <span className="block bg-gradient-to-r from-[var(--primary)] via-[var(--secondary)] to-[var(--accent)] bg-clip-text text-transparent">
              without the chaos.
            </span>
          </motion.h1>

          <motion.p
            variants={fadeUp}
            initial="hidden"
            animate="visible"
            custom={2}
            className="max-w-2xl mx-auto text-xs sm:text-lg text-[var(--muted)] leading-relaxed px-1 sm:px-0"
          >
            UniPulse brings your weekly timetable, real-time attendance
            analytics, exam countdowns, assignments, and campus notices into one
            effortlessly fast workspace.
          </motion.p>

          <motion.div
            variants={fadeUp}
            initial="hidden"
            animate="visible"
            custom={3}
            className="grid grid-cols-2 sm:flex sm:flex-row items-center justify-center gap-2 sm:gap-4 pt-0.5 sm:pt-2 max-w-sm sm:max-w-none mx-auto"
          >
            <button
              onClick={handleGetStarted}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 sm:gap-2 px-3.5 sm:px-8 py-2.5 sm:py-3.5 rounded-xl sm:rounded-2xl gradient-brand text-white text-xs sm:text-base font-semibold shadow-xl shadow-[var(--primary)]/25 hover:opacity-95 hover:-translate-y-0.5 active:scale-[0.98] transition-all cursor-pointer"
            >
              Get Started
              <ArrowRight className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
            </button>

            <Link
              href="#features"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 sm:gap-2 px-3.5 sm:px-8 py-2.5 sm:py-3.5 rounded-xl sm:rounded-2xl border border-[var(--border)] bg-[var(--surface)]/80 backdrop-blur-md text-[var(--text)] text-xs sm:text-base font-medium hover:bg-[var(--surface-muted)] hover:-translate-y-0.5 transition-all"
            >
              Features
            </Link>
          </motion.div>

          {/* Trust / Quick Highlights */}
          <motion.div
            variants={fadeUp}
            initial="hidden"
            animate="visible"
            custom={4}
            className="flex flex-wrap items-center justify-center gap-x-3 sm:gap-x-8 gap-y-1.5 pt-0.5 sm:pt-4 text-[10px] sm:text-sm text-[var(--muted)]"
          >
            <span className="flex items-center gap-1 sm:gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[var(--teal)]" />
              Attendance Insights
            </span>
            <span className="flex items-center gap-1 sm:gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[var(--primary)]" />
              Private &amp; Secure
            </span>
            <span className="flex items-center gap-1 sm:gap-1.5">
              <Zap className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[var(--accent)]" />
              Light &amp; Dark Mode
            </span>
          </motion.div>
        </div>

        {/* DASHBOARD PREVIEW MOCKUP */}
        <motion.div
          id="preview"
          initial={{ opacity: 0, y: 36 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.35, ease: [0.22, 1, 0.36, 1] }}
          className="max-w-5xl mx-auto mt-5 sm:mt-20"
        >
          <div className="relative rounded-xl sm:rounded-3xl p-[1px] bg-gradient-to-b from-[var(--primary)]/40 via-[var(--border)] to-transparent shadow-2xl shadow-[var(--primary)]/10">
            <div className="rounded-[calc(0.75rem-1px)] sm:rounded-[calc(1.5rem-1px)] bg-[var(--surface)]/95 backdrop-blur-2xl overflow-hidden border border-[var(--border)]">
              {/* Mockup Window Top Bar */}
              <div className="flex items-center justify-between px-2.5 sm:px-5 py-1.5 sm:py-3 border-b border-[var(--border)] bg-[var(--surface-muted)]/60 gap-2">
                <div className="flex items-center gap-1 sm:gap-2 shrink-0">
                  <span className="w-2 h-2 sm:w-3 sm:h-3 rounded-full bg-rose-400/80" />
                  <span className="w-2 h-2 sm:w-3 sm:h-3 rounded-full bg-amber-400/80" />
                  <span className="w-2 h-2 sm:w-3 sm:h-3 rounded-full bg-emerald-400/80" />
                </div>
                <div className="px-2.5 sm:px-4 py-0.5 sm:py-1 rounded-md sm:rounded-lg bg-[var(--bg)] border border-[var(--border)] text-[10px] sm:text-[11px] font-mono text-[var(--muted)] truncate">
                  unipulse.app/dashboard
                </div>
                <div className="hidden sm:block w-12" />
              </div>

              {/* Mockup Interior */}
              <div className="grid md:grid-cols-12 gap-3 sm:gap-6 p-2.5 sm:p-8 text-left">
                {/* Left Mini Nav */}
                <div className="hidden md:flex md:col-span-3 flex-col gap-1.5 border-r border-[var(--border)] pr-5">
                  {[
                    { label: "Dashboard", icon: LayoutDashboard, active: true },
                    { label: "Timetable", icon: CalendarDays },
                    { label: "Attendance", icon: BarChart3 },
                    { label: "Exams", icon: GraduationCap },
                    { label: "Assignments", icon: ClipboardList },
                    { label: "Notices", icon: Bell },
                  ].map((item) => {
                    const Icon = item.icon;
                    return (
                      <div
                        key={item.label}
                        className={`flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium ${
                          item.active
                            ? "bg-[var(--primary)]/10 text-[var(--primary)] border border-[var(--primary)]/20"
                            : "text-[var(--muted)]"
                        }`}
                      >
                        <Icon className="w-3.5 h-3.5" />
                        {item.label}
                      </div>
                    );
                  })}
                </div>

                {/* Right Main Content */}
                <div className="md:col-span-9 space-y-2.5 sm:space-y-5">
                  <div className="flex flex-wrap items-center justify-between gap-1.5 sm:gap-3">
                    <div>
                      <p className="text-[10px] sm:text-xs font-medium text-[var(--muted)]">
                        Tuesday • Week 8
                      </p>
                      <h3 className="text-sm sm:text-lg font-bold text-[var(--text)]">
                        Good morning, Student
                      </h3>
                    </div>
                    <span className="px-2 sm:px-3 py-0.5 sm:py-1 rounded-full text-[10px] sm:text-xs font-medium bg-[var(--teal)]/15 text-[var(--teal)] border border-[var(--teal)]/25">
                      88.4% Attendance
                    </span>
                  </div>

                  {/* Mini Stat Row */}
                  <div className="grid grid-cols-3 gap-1.5 sm:gap-3.5">
                    <div className="p-2 sm:p-4 rounded-lg sm:rounded-2xl bg-[var(--surface-muted)] border border-[var(--border)]">
                      <p className="text-[9px] sm:text-[11px] text-[var(--muted)] font-medium truncate">
                        Attendance
                      </p>
                      <p className="text-xs sm:text-xl font-bold text-[var(--text)] mt-0.5 sm:mt-1">
                        Safe Zone
                      </p>
                      <div className="mt-1.5 sm:mt-2.5 h-1 sm:h-1.5 w-full rounded-full bg-[var(--border)] overflow-hidden">
                        <div className="h-full w-[88%] rounded-full bg-gradient-to-r from-[var(--primary)] to-[var(--teal)]" />
                      </div>
                    </div>

                    <div className="p-2 sm:p-4 rounded-lg sm:rounded-2xl bg-[var(--surface-muted)] border border-[var(--border)]">
                      <p className="text-[9px] sm:text-[11px] text-[var(--muted)] font-medium truncate">
                        Assignments
                      </p>
                      <p className="text-xs sm:text-xl font-bold text-[var(--text)] mt-0.5 sm:mt-1">
                        2 Due Soon
                      </p>
                      <p className="text-[9px] sm:text-[11px] text-[var(--secondary)] mt-1 sm:mt-2 font-medium truncate">
                        OS Lab • Tomorrow
                      </p>
                    </div>

                    <div className="p-2 sm:p-4 rounded-lg sm:rounded-2xl bg-[var(--surface-muted)] border border-[var(--border)]">
                      <p className="text-[9px] sm:text-[11px] text-[var(--muted)] font-medium truncate">
                        Next Exam
                      </p>
                      <p className="text-xs sm:text-xl font-bold text-[var(--text)] mt-0.5 sm:mt-1">
                        In 4 Days
                      </p>
                      <p className="text-[9px] sm:text-[11px] text-[var(--accent)] mt-1 sm:mt-2 font-medium truncate">
                        Algorithms Mid
                      </p>
                    </div>
                  </div>

                  {/* Mini Schedule Strip */}
                  <div className="p-2.5 sm:p-4 rounded-xl sm:rounded-2xl bg-[var(--surface-muted)] border border-[var(--border)] space-y-2 sm:space-y-2.5">
                    <div className="flex items-center justify-between text-[11px] sm:text-xs">
                      <span className="font-semibold text-[var(--text)] flex items-center gap-1.5">
                        <Clock className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-[var(--primary)]" />
                        Today&apos;s Classes
                      </span>
                      <span className="text-[var(--muted)]">3 Lectures</span>
                    </div>
                    <div className="grid grid-cols-3 gap-1.5 sm:gap-2.5">
                      {[
                        {
                          time: "09:00 AM",
                          subject: "Data Structures",
                          room: "LH-204",
                        },
                        {
                          time: "11:00 AM",
                          subject: "Operating Systems",
                          room: "CS-102",
                        },
                        {
                          time: "02:00 PM",
                          subject: "DBMS Lab",
                          room: "Lab 3",
                        },
                      ].map((cls) => (
                        <div
                          key={cls.subject}
                          className="p-2 sm:p-3 rounded-lg sm:rounded-xl bg-[var(--surface)] border border-[var(--border)] min-w-0"
                        >
                          <p className="text-[9px] sm:text-[10px] font-mono text-[var(--primary)] font-semibold truncate">
                            {cls.time}
                          </p>
                          <p className="text-[11px] sm:text-xs font-semibold text-[var(--text)] mt-0.5 truncate">
                            {cls.subject}
                          </p>
                          <p className="text-[9px] sm:text-[10px] text-[var(--muted)] truncate">
                            {cls.room}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      </section>

      {/* FEATURES BENTO GRID */}
      <section id="features" className="py-6 sm:py-20 px-2.5 sm:px-6">
        <div className="max-w-6xl mx-auto space-y-4 sm:space-y-12">
          <div className="text-center max-w-2xl mx-auto space-y-1.5 sm:space-y-3">
            <span className="text-[11px] sm:text-xs font-semibold uppercase tracking-widest text-[var(--primary)]">
              Everything in one place
            </span>
            <h2 className="text-xl sm:text-4xl font-bold tracking-tight text-[var(--text)]">
              Designed for how students actually work
            </h2>
            <p className="text-[var(--muted)] text-xs sm:text-base">
              No bloated spreadsheets or scattered sticky notes. Every module
              works together to keep you ahead.
            </p>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-6 gap-2.5 sm:gap-5">
            <FeatureCard
              className="col-span-2 md:col-span-3"
              icon={CalendarDays}
              accent="var(--primary)"
              title="Smart Timetable"
              description="Organize your weekly lectures, labs, and room numbers in a clean day-by-day view."
            >
              <div className="mt-2.5 sm:mt-4 flex flex-wrap gap-1.5 sm:gap-2">
                {["Mon • 4 Classes", "Tue • 3 Classes", "Wed • Lab Day"].map(
                  (tag) => (
                    <span
                      key={tag}
                      className="px-2 sm:px-3 py-0.5 sm:py-1 rounded-md sm:rounded-lg text-[10px] sm:text-xs font-medium bg-[var(--surface-muted)] border border-[var(--border)] text-[var(--muted)]"
                    >
                      {tag}
                    </span>
                  )
                )}
              </div>
            </FeatureCard>

            <FeatureCard
              className="col-span-2 md:col-span-3"
              icon={BarChart3}
              accent="var(--teal)"
              title="Attendance Tracker"
              description="Visual subject-wise percentages and safe-zone indicators so you always know where you stand."
            >
              <div className="mt-2.5 sm:mt-4 space-y-1.5 sm:space-y-2">
                <div className="flex justify-between text-[11px] sm:text-xs">
                  <span className="text-[var(--muted)]">Target Threshold</span>
                  <span className="font-semibold text-[var(--teal)]">
                    88% / 75% min
                  </span>
                </div>
                <div className="h-1.5 sm:h-2 rounded-full bg-[var(--surface-muted)] border border-[var(--border)] overflow-hidden">
                  <div className="h-full w-[88%] rounded-full bg-gradient-to-r from-[var(--primary)] to-[var(--teal)]" />
                </div>
              </div>
            </FeatureCard>

            <FeatureCard
              className="col-span-1 md:col-span-2"
              icon={GraduationCap}
              accent="var(--secondary)"
              title="Exam Planner"
              description="Keep mid-sems, finals, and prep timelines crystal clear with automatic countdowns."
            />

            <FeatureCard
              className="col-span-1 md:col-span-2"
              icon={ClipboardList}
              accent="var(--accent)"
              title="Assignments"
              description="Track pending submissions, due dates, and completed coursework without stress."
            />

            <FeatureCard
              className="col-span-2 md:col-span-2"
              icon={Bell}
              accent="var(--warning)"
              title="Campus Notices"
              description="Pin important department announcements, holiday updates, and reminders."
            />
          </div>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section id="how-it-works" className="py-6 sm:py-20 px-2.5 sm:px-6">
        <div className="max-w-6xl mx-auto space-y-4 sm:space-y-12">
          <div className="text-center max-w-xl mx-auto space-y-1.5 sm:space-y-3">
            <span className="text-[11px] sm:text-xs font-semibold uppercase tracking-widest text-[var(--secondary)]">
              Simple workflow
            </span>
            <h2 className="text-xl sm:text-4xl font-bold tracking-tight text-[var(--text)]">
              Up and running in 60 seconds
            </h2>
          </div>

          <div className="relative grid md:grid-cols-3 gap-2.5 sm:gap-6">
            {/* Connecting line on desktop */}
            <div className="hidden md:block absolute top-12 left-[18%] right-[18%] h-[1px] bg-gradient-to-r from-[var(--primary)]/40 via-[var(--secondary)]/40 to-[var(--accent)]/40" />

            <StepCard
              number="01"
              title="Create your account"
              description="Sign up in seconds. Your academic schedule and stats stay private and synced."
            />
            <StepCard
              number="02"
              title="Add your semester"
              description="Input your timetable, subjects, upcoming exams, and assignments once."
            />
            <StepCard
              number="03"
              title="Stay ahead daily"
              description="Open UniPulse each morning for an instant snapshot of classes and deadlines."
            />
          </div>
        </div>
      </section>

      {/* ABOUT US */}
      <section id="about" className="py-6 sm:py-20 px-2.5 sm:px-6">
        <div className="max-w-6xl mx-auto space-y-4 sm:space-y-12">
          <div className="text-center max-w-2xl mx-auto space-y-1.5 sm:space-y-3">
            <span className="text-[11px] sm:text-xs font-semibold uppercase tracking-widest text-[var(--accent)]">
              About Us
            </span>
            <h2 className="text-xl sm:text-4xl font-bold tracking-tight text-[var(--text)]">
              Built by students, for calmer semesters
            </h2>
            <p className="text-[var(--muted)] text-xs sm:text-base leading-relaxed">
              We started UniPulse because college life shouldn&apos;t mean
              juggling five different apps, messy spreadsheets, and last-minute
              attendance math.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 sm:gap-6 items-stretch">
            {/* Mission Card */}
            <div className="lg:col-span-7 card p-4 sm:p-10 flex flex-col justify-between space-y-4 sm:space-y-8 relative overflow-hidden">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -top-24 -right-24 h-64 w-64 rounded-full opacity-15 blur-3xl"
                style={{
                  background:
                    "radial-gradient(circle, var(--primary), var(--accent))",
                }}
              />

              <div className="relative space-y-2.5 sm:space-y-4">
                <div className="inline-flex items-center gap-1.5 sm:gap-2 px-3 py-1 sm:px-3.5 sm:py-1.5 rounded-full bg-[var(--primary)]/10 text-[var(--primary)] text-[11px] sm:text-xs font-semibold">
                  <Compass className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
                  Our Mission
                </div>

                <h3 className="text-lg sm:text-3xl font-bold tracking-tight text-[var(--text)]">
                  One unified command center for your entire degree.
                </h3>

                <p className="text-xs sm:text-base text-[var(--muted)] leading-relaxed">
                  University portals are often slow, fragmented, and cluttered.
                  UniPulse replaces the noise with a fast, focused workspace
                  where your timetable, attendance thresholds, exam countdowns,
                  assignments, and campus notices live together seamlessly.
                </p>
              </div>

              <div className="relative grid grid-cols-3 gap-2 sm:gap-4 pt-3 sm:pt-4 border-t border-[var(--border)]">
                <div className="space-y-0.5 sm:space-y-1">
                  <div className="flex items-center gap-1.5 sm:gap-2 text-xs sm:text-sm font-semibold text-[var(--text)]">
                    <Users className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[var(--primary)] shrink-0" />
                    <span className="truncate">Student-First</span>
                  </div>
                  <p className="text-[10px] sm:text-xs text-[var(--muted)] leading-snug sm:leading-relaxed">
                    Built for daily routines.
                  </p>
                </div>

                <div className="space-y-0.5 sm:space-y-1">
                  <div className="flex items-center gap-1.5 sm:gap-2 text-xs sm:text-sm font-semibold text-[var(--text)]">
                    <Lock className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[var(--secondary)] shrink-0" />
                    <span className="truncate">Private</span>
                  </div>
                  <p className="text-[10px] sm:text-xs text-[var(--muted)] leading-snug sm:leading-relaxed">
                    Your records stay yours.
                  </p>
                </div>

                <div className="space-y-0.5 sm:space-y-1">
                  <div className="flex items-center gap-1.5 sm:gap-2 text-xs sm:text-sm font-semibold text-[var(--text)]">
                    <HeartHandshake className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[var(--accent)] shrink-0" />
                    <span className="truncate">Zero Clutter</span>
                  </div>
                  <p className="text-[10px] sm:text-xs text-[var(--muted)] leading-snug sm:leading-relaxed">
                    No ads, pure clarity.
                  </p>
                </div>
              </div>
            </div>

            {/* Right Pillars / Highlights */}
            <div className="lg:col-span-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-2.5 sm:gap-4">
              <AboutHighlightCard
                icon={Zap}
                accent="var(--primary)"
                title="Built for Speed"
                description="Check today's classes, log attendance, or review deadlines in seconds between lectures."
              />
              <AboutHighlightCard
                icon={ShieldCheck}
                accent="var(--secondary)"
                title="Smart Attendance Guard"
                description="Stay comfortably above your 75% target with live per-subject percentage insights."
              />
              <AboutHighlightCard
                icon={Sparkles}
                accent="var(--accent)"
                title="Crafted with Care"
                description="Thoughtful light & dark themes, clean typography, and smooth interactions across devices."
              />
            </div>
          </div>
        </div>
      </section>

      {/* FINAL CTA */}
      <section className="py-6 sm:py-16 px-2.5 sm:px-6 pb-8 sm:pb-24">
        <div className="max-w-4xl mx-auto">
          <div className="relative rounded-2xl sm:rounded-[2rem] p-[1px] bg-gradient-to-r from-[var(--primary)]/50 via-[var(--secondary)]/50 to-[var(--accent)]/50 shadow-2xl shadow-[var(--primary)]/10">
            <div className="relative overflow-hidden rounded-[calc(1rem-1px)] sm:rounded-[calc(2rem-1px)] bg-[var(--surface)] px-3.5 py-5 sm:px-14 sm:py-14 text-center space-y-3 sm:space-y-6">
              <div
                className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 h-56 w-[420px] rounded-full opacity-20 blur-[90px]"
                style={{
                  background:
                    "linear-gradient(90deg, var(--primary), var(--accent))",
                }}
              />

              <div className="inline-flex items-center gap-1.5 sm:gap-2 px-3 py-0.5 sm:px-3.5 sm:py-1 rounded-full bg-[var(--primary)]/10 text-[var(--primary)] text-[11px] sm:text-xs font-semibold">
                <Sparkles className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
                Built for students, by students
              </div>

              <h2 className="text-xl sm:text-4xl font-bold tracking-tight text-[var(--text)]">
                Ready to upgrade your college workflow?
              </h2>

              <p className="text-[var(--muted)] max-w-lg mx-auto text-xs sm:text-base">
                Join UniPulse today and turn messy semesters into a calm,
                structured daily routine.
              </p>

              <div className="pt-1 sm:pt-2 grid grid-cols-2 sm:flex sm:flex-row items-center justify-center gap-2 sm:gap-4">
                <button
                  onClick={handleGetStarted}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 sm:gap-2 px-3 sm:px-8 py-2.5 sm:py-4 rounded-xl sm:rounded-2xl gradient-brand text-white text-xs sm:text-base font-semibold shadow-xl shadow-[var(--primary)]/25 hover:opacity-95 hover:-translate-y-0.5 active:scale-[0.98] transition-all cursor-pointer"
                >
                  Try UniPulse
                  <ArrowRight className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                </button>
                <Link
                  href="/login?mode=signup"
                  className="w-full sm:w-auto inline-flex items-center justify-center px-3 sm:px-7 py-2.5 sm:py-4 rounded-xl sm:rounded-2xl border border-[var(--border)] text-[var(--text)] text-xs sm:text-base font-medium hover:bg-[var(--surface-muted)] transition"
                >
                  Free Account
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

/* ---------- Components ---------- */

function FeatureCard({
  icon: Icon,
  title,
  description,
  accent,
  className = "",
  children,
}) {
  return (
    <div
      className={`group relative rounded-xl sm:rounded-3xl bg-[var(--surface)] border border-[var(--border)] p-3 sm:p-7 shadow-sm hover:shadow-xl hover:border-[var(--primary)]/35 hover:-translate-y-1 transition-all duration-300 ${className}`}
    >
      <div
        className="w-8 h-8 sm:w-11 sm:h-11 rounded-lg sm:rounded-2xl flex items-center justify-center mb-2 sm:mb-5 border border-[var(--border)]"
        style={{
          backgroundColor: `color-mix(in srgb, ${accent} 12%, transparent)`,
        }}
      >
        <Icon className="w-4 h-4 sm:w-5 sm:h-5" style={{ color: accent }} />
      </div>

      <h3 className="text-sm sm:text-lg font-semibold text-[var(--text)] mb-1 sm:mb-2">
        {title}
      </h3>
      <p className="text-[11px] sm:text-sm text-[var(--muted)] leading-relaxed">
        {description}
      </p>

      {children}
    </div>
  );
}

function StepCard({ number, title, description }) {
  return (
    <div className="relative rounded-xl sm:rounded-3xl bg-[var(--surface)] border border-[var(--border)] p-3.5 sm:p-8 flex items-start text-left sm:block sm:text-center gap-3 sm:gap-0 sm:space-y-4 shadow-sm hover:shadow-lg transition-all">
      <div className="relative z-10 w-9 h-9 sm:w-12 sm:h-12 shrink-0 sm:mx-auto rounded-lg sm:rounded-2xl gradient-brand text-white flex items-center justify-center font-bold text-xs sm:text-sm shadow-lg shadow-[var(--primary)]/25">
        {number}
      </div>
      <div className="space-y-0.5 sm:space-y-2 min-w-0">
        <h3 className="text-sm sm:text-lg font-semibold text-[var(--text)]">{title}</h3>
        <p className="text-[11px] sm:text-sm text-[var(--muted)] leading-relaxed">
          {description}
        </p>
      </div>
    </div>
  );
}

function AboutHighlightCard({ icon: Icon, title, description, accent }) {
  return (
    <div className="card card-glow p-3 sm:p-6 flex items-start gap-2.5 sm:gap-4">
      <div
        className="w-8 h-8 sm:w-11 sm:h-11 shrink-0 rounded-lg sm:rounded-2xl flex items-center justify-center border border-[var(--border)]"
        style={{
          backgroundColor: `color-mix(in srgb, ${accent} 12%, transparent)`,
        }}
      >
        <Icon className="w-4 h-4 sm:w-5 sm:h-5" style={{ color: accent }} />
      </div>
      <div className="space-y-0.5 sm:space-y-1">
        <h3 className="text-sm sm:text-base font-semibold text-[var(--text)]">{title}</h3>
        <p className="text-[11px] sm:text-sm text-[var(--muted)] leading-relaxed">
          {description}
        </p>
      </div>
    </div>
  );
}
