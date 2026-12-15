"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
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

const springLift = {
  type: "spring",
  stiffness: 460,
  damping: 24,
  mass: 0.75,
};

const activePillSpring = {
  type: "spring",
  stiffness: 420,
  damping: 30,
};

export default function Navbar() {
  const pathname = usePathname();
  const { user, logout } = useAuth();

  const [open, setOpen] = useState(false); // profile dropdown
  const [mobileOpen, setMobileOpen] = useState(false); // mobile menu
  const [scrolled, setScrolled] = useState(false);
  const headerRef = useRef(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 10);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setOpen(false);
    setMobileOpen(false);
  }, [pathname]);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (headerRef.current && !headerRef.current.contains(e.target)) {
        setOpen(false);
        setMobileOpen(false);
      }
    };
    const handleKeyDown = (e) => {
      if (e.key === "Escape") {
        setOpen(false);
        setMobileOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  if (!user) return null;

  return (
    <motion.header
      ref={headerRef}
      initial={{ y: -20, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ type: "spring", stiffness: 360, damping: 28 }}
      className="fixed top-2.5 sm:top-4 left-1/2 -translate-x-1/2 z-50 w-[96%] sm:w-[95%] max-w-7xl"
    >
      {/* Subtle ambient glow aura behind navbar */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute -inset-x-4 -inset-y-1 rounded-3xl blur-2xl transition-opacity duration-500 ${
          scrolled ? "opacity-55" : "opacity-35"
        } bg-gradient-to-r from-indigo-500/20 via-violet-500/20 to-cyan-400/20 dark:from-indigo-500/25 dark:via-violet-500/20 dark:to-cyan-400/20`}
      />

      <motion.div
        animate={{
          y: scrolled ? 0 : 2,
        }}
        transition={springLift}
        className={`
          relative backdrop-blur-2xl border rounded-2xl sm:rounded-[1.25rem] px-3 sm:px-5
          flex items-center justify-between gap-2
          transition-[padding,background-color,border-color,box-shadow] duration-300
          ${
            scrolled
              ? "py-1.5 sm:py-2 bg-white/88 dark:bg-zinc-950/82 border-slate-200/90 dark:border-white/10 shadow-[0_18px_45px_-12px_rgba(15,23,42,0.16),inset_0_1px_0_rgba(255,255,255,0.85)] dark:shadow-[0_20px_50px_-12px_rgba(0,0,0,0.75),inset_0_1px_0_rgba(255,255,255,0.08)]"
              : "py-2 sm:py-2.5 bg-white/74 dark:bg-zinc-900/68 border-slate-200/70 dark:border-white/[0.08] shadow-[0_12px_36px_-10px_rgba(79,70,229,0.12),inset_0_1px_0_rgba(255,255,255,0.75)] dark:shadow-[0_16px_40px_-12px_rgba(0,0,0,0.55),inset_0_1px_0_rgba(255,255,255,0.06)]"
          }
        `}
      >
        {/* Top specular gradient hairline */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-8 top-0 h-px bg-gradient-to-r from-transparent via-indigo-400/45 dark:via-indigo-400/35 to-transparent"
        />

        {/* Logo with spring lift */}
        <motion.div
          whileHover={{ y: -2, scale: 1.02 }}
          whileTap={{ y: 0, scale: 0.97 }}
          transition={springLift}
          className="shrink-0"
        >
          <Link
            href="/dashboard"
            className="group flex items-center gap-2 sm:gap-2.5 rounded-xl focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/60"
          >
            <div className="relative">
              <span
                aria-hidden="true"
                className="absolute -inset-1 rounded-xl bg-gradient-to-br from-indigo-500/30 via-violet-500/25 to-cyan-400/30 blur-md opacity-0 group-hover:opacity-100 transition-opacity duration-300"
              />
              <Image
                src="/icon.png"
                alt="UniPulse"
                width={38}
                height={38}
                className="relative rounded-lg sm:rounded-xl shadow-md ring-1 ring-black/5 dark:ring-white/10 w-8 h-8 sm:w-[40px] sm:h-[40px] transition-transform duration-300"
              />
            </div>
            <span className="font-bold tracking-tight text-base sm:text-lg bg-gradient-to-r from-indigo-600 via-violet-600 to-cyan-500 dark:from-indigo-400 dark:via-violet-400 dark:to-cyan-400 bg-clip-text text-transparent">
              UniPulse
            </span>
          </Link>
        </motion.div>

        {/* Desktop Nav */}
        <nav
          aria-label="Primary"
          className="hidden lg:flex items-center gap-1 bg-slate-100/80 dark:bg-zinc-900/75 border border-slate-200/75 dark:border-white/[0.06] p-1 rounded-xl shadow-[inset_0_1px_2px_rgba(15,23,42,0.05)] dark:shadow-[inset_0_1px_2px_rgba(0,0,0,0.4)]"
        >
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = pathname === item.href;

            return (
              <motion.div
                key={item.href}
                whileHover={{ y: -2.5, scale: 1.02 }}
                whileTap={{ y: 0, scale: 0.96 }}
                transition={springLift}
                className="relative"
              >
                <Link
                  href={item.href}
                  className={`
                    group relative flex items-center gap-2 px-3.5 py-1.5 text-sm font-medium rounded-lg
                    transition-colors duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/60
                    ${
                      active
                        ? "text-indigo-600 dark:text-indigo-300"
                        : "text-slate-600 dark:text-zinc-300 hover:text-slate-900 dark:hover:text-white"
                    }
                  `}
                >
                  {active && (
                    <motion.span
                      layoutId="navbar-active-pill"
                      transition={activePillSpring}
                      className="
                        absolute inset-0 rounded-lg
                        bg-white dark:bg-zinc-950/95
                        ring-1 ring-indigo-500/20 dark:ring-indigo-400/25
                        shadow-[0_6px_18px_-4px_rgba(79,70,229,0.28),inset_0_1px_0_rgba(255,255,255,0.9)]
                        dark:shadow-[0_6px_22px_-4px_rgba(99,102,241,0.45),inset_0_1px_0_rgba(255,255,255,0.08)]
                      "
                    >
                      <span
                        aria-hidden="true"
                        className="absolute inset-x-3 -bottom-px h-[2px] rounded-full bg-gradient-to-r from-indigo-500 via-violet-500 to-cyan-400 opacity-85"
                      />
                    </motion.span>
                  )}

                  {!active && (
                    <span
                      aria-hidden="true"
                      className="absolute inset-0 rounded-lg bg-white/60 dark:bg-white/[0.05] opacity-0 group-hover:opacity-100 transition-opacity duration-200"
                    />
                  )}

                  <Icon
                    size={15}
                    className={`relative z-10 transition-transform duration-200 group-hover:scale-110 ${
                      active
                        ? "text-indigo-600 dark:text-indigo-400"
                        : "text-slate-500 dark:text-zinc-400 group-hover:text-indigo-500 dark:group-hover:text-indigo-300"
                    }`}
                  />
                  <span className="relative z-10">{item.name}</span>
                </Link>
              </motion.div>
            );
          })}
        </nav>

        {/* Right Controls */}
        <div className="flex items-center gap-2 sm:gap-2.5 relative shrink-0">
          <div className="hidden sm:flex items-center">
            <ThemeToggle />
          </div>

          {/* Mobile Hamburger */}
          <motion.button
            type="button"
            whileHover={{ y: -2, scale: 1.04 }}
            whileTap={{ y: 0, scale: 0.94 }}
            transition={springLift}
            aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
            aria-expanded={mobileOpen}
            onClick={() => {
              setMobileOpen((prev) => !prev);
              setOpen(false);
            }}
            className="lg:hidden p-2 rounded-xl bg-slate-100/75 dark:bg-zinc-800/75 border border-slate-200/70 dark:border-white/[0.08] hover:bg-slate-200/80 dark:hover:bg-zinc-800 transition-colors text-slate-700 dark:text-zinc-200 cursor-pointer"
          >
            {mobileOpen ? <X size={20} /> : <Menu size={20} />}
          </motion.button>

          {/* Profile Button with spring lift */}
          <motion.button
            type="button"
            whileHover={{ y: -2, scale: 1.02 }}
            whileTap={{ y: 0, scale: 0.96 }}
            transition={springLift}
            aria-label="Open profile menu"
            aria-expanded={open}
            onClick={() => {
              setOpen((prev) => !prev);
              setMobileOpen(false);
            }}
            className="
              group flex items-center gap-2 cursor-pointer
              bg-slate-100/85 dark:bg-zinc-800/85
              border border-slate-200/80 dark:border-white/[0.08]
              p-1 sm:pl-1.5 sm:pr-3 sm:py-1 rounded-full
              hover:bg-white dark:hover:bg-zinc-800
              hover:border-indigo-300/70 dark:hover:border-indigo-400/30
              shadow-sm hover:shadow-[0_6px_18px_-4px_rgba(79,70,229,0.22)]
              transition-colors duration-200
              focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/60
            "
          >
            <div className="relative w-8 h-8 rounded-full bg-gradient-to-br from-indigo-500 via-violet-500 to-cyan-500 flex items-center justify-center text-white text-sm font-bold shadow-md ring-2 ring-white/80 dark:ring-zinc-900">
              {user?.name?.[0]?.toUpperCase() || "U"}
            </div>
            <span className="hidden sm:block text-sm font-medium text-slate-800 dark:text-zinc-200 max-w-[110px] truncate">
              {user?.name || "Student"}
            </span>
            <ChevronDown
              size={15}
              className={`hidden sm:block text-slate-500 dark:text-zinc-400 transition-transform duration-200 ${
                open ? "rotate-180 text-indigo-500 dark:text-indigo-400" : ""
              }`}
            />
          </motion.button>

          {/* Profile Dropdown */}
          <AnimatePresence>
            {open && (
              <motion.div
                initial={{ opacity: 0, y: -10, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -8, scale: 0.96 }}
                transition={{ type: "spring", stiffness: 460, damping: 28 }}
                className="
                  absolute right-0 top-14 w-60 max-w-[calc(100vw-2rem)]
                  bg-white/95 dark:bg-zinc-950/95 backdrop-blur-2xl
                  border border-slate-200/90 dark:border-white/10
                  rounded-2xl shadow-[0_20px_50px_-12px_rgba(15,23,42,0.22)] dark:shadow-[0_24px_60px_-12px_rgba(0,0,0,0.8)]
                  p-2 z-50 origin-top-right
                "
              >
                <div className="px-3 py-2.5 rounded-xl bg-slate-50/90 dark:bg-zinc-900/80 border border-slate-200/60 dark:border-white/[0.06]">
                  <p className="text-sm font-semibold text-slate-900 dark:text-zinc-100 truncate">
                    {user?.name}
                  </p>
                  <p className="text-xs text-slate-500 dark:text-zinc-400 truncate mt-0.5">
                    {user?.email}
                  </p>
                </div>

                <div className="my-1.5 space-y-0.5">
                  <motion.div
                    whileHover={{ x: 2 }}
                    whileTap={{ scale: 0.98 }}
                    transition={springLift}
                  >
                    <Link
                      href="/profile"
                      onClick={() => setOpen(false)}
                      className="w-full px-3 py-2 rounded-xl text-sm font-medium flex items-center gap-2.5 text-slate-700 dark:text-zinc-200 hover:bg-indigo-50/80 dark:hover:bg-indigo-500/10 hover:text-indigo-600 dark:hover:text-indigo-300 transition-colors"
                    >
                      <User size={16} />
                      Profile
                    </Link>
                  </motion.div>

                  <motion.button
                    type="button"
                    whileHover={{ x: 2 }}
                    whileTap={{ scale: 0.98 }}
                    transition={springLift}
                    onClick={() => {
                      setOpen(false);
                      logout();
                    }}
                    className="w-full px-3 py-2 rounded-xl text-sm font-medium flex items-center gap-2.5 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-500/10 transition-colors cursor-pointer"
                  >
                    <LogOut size={16} />
                    Logout
                  </motion.button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </motion.div>

      {/* Mobile Menu */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, y: -12, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.97 }}
            transition={{ type: "spring", stiffness: 420, damping: 28 }}
            className="
              lg:hidden mt-2 rounded-2xl origin-top
              bg-white/95 dark:bg-zinc-950/95 backdrop-blur-2xl
              text-slate-800 dark:text-zinc-100
              border border-slate-200/90 dark:border-white/10
              shadow-[0_24px_50px_-12px_rgba(15,23,42,0.24)] dark:shadow-[0_24px_60px_-12px_rgba(0,0,0,0.85)]
              p-2 space-y-0.5
              max-h-[calc(100vh-5rem)] overflow-y-auto
            "
          >
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = pathname === item.href;

              return (
                <motion.div
                  key={item.href}
                  whileHover={{ x: 3 }}
                  whileTap={{ scale: 0.98 }}
                  transition={springLift}
                >
                  <Link
                    href={item.href}
                    onClick={() => setMobileOpen(false)}
                    className={`
                      flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm
                      transition-colors duration-200
                      ${
                        active
                          ? "bg-indigo-500/12 text-indigo-600 dark:text-indigo-300 ring-1 ring-indigo-500/30 shadow-sm"
                          : "text-slate-600 dark:text-zinc-300 hover:bg-slate-100 dark:hover:bg-zinc-800/80 hover:text-slate-900 dark:hover:text-white"
                      }
                    `}
                  >
                    <Icon size={17} className="opacity-90" />
                    <span className="font-medium">{item.name}</span>
                  </Link>
                </motion.div>
              );
            })}

            <div className="border-t border-slate-200/80 dark:border-white/[0.08] my-1.5" />

            {/* Theme Toggle inside mobile menu on extra-small screens */}
            <div className="sm:hidden flex items-center justify-between px-3 py-2">
              <span className="text-sm font-medium text-slate-600 dark:text-zinc-300">
                Appearance
              </span>
              <ThemeToggle />
            </div>

            {/* Profile */}
            <motion.div
              whileHover={{ x: 3 }}
              whileTap={{ scale: 0.98 }}
              transition={springLift}
            >
              <Link
                href="/profile"
                onClick={() => setMobileOpen(false)}
                className="
                  flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm
                  text-slate-600 dark:text-zinc-300 hover:bg-slate-100 dark:hover:bg-zinc-800/80 hover:text-slate-900 dark:hover:text-white
                  transition-colors
                "
              >
                <User size={17} />
                <span className="font-medium">Profile</span>
              </Link>
            </motion.div>

            {/* Logout */}
            <motion.button
              type="button"
              whileHover={{ x: 3 }}
              whileTap={{ scale: 0.98 }}
              transition={springLift}
              onClick={() => {
                setMobileOpen(false);
                logout();
              }}
              className="
                flex items-center gap-2.5 px-3 py-2.5 rounded-xl w-full text-sm
                text-red-600 dark:text-red-400 hover:text-red-500 dark:hover:text-red-300
                hover:bg-red-50 dark:hover:bg-red-500/10 transition-colors cursor-pointer
              "
            >
              <LogOut size={17} />
              <span className="font-medium">Logout</span>
            </motion.button>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.header>
  );
}
