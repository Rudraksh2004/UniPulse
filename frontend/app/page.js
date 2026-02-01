"use client";

import { useRouter } from "next/navigation";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  CalendarDays,
  BarChart3,
  GraduationCap,
  ClipboardList,
  Bell,
  Sparkles,
} from "lucide-react";
import ThemeToggle from "../components/ThemeToggle";

export default function LandingPage() {
  const router = useRouter();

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
    <div className="flex flex-col">
      {/* HERO */}
      <section className="min-h-[85vh] flex flex-col justify-center items-center text-center space-y-8 px-6">
        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-5xl md:text-6xl font-bold tracking-tight text-[var(--text)]"
        >
          Your Smart College Companion
        </motion.h1>

        <p className="max-w-2xl text-lg text-[var(--muted)]">
          UniPulse helps students manage timetable, attendance, exams,
          assignments and notices — all in one clean dashboard.
        </p>

        <div className="flex justify-center gap-4">
          <button
            onClick={handleGetStarted}
            className="px-7 py-3 rounded-xl bg-[var(--primary)] text-white font-medium shadow-lg hover:opacity-90 transition"
          >
            Get Started
          </button>

          <Link
            href="#features"
            className="px-7 py-3 rounded-xl border border-[var(--border)] text-[var(--text)] hover:bg-[var(--surface)] transition"
          >
            Explore Features
          </Link>
        </div>
      </section>

      {/* FEATURES */}
      <section id="features" className="space-y-12 px-6 pb-24">
        <h2 className="text-3xl font-bold text-center text-[var(--text)]">
          Everything you need as a student
        </h2>

        <div className="grid md:grid-cols-3 gap-8 max-w-6xl mx-auto">
          <Feature icon={CalendarDays} title="Smart Timetable">
            Organize your weekly schedule beautifully.
          </Feature>

          <Feature icon={BarChart3} title="Attendance Tracker">
            Know exactly where you stand.
          </Feature>

          <Feature icon={GraduationCap} title="Exam Planner">
            Never miss an important exam.
          </Feature>

          <Feature icon={ClipboardList} title="Assignments">
            Track pending and submitted work.
          </Feature>

          <Feature icon={Bell} title="Notices">
            Stay updated with important info.
          </Feature>

          <Feature icon={Sparkles} title="Clean Experience">
            Smooth UI with light/dark mode.
          </Feature>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className="space-y-12 px-6 pb-24">
        <h2 className="text-3xl font-bold text-center text-[var(--text)]">
          How UniPulse works
        </h2>

        <div className="grid md:grid-cols-3 gap-8 max-w-6xl mx-auto">
          <Step number="1" title="Login securely">
            Your data stays private and personalized.
          </Step>

          <Step number="2" title="Add your academic data">
            Timetable, exams, assignments, attendance.
          </Step>

          <Step number="3" title="Stay organized daily">
            See everything clearly from one dashboard.
          </Step>
        </div>
      </section>

      {/* CTA */}
      <section className="text-center space-y-8 px-6 pb-24">
        <h2 className="text-4xl font-bold text-[var(--text)]">
          Built for students, by students
        </h2>

        <p className="text-[var(--muted)] max-w-xl mx-auto">
          Start managing your academic life smarter with UniPulse.
        </p>

        <button
          onClick={handleGetStarted}
          className="inline-block px-8 py-4 rounded-xl bg-[var(--primary)] text-white font-medium shadow-xl hover:opacity-90 transition"
        >
          Try UniPulse Now
        </button>
      </section>
    </div>
  );
}

/* ---------- Components ---------- */

function Feature({ icon: Icon, title, children }) {
  return (
    <div className="bg-[var(--surface)] border border-[var(--border)] rounded-3xl p-8 shadow-lg hover:shadow-xl transition-all">
      <Icon className="w-8 h-8 text-[var(--primary)] mb-4" />
      <h3 className="text-lg font-semibold text-[var(--text)] mb-2">
        {title}
      </h3>
      <p className="text-sm text-[var(--muted)]">{children}</p>
    </div>
  );
}

function Step({ number, title, children }) {
  return (
    <div className="bg-[var(--surface)] border border-[var(--border)] rounded-3xl p-8 shadow-lg text-center space-y-4">
      <div className="w-12 h-12 mx-auto rounded-full bg-[var(--primary)] text-white flex items-center justify-center font-bold">
        {number}
      </div>
      <h3 className="font-semibold text-[var(--text)]">{title}</h3>
      <p className="text-sm text-[var(--muted)]">{children}</p>
    </div>
  );
}
