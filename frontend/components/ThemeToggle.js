"use client";

import { Moon, Sun, Sparkles } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useEffect, useState } from "react";

export default function ThemeToggle({ className = "" }) {
  const [dark, setDark] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem("theme");
    const prefersDark =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-color-scheme: dark)").matches;
    const isDark = saved ? saved === "dark" : prefersDark;

    document.documentElement.classList.toggle("dark", isDark);
    setDark(isDark);
    setMounted(true);
  }, []);

  const toggleTheme = () => {
    const nextDark = !dark;
    document.documentElement.classList.toggle("dark", nextDark);
    localStorage.setItem("theme", nextDark ? "dark" : "light");
    setDark(nextDark);
  };

  if (!mounted) {
    return (
      <div
        aria-hidden="true"
        className={`h-9 w-[68px] rounded-full bg-white/70 dark:bg-zinc-900/70 border border-slate-200/80 dark:border-zinc-800/80 backdrop-blur-xl ${className}`}
      />
    );
  }

  return (
    <motion.button
      type="button"
      role="switch"
      aria-checked={dark}
      aria-label={dark ? "Switch to light mode" : "Switch to dark mode"}
      title={dark ? "Switch to light mode" : "Switch to dark mode"}
      onClick={toggleTheme}
      whileHover={{ scale: 1.04 }}
      whileTap={{ scale: 0.94 }}
      className={`
        group relative inline-flex h-9 w-[68px] shrink-0 cursor-pointer items-center rounded-full p-1
        backdrop-blur-2xl transition-colors duration-300 focus:outline-none
        focus-visible:ring-2 focus-visible:ring-[var(--primary)] focus-visible:ring-offset-2
        ${
          dark
            ? "bg-zinc-900/85 border border-indigo-400/25 shadow-[0_8px_24px_-6px_rgba(99,102,241,0.45),inset_0_1px_0_rgba(255,255,255,0.08)]"
            : "bg-white/85 border border-slate-200/90 shadow-[0_8px_24px_-6px_rgba(79,70,229,0.18),inset_0_1px_0_rgba(255,255,255,0.9)]"
        }
        ${className}
      `}
    >
      {/* Subtle ambient glow behind track */}
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute -inset-1 rounded-full blur-md transition-opacity duration-500 ${
          dark
            ? "bg-gradient-to-r from-indigo-500/25 via-violet-500/25 to-cyan-400/25 opacity-75 group-hover:opacity-100"
            : "bg-gradient-to-r from-amber-300/35 via-orange-300/25 to-indigo-300/25 opacity-60 group-hover:opacity-100"
        }`}
      />

      {/* Inactive background icons */}
      <span className="relative z-0 flex w-full items-center justify-between px-1.5">
        <Sun
          className={`h-3.5 w-3.5 transition-opacity duration-300 ${
            dark ? "text-amber-300/40 opacity-60" : "opacity-0"
          }`}
        />
        <span className="relative flex items-center">
          {dark && (
            <Sparkles className="h-2.5 w-2.5 text-cyan-300/60 mr-1 animate-pulse" />
          )}
          <Moon
            className={`h-3.5 w-3.5 transition-opacity duration-300 ${
              dark ? "opacity-0" : "text-indigo-500/45 opacity-70"
            }`}
          />
        </span>
      </span>

      {/* Sliding Spring Thumb */}
      <motion.span
        layout
        transition={{ type: "spring", stiffness: 520, damping: 32 }}
        className={`
          absolute top-1 z-10 flex h-7 w-7 items-center justify-center rounded-full shadow-md
          ${
            dark
              ? "right-1 bg-gradient-to-br from-indigo-500 via-violet-500 to-cyan-500 text-white shadow-indigo-500/40"
              : "left-1 bg-gradient-to-br from-amber-400 via-orange-400 to-rose-400 text-white shadow-amber-500/40"
          }
        `}
      >
        <AnimatePresence mode="wait" initial={false}>
          {dark ? (
            <motion.span
              key="moon"
              initial={{ rotate: -90, scale: 0.5, opacity: 0 }}
              animate={{ rotate: 0, scale: 1, opacity: 1 }}
              exit={{ rotate: 90, scale: 0.5, opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="flex items-center justify-center"
            >
              <Moon className="h-3.5 w-3.5 fill-white/20" />
            </motion.span>
          ) : (
            <motion.span
              key="sun"
              initial={{ rotate: 90, scale: 0.5, opacity: 0 }}
              animate={{ rotate: 0, scale: 1, opacity: 1 }}
              exit={{ rotate: -90, scale: 0.5, opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="flex items-center justify-center"
            >
              <Sun className="h-3.5 w-3.5 fill-white/25" />
            </motion.span>
          )}
        </AnimatePresence>
      </motion.span>
    </motion.button>
  );
}
