"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import {
  BarChart3,
  CalendarDays,
  CheckCircle2,
  Sparkles,
  ArrowRight,
} from "lucide-react";

const EASE_OUT_EXPO = [0.22, 1, 0.36, 1];

const SYNC_STEPS = [
  {
    id: "attendance",
    label: "Syncing attendance & thresholds",
    icon: BarChart3,
  },
  {
    id: "timetable",
    label: "Loading weekly timetable",
    icon: CalendarDays,
  },
  {
    id: "workspace",
    label: "Preparing assignments & exam radar",
    icon: Sparkles,
  },
];

export default function DashboardTransition({
  mode = "login",
  userName = "",
  onComplete,
}) {
  const shouldReduceMotion = useReducedMotion();
  const [activeStep, setActiveStep] = useState(0);
  const [isExiting, setIsExiting] = useState(false);

  const firstName = userName ? userName.trim().split(/\s+/)[0] : "";

  const headline =
    mode === "signup"
      ? firstName
        ? `Welcome to UniPulse, ${firstName}`
        : "Welcome to UniPulse"
      : firstName
        ? `Welcome back, ${firstName}`
        : "Welcome back";

  const subtitle =
    mode === "signup"
      ? "Setting up your academic command center..."
      : "Syncing your semester in real time...";

  useEffect(() => {
    if (shouldReduceMotion) {
      let tDone;
      const tExit = setTimeout(() => {
        setIsExiting(true);
        tDone = setTimeout(() => onComplete?.(), 220);
      }, 750);
      return () => {
        clearTimeout(tExit);
        if (tDone) clearTimeout(tDone);
      };
    }

    const t1 = setTimeout(() => setActiveStep(1), 550);
    const t2 = setTimeout(() => setActiveStep(2), 1150);
    const t3 = setTimeout(() => setActiveStep(3), 1750);
    const tExit = setTimeout(() => setIsExiting(true), 2150);
    const tDone = setTimeout(() => onComplete?.(), 2500);

    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
      clearTimeout(tExit);
      clearTimeout(tDone);
    };
  }, [shouldReduceMotion, onComplete]);

  const effectiveStep = shouldReduceMotion ? SYNC_STEPS.length : activeStep;

  const handleSkip = () => {
    if (isExiting) return;
    setIsExiting(true);
    setTimeout(() => onComplete?.(), 200);
  };

  const progressPercent = Math.min(
    100,
    Math.round(((effectiveStep + 0.35) / SYNC_STEPS.length) * 100)
  );

  return (
    <AnimatePresence>
      <motion.div
        key="dashboard-transition-overlay"
        initial={{ opacity: 0 }}
        animate={{ opacity: isExiting ? 0 : 1, scale: isExiting ? 1.03 : 1 }}
        transition={{ duration: 0.38, ease: EASE_OUT_EXPO }}
        className="fixed inset-0 z-[100] flex items-center justify-center overflow-hidden bg-[var(--bg)] px-4"
        role="status"
        aria-live="polite"
        aria-label="Transitioning to dashboard"
      >
        {/* Ambient Aurora & Grid Backdrop */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 overflow-hidden"
        >
          <div className="bg-grid-pattern absolute inset-0 opacity-60 [mask-image:radial-gradient(ellipse_75%_65%_at_50%_50%,#000_40%,transparent_100%)]" />
          <motion.div
            animate={
              shouldReduceMotion
                ? {}
                : {
                    scale: [1, 1.12, 1],
                    opacity: [0.35, 0.55, 0.35],
                  }
            }
            transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
            className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 h-[540px] w-[540px] rounded-full blur-[120px]"
            style={{
              background:
                "radial-gradient(circle, var(--primary) 0%, var(--secondary) 45%, transparent 72%)",
            }}
          />
          <motion.div
            animate={
              shouldReduceMotion
                ? {}
                : {
                    scale: [1.05, 0.95, 1.05],
                    opacity: [0.25, 0.4, 0.25],
                  }
            }
            transition={{
              duration: 5,
              repeat: Infinity,
              ease: "easeInOut",
              delay: 0.5,
            }}
            className="absolute top-1/3 right-1/4 h-[360px] w-[360px] rounded-full blur-[110px]"
            style={{
              background:
                "radial-gradient(circle, var(--accent) 0%, transparent 70%)",
            }}
          />
        </div>

        {/* Center Card */}
        <motion.div
          initial={{ opacity: 0, y: 24, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.55, ease: EASE_OUT_EXPO }}
          className="relative w-full max-w-md rounded-3xl p-[1px] bg-gradient-to-br from-[var(--primary)]/45 via-[var(--border)] to-[var(--accent)]/45 shadow-2xl shadow-indigo-500/10 dark:shadow-black/70"
        >
          <div className="relative rounded-[calc(1.5rem-1px)] bg-[var(--surface)]/95 backdrop-blur-xl px-6 py-8 sm:px-8 sm:py-10 text-center overflow-hidden">
            {/* Animated Concentric Pulse Emblem */}
            <div className="relative mx-auto mb-7 flex h-24 w-24 items-center justify-center">
              {!shouldReduceMotion && (
                <>
                  <motion.span
                    aria-hidden="true"
                    initial={{ scale: 0.8, opacity: 0.6 }}
                    animate={{ scale: [0.85, 1.65], opacity: [0.55, 0] }}
                    transition={{
                      duration: 1.8,
                      repeat: Infinity,
                      ease: "easeOut",
                    }}
                    className="absolute inset-0 rounded-3xl border border-[var(--primary)]/40"
                  />
                  <motion.span
                    aria-hidden="true"
                    initial={{ scale: 0.8, opacity: 0.5 }}
                    animate={{ scale: [0.85, 1.95], opacity: [0.4, 0] }}
                    transition={{
                      duration: 1.8,
                      repeat: Infinity,
                      ease: "easeOut",
                      delay: 0.6,
                    }}
                    className="absolute inset-0 rounded-3xl border border-[var(--accent)]/35"
                  />
                </>
              )}

              {/* UniPulse SVG Logo with Animated Pulse Path */}
              <motion.div
                initial={{ scale: 0.6, rotate: -8 }}
                animate={{ scale: 1, rotate: 0 }}
                transition={{
                  type: "spring",
                  stiffness: 260,
                  damping: 18,
                }}
                className="relative h-20 w-20 rounded-2xl shadow-lg shadow-indigo-500/25"
              >
                <svg
                  viewBox="0 0 64 64"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-full w-full"
                >
                  <rect
                    x="2"
                    y="2"
                    width="60"
                    height="60"
                    rx="16"
                    fill="url(#transition-logo-grad)"
                  />
                  <motion.path
                    d="M10 34 L20 34 L26 22 L34 46 L40 30 L54 30"
                    stroke="white"
                    strokeWidth="4"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    initial={{ pathLength: shouldReduceMotion ? 1 : 0, opacity: 0.4 }}
                    animate={{ pathLength: 1, opacity: 1 }}
                    transition={{
                      duration: 0.9,
                      ease: EASE_OUT_EXPO,
                      delay: 0.15,
                    }}
                  />
                  <defs>
                    <linearGradient
                      id="transition-logo-grad"
                      x1="0"
                      y1="0"
                      x2="1"
                      y2="1"
                    >
                      <stop offset="0%" stopColor="#6366F1" />
                      <stop offset="50%" stopColor="#8B5CF6" />
                      <stop offset="100%" stopColor="#EC4899" />
                    </linearGradient>
                  </defs>
                </svg>
              </motion.div>
            </div>

            {/* Greeting */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.15, ease: EASE_OUT_EXPO }}
            >
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--primary)]/25 bg-[var(--primary)]/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-[var(--primary)] mb-3">
                <Sparkles className="h-3 w-3" />
                {mode === "signup" ? "Account Ready" : "Session Verified"}
              </span>

              <h1 className="text-2xl sm:text-[1.7rem] font-bold tracking-tight text-[var(--text)]">
                {headline}
              </h1>
              <p className="mt-1.5 text-sm text-[var(--muted)]">{subtitle}</p>
            </motion.div>

            {/* Sync Steps */}
            <div className="mt-6 space-y-2.5 text-left">
              {SYNC_STEPS.map((step, idx) => {
                const Icon = step.icon;
                const isDone = effectiveStep > idx;
                const isCurrent = effectiveStep === idx;

                return (
                  <motion.div
                    key={step.id}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{
                      duration: 0.35,
                      delay: 0.2 + idx * 0.1,
                      ease: EASE_OUT_EXPO,
                    }}
                    className={`flex items-center justify-between rounded-xl border px-3.5 py-2.5 transition-colors duration-300 ${
                      isDone
                        ? "border-emerald-500/25 bg-emerald-500/[0.06]"
                        : isCurrent
                          ? "border-[var(--primary)]/35 bg-[var(--primary)]/[0.07]"
                          : "border-[var(--border)] bg-[var(--surface-muted)]/50 opacity-60"
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <Icon
                        className={`h-4 w-4 shrink-0 ${
                          isDone
                            ? "text-emerald-500"
                            : isCurrent
                              ? "text-[var(--primary)]"
                              : "text-[var(--muted)]"
                        }`}
                      />
                      <span className="truncate text-xs sm:text-sm font-medium text-[var(--text)]">
                        {step.label}
                      </span>
                    </div>

                    <div className="ml-3 shrink-0">
                      {isDone ? (
                        <motion.div
                          initial={{ scale: 0.5, opacity: 0 }}
                          animate={{ scale: 1, opacity: 1 }}
                          transition={{
                            type: "spring",
                            stiffness: 400,
                            damping: 20,
                          }}
                        >
                          <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                        </motion.div>
                      ) : isCurrent ? (
                        <span className="block h-2 w-2 rounded-full bg-[var(--primary)] animate-ping" />
                      ) : (
                        <span className="block h-2 w-2 rounded-full bg-[var(--muted)]/40" />
                      )}
                    </div>
                  </motion.div>
                );
              })}
            </div>

            {/* Progress Bar */}
            <div className="mt-6">
              <div className="h-1.5 w-full overflow-hidden rounded-full bg-[var(--surface-muted)]">
                <motion.div
                  className="h-full rounded-full bg-gradient-to-r from-[var(--primary)] via-[var(--secondary)] to-[var(--accent)]"
                  initial={{ width: "8%" }}
                  animate={{ width: `${progressPercent}%` }}
                  transition={{ duration: 0.45, ease: EASE_OUT_EXPO }}
                />
              </div>

              <div className="mt-3 flex items-center justify-between text-xs text-[var(--muted)]">
                <span>Launching dashboard...</span>
                <button
                  type="button"
                  onClick={handleSkip}
                  className="inline-flex items-center gap-1 font-medium text-[var(--primary)] hover:opacity-80 transition cursor-pointer"
                >
                  Skip
                  <ArrowRight className="h-3 w-3" />
                </button>
              </div>
            </div>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
