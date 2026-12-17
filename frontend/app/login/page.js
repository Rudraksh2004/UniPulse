"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import toast from "react-hot-toast";
import {
  motion,
  AnimatePresence,
  useMotionValue,
  useSpring,
  useTransform,
  useReducedMotion,
} from "framer-motion";
import {
  Mail,
  Lock,
  User,
  Eye,
  EyeOff,
  ArrowLeft,
  ArrowRight,
  Loader2,
  CheckCircle2,
  BarChart3,
  CalendarDays,
  Sparkles,
  ShieldCheck,
  Zap,
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import DashboardTransition from "../../components/DashboardTransition";

const EASE_OUT_EXPO = [0.22, 1, 0.36, 1];

const SHOWCASE_COPY = {
  login: {
    badge: "Student OS",
    titlePrefix: "Your entire semester,",
    titleHighlight: "in perfect sync.",
    subtitle:
      "Track attendance thresholds, organize your weekly timetable, and stay ahead of every exam and assignment deadline.",
  },
  signup: {
    badge: "Join UniPulse",
    titlePrefix: "Start your semester,",
    titleHighlight: "ahead of schedule.",
    subtitle:
      "Set up your academic command center in seconds—smart attendance alerts, live schedules, and zero missed deadlines.",
  },
};

function getPasswordStrength(pw) {
  if (!pw) return { score: 0, label: "", color: "bg-slate-400" };
  let score = 0;
  if (pw.length >= 6) score += 1;
  if (pw.length >= 10) score += 1;
  if (/[A-Z]/.test(pw) && /[0-9]/.test(pw)) score += 1;
  if (/[^A-Za-z0-9]/.test(pw)) score += 1;

  if (score <= 1) return { score: 1, label: "Weak", color: "bg-rose-500" };
  if (score === 2) return { score: 2, label: "Fair", color: "bg-amber-500" };
  if (score === 3) return { score: 3, label: "Good", color: "bg-cyan-500" };
  return { score: 4, label: "Strong", color: "bg-emerald-500" };
}

export default function AuthPage() {
  const router = useRouter();
  const { user, setUser, setToken } = useAuth();
  const shouldReduceMotion = useReducedMotion();

  const [mode, setMode] = useState("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [shakeKey, setShakeKey] = useState(0);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [transitionInfo, setTransitionInfo] = useState({
    mode: "login",
    userName: "",
  });

  // Cursor tracking for interactive 3D showcase panel
  const showcaseRef = useRef(null);
  const mouseX = useMotionValue(0.5);
  const mouseY = useMotionValue(0.5);

  const smoothX = useSpring(mouseX, { stiffness: 120, damping: 20 });
  const smoothY = useSpring(mouseY, { stiffness: 120, damping: 20 });

  const spotlightLeft = useTransform(smoothX, [0, 1], ["0%", "100%"]);
  const spotlightTop = useTransform(smoothY, [0, 1], ["0%", "100%"]);
  const cardParallaxX = useTransform(smoothX, [0, 1], [-8, 8]);
  const cardParallaxY = useTransform(smoothY, [0, 1], [-6, 6]);
  const cardParallaxXReverse = useTransform(smoothX, [0, 1], [6, -6]);
  const cardParallaxYReverse = useTransform(smoothY, [0, 1], [5, -5]);

  const handleShowcaseMouseMove = (e) => {
    if (shouldReduceMotion || !showcaseRef.current) return;
    const rect = showcaseRef.current.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width;
    const y = (e.clientY - rect.top) / rect.height;
    mouseX.set(Math.max(0, Math.min(1, x)));
    mouseY.set(Math.max(0, Math.min(1, y)));
  };

  const handleShowcaseMouseLeave = () => {
    mouseX.set(0.5);
    mouseY.set(0.5);
  };

  // Support /login?mode=signup deep links
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get("mode") === "signup") {
      setMode("signup");
    }
  }, []);

  // AUTO REDIRECT IF ALREADY LOGGED IN
  useEffect(() => {
    if (user && !isTransitioning) {
      router.replace("/dashboard");
    }
  }, [user, isTransitioning, router]);

  const handleTransitionComplete = useCallback(() => {
    router.replace("/dashboard");
  }, [router]);

  const triggerShake = () => {
    setShakeKey((k) => k + 1);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!email || !password || (mode === "signup" && !name)) {
      toast.error("All fields are required");
      triggerShake();
      return;
    }

    try {
      setLoading(true);

      const endpoint =
        mode === "login"
          ? `${process.env.NEXT_PUBLIC_API_URL}/api/auth/login`
          : `${process.env.NEXT_PUBLIC_API_URL}/api/auth/signup`;

      const body =
        mode === "login" ? { email, password } : { name, email, password };

      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });

      let data = {};
      const text = await res.text();
      try {
        data = text ? JSON.parse(text) : {};
      } catch {
        data = {};
      }

      if (!res.ok) {
        throw new Error(data.message || "Something went wrong");
      }

      if (mode === "signup") {
        if (data.token && data.user) {
          localStorage.setItem("token", data.token);
          localStorage.setItem("user", JSON.stringify(data.user));
          setTransitionInfo({
            mode: "signup",
            userName: data.user.name || name,
          });
          setIsTransitioning(true);
          setToken?.(data.token);
          setUser(data.user);
          router.prefetch("/dashboard");
          toast.success("Account created! Welcome to UniPulse.");
          return;
        }
        toast.success("Account created! Please login.");
        setMode("login");
        setPassword("");
        return;
      }

      // LOGIN SUCCESS
      localStorage.setItem("token", data.token);
      localStorage.setItem("user", JSON.stringify(data.user));

      setTransitionInfo({
        mode: "login",
        userName: data.user?.name || "",
      });
      setIsTransitioning(true);
      setToken?.(data.token);
      setUser(data.user);
      router.prefetch("/dashboard");
      toast.success("Welcome back!");
    } catch (err) {
      toast.error(err.message);
      triggerShake();
    } finally {
      setLoading(false);
    }
  };

  const copy = SHOWCASE_COPY[mode];
  const strength = getPasswordStrength(password);

  if (isTransitioning) {
    return (
      <DashboardTransition
        mode={transitionInfo.mode}
        userName={transitionInfo.userName}
        onComplete={handleTransitionComplete}
      />
    );
  }

  return (
    <div className="relative min-h-screen flex items-center justify-center px-3 pt-14 pb-5 sm:p-6 lg:p-10 overflow-hidden">
      {/* Floating ambient particles behind the auth card */}
      {!shouldReduceMotion && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 overflow-hidden"
        >
          {[
            { left: "12%", top: "20%", size: 6, delay: 0, dur: 7 },
            { left: "82%", top: "18%", size: 8, delay: 1.4, dur: 9 },
            { left: "74%", top: "78%", size: 5, delay: 0.7, dur: 8 },
            { left: "20%", top: "82%", size: 7, delay: 2.1, dur: 10 },
          ].map((dot, idx) => (
            <motion.span
              key={idx}
              className="absolute rounded-full bg-gradient-to-br from-[var(--primary)] to-[var(--accent)] opacity-30 blur-[1px]"
              style={{
                left: dot.left,
                top: dot.top,
                width: dot.size,
                height: dot.size,
              }}
              animate={{
                y: [0, -18, 0],
                opacity: [0.2, 0.55, 0.2],
                scale: [1, 1.3, 1],
              }}
              transition={{
                duration: dot.dur,
                repeat: Infinity,
                delay: dot.delay,
                ease: "easeInOut",
              }}
            />
          ))}
        </div>
      )}

      {/* Main Split Container with subtle animated outer glow */}
      <motion.div
        initial={{ opacity: 0, y: 28, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.65, ease: EASE_OUT_EXPO }}
        className="relative w-full max-w-5xl rounded-2xl sm:rounded-[2rem] p-[1px] bg-gradient-to-br from-[var(--primary)]/35 via-[var(--border)] to-[var(--accent)]/35 shadow-2xl shadow-slate-900/15 dark:shadow-black/70"
      >
        {/* Inner Surface */}
        <div className="w-full grid lg:grid-cols-12 rounded-[calc(1rem-1px)] sm:rounded-[calc(2rem-1px)] bg-[var(--surface)] overflow-hidden">
          {/* LEFT SHOWCASE PANEL (Desktop) */}
          <div
            ref={showcaseRef}
            onMouseMove={handleShowcaseMouseMove}
            onMouseLeave={handleShowcaseMouseLeave}
            className="hidden lg:flex lg:col-span-6 relative flex-col justify-between p-10 bg-gradient-to-br from-[#090E23] via-[#11183A] to-[#08132B] text-white overflow-hidden select-none"
          >
            {/* Decorative grid */}
            <div className="bg-grid-pattern absolute inset-0 opacity-20" />

            {/* Interactive Cursor Spotlight */}
            {!shouldReduceMotion && (
              <motion.div
                className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 w-[380px] h-[380px] rounded-full opacity-35 blur-[80px]"
                style={{
                  left: spotlightLeft,
                  top: spotlightTop,
                  background:
                    "radial-gradient(circle, rgba(99,102,241,0.7) 0%, rgba(34,211,238,0.35) 45%, transparent 70%)",
                }}
              />
            )}

            {/* Animated Aurora Orbs */}
            <motion.div
              animate={
                shouldReduceMotion
                  ? undefined
                  : {
                      scale: [1, 1.15, 1],
                      x: [0, 18, 0],
                      y: [0, -14, 0],
                    }
              }
              transition={{ duration: 10, repeat: Infinity, ease: "easeInOut" }}
              className="absolute -top-24 -right-24 h-72 w-72 rounded-full opacity-45 blur-[90px]"
              style={{
                background:
                  "radial-gradient(circle, #6366f1 0%, #8b5cf6 50%, transparent 75%)",
              }}
            />
            <motion.div
              animate={
                shouldReduceMotion
                  ? undefined
                  : {
                      scale: [1, 1.2, 1],
                      x: [0, -16, 0],
                      y: [0, 16, 0],
                    }
              }
              transition={{
                duration: 12,
                repeat: Infinity,
                ease: "easeInOut",
                delay: 1,
              }}
              className="absolute -bottom-24 -left-16 h-64 w-64 rounded-full opacity-40 blur-[90px]"
              style={{
                background:
                  "radial-gradient(circle, #22d3ee 0%, transparent 75%)",
              }}
            />

            {/* Rotating Orbital Ring */}
            {!shouldReduceMotion && (
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 48, repeat: Infinity, ease: "linear" }}
                className="pointer-events-none absolute -right-28 top-1/2 -translate-y-1/2 w-[420px] h-[420px] rounded-full border border-dashed border-white/[0.08]"
              >
                <span className="absolute -top-1 left-1/2 -translate-x-1/2 w-2 h-2 rounded-full bg-cyan-300 shadow-[0_0_12px_2px_rgba(34,211,238,0.8)]" />
              </motion.div>
            )}

            {/* Top Brand */}
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.1, ease: EASE_OUT_EXPO }}
              className="relative z-10 flex items-center justify-between"
            >
              <Link href="/" className="flex items-center gap-3 group">
                <motion.div
                  whileHover={{ rotate: -6, scale: 1.06 }}
                  transition={{ type: "spring", stiffness: 400, damping: 20 }}
                >
                  <Image
                    src="/icon.png"
                    alt="UniPulse"
                    width={38}
                    height={38}
                    className="rounded-xl shadow-lg shadow-indigo-500/20"
                  />
                </motion.div>
                <span className="text-xl font-bold tracking-tight text-white">
                  UniPulse
                </span>
              </Link>

              <AnimatePresence mode="wait">
                <motion.span
                  key={copy.badge}
                  initial={{ opacity: 0, y: -6, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 6, scale: 0.95 }}
                  transition={{ duration: 0.25 }}
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 border border-white/15 text-xs font-medium text-cyan-200 backdrop-blur-md"
                >
                  <Sparkles className="w-3 h-3 animate-pulse" />
                  {copy.badge}
                </motion.span>
              </AnimatePresence>
            </motion.div>

            {/* Middle Copy + Floating Preview Cards */}
            <div className="relative z-10 space-y-6 my-auto py-8">
              <AnimatePresence mode="wait">
                <motion.div
                  key={mode}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -12 }}
                  transition={{ duration: 0.32, ease: EASE_OUT_EXPO }}
                  className="space-y-4"
                >
                  <h2 className="text-3xl xl:text-4xl font-bold leading-tight tracking-tight">
                    {copy.titlePrefix}{" "}
                    <span className="bg-gradient-to-r from-indigo-300 via-violet-300 to-cyan-300 bg-clip-text text-transparent">
                      {copy.titleHighlight}
                    </span>
                  </h2>
                  <p className="text-sm text-slate-300 leading-relaxed max-w-md">
                    {copy.subtitle}
                  </p>
                </motion.div>
              </AnimatePresence>

              {/* Floating Mini Cards with 3D Parallax & Gentle Bobbing */}
              <div className="space-y-3.5 pt-2">
                <motion.div
                  style={
                    shouldReduceMotion
                      ? undefined
                      : { x: cardParallaxX, y: cardParallaxY }
                  }
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.55, delay: 0.2, ease: EASE_OUT_EXPO }}
                >
                  <motion.div
                    animate={
                      shouldReduceMotion ? undefined : { y: [0, -4, 0] }
                    }
                    transition={{
                      duration: 5,
                      repeat: Infinity,
                      ease: "easeInOut",
                    }}
                    whileHover={{ scale: 1.02, y: -2 }}
                    className="group relative overflow-hidden flex items-center justify-between p-4 rounded-2xl bg-white/[0.07] hover:bg-white/[0.11] border border-white/10 hover:border-white/20 backdrop-blur-md transition-colors"
                  >
                    {/* Subtle card sheen */}
                    <div className="pointer-events-none absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-1000 bg-gradient-to-r from-transparent via-white/[0.08] to-transparent" />
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-teal-400/15 border border-teal-400/25 flex items-center justify-center text-teal-300">
                        <BarChart3 className="w-5 h-5" />
                      </div>
                      <div>
                        <p className="text-xs text-slate-300">
                          Overall Attendance
                        </p>
                        <p className="text-sm font-semibold text-white">
                          92.4% • Safe Zone
                        </p>
                      </div>
                    </div>
                    <div className="flex flex-col items-end gap-1.5">
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-emerald-400/15 text-emerald-300">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" />
                        On Track
                      </span>
                    </div>
                  </motion.div>
                </motion.div>

                <motion.div
                  style={
                    shouldReduceMotion
                      ? undefined
                      : { x: cardParallaxXReverse, y: cardParallaxYReverse }
                  }
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.55, delay: 0.32, ease: EASE_OUT_EXPO }}
                >
                  <motion.div
                    animate={
                      shouldReduceMotion ? undefined : { y: [0, 4, 0] }
                    }
                    transition={{
                      duration: 6,
                      repeat: Infinity,
                      ease: "easeInOut",
                      delay: 0.8,
                    }}
                    whileHover={{ scale: 1.02, y: -2 }}
                    className="group relative overflow-hidden flex items-center justify-between p-4 rounded-2xl bg-white/[0.07] hover:bg-white/[0.11] border border-white/10 hover:border-white/20 backdrop-blur-md transition-colors"
                  >
                    <div className="pointer-events-none absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-1000 bg-gradient-to-r from-transparent via-white/[0.08] to-transparent" />
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-indigo-400/15 border border-indigo-400/25 flex items-center justify-center text-indigo-300">
                        <CalendarDays className="w-5 h-5" />
                      </div>
                      <div>
                        <p className="text-xs text-slate-300">Next Lecture</p>
                        <p className="text-sm font-semibold text-white">
                          Data Structures • 10:00 AM
                        </p>
                      </div>
                    </div>
                    <span className="px-2.5 py-1 rounded-lg bg-white/[0.06] border border-white/10 text-xs font-mono text-cyan-200">
                      LH-204
                    </span>
                  </motion.div>
                </motion.div>
              </div>
            </div>

            {/* Bottom Highlights */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.5, delay: 0.45 }}
              className="relative z-10 flex flex-wrap gap-x-5 gap-y-2 text-xs text-slate-300"
            >
              <span className="flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-cyan-300" />
                Private &amp; encrypted
              </span>
              <span className="flex items-center gap-1.5">
                <Zap className="w-3.5 h-3.5 text-indigo-300" />
                Instant sync
              </span>
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-300" />
                99.9% uptime
              </span>
            </motion.div>
          </div>

          {/* RIGHT FORM PANEL */}
          <div className="lg:col-span-6 p-5 sm:p-10 lg:p-12 flex flex-col justify-center">
            {/* Top Back Link & Mobile Brand */}
            <motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.08, ease: EASE_OUT_EXPO }}
              className="flex items-center justify-between mb-8"
            >
              <Link
                href="/"
                className="group inline-flex items-center gap-1.5 text-xs font-medium text-[var(--muted)] hover:text-[var(--text)] transition-colors"
              >
                <ArrowLeft className="w-3.5 h-3.5 transition-transform group-hover:-translate-x-0.5" />
                Back to home
              </Link>

              <div className="flex lg:hidden items-center gap-2">
                <Image
                  src="/icon.png"
                  alt="UniPulse"
                  width={28}
                  height={28}
                  className="rounded-lg"
                />
                <span className="font-bold text-sm bg-gradient-to-r from-[var(--primary)] via-[var(--secondary)] to-[var(--accent)] bg-clip-text text-transparent">
                  UniPulse
                </span>
              </div>
            </motion.div>

            {/* Segmented Tab Switcher */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.14, ease: EASE_OUT_EXPO }}
              className="grid grid-cols-2 p-1 rounded-xl sm:rounded-2xl bg-[var(--surface-muted)] border border-[var(--border)] mb-5 sm:mb-8"
            >
              {[
                { id: "login", label: "Sign In" },
                { id: "signup", label: "Create Account" },
              ].map((tab) => {
                const active = mode === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setMode(tab.id)}
                    className={`relative py-2.5 text-sm font-semibold rounded-xl transition-colors cursor-pointer ${
                      active
                        ? "text-[var(--text)]"
                        : "text-[var(--muted)] hover:text-[var(--text)]"
                    }`}
                  >
                    {active && (
                      <motion.div
                        layoutId="auth-tab"
                        transition={{
                          type: "spring",
                          stiffness: 420,
                          damping: 32,
                        }}
                        className="absolute inset-0 rounded-xl bg-[var(--surface)] border border-[var(--border)] shadow-sm"
                      />
                    )}
                    <span className="relative z-10">{tab.label}</span>
                  </button>
                );
              })}
            </motion.div>

            {/* Animated Header */}
            <div className="mb-5 sm:mb-7 min-h-[58px]">
              <AnimatePresence mode="wait">
                <motion.div
                  key={mode}
                  initial={{ opacity: 0, y: 8, filter: "blur(4px)" }}
                  animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                  exit={{ opacity: 0, y: -8, filter: "blur(4px)" }}
                  transition={{ duration: 0.25, ease: EASE_OUT_EXPO }}
                  className="space-y-1 sm:space-y-1.5"
                >
                  <h1 className="text-xl sm:text-3xl font-bold tracking-tight text-[var(--text)]">
                    {mode === "login"
                      ? "Welcome back"
                      : "Get started with UniPulse"}
                  </h1>
                  <p className="text-sm text-[var(--muted)]">
                    {mode === "login"
                      ? "Enter your credentials to access your dashboard."
                      : "Create your student account in just a few seconds."}
                  </p>
                </motion.div>
              </AnimatePresence>
            </div>

            {/* Form with error-shake feedback */}
            <motion.form
              key={shakeKey}
              animate={
                shakeKey > 0 && !shouldReduceMotion
                  ? { x: [0, -8, 8, -5, 5, 0] }
                  : undefined
              }
              transition={{ duration: 0.36 }}
              onSubmit={handleSubmit}
              className="space-y-4"
            >
              <AnimatePresence initial={false} mode="popLayout">
                {mode === "signup" && (
                  <motion.div
                    key="name-field"
                    initial={{ opacity: 0, height: 0, y: -8 }}
                    animate={{ opacity: 1, height: "auto", y: 0 }}
                    exit={{ opacity: 0, height: 0, y: -8 }}
                    transition={{ duration: 0.28, ease: EASE_OUT_EXPO }}
                    className="overflow-hidden"
                  >
                    <InputField
                      label="Full name"
                      icon={User}
                      placeholder="Alex Johnson"
                      value={name}
                      onChange={setName}
                      autoComplete="name"
                    />
                  </motion.div>
                )}
              </AnimatePresence>

              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45, delay: 0.2, ease: EASE_OUT_EXPO }}
              >
                <InputField
                  label="Email address"
                  icon={Mail}
                  placeholder="you@university.edu"
                  value={email}
                  onChange={setEmail}
                  type="email"
                  autoComplete="email"
                />
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: 0.45,
                  delay: 0.26,
                  ease: EASE_OUT_EXPO,
                }}
                className="space-y-2"
              >
                <InputField
                  label="Password"
                  icon={Lock}
                  placeholder="••••••••"
                  value={password}
                  onChange={setPassword}
                  type={showPassword ? "text" : "password"}
                  autoComplete={
                    mode === "login" ? "current-password" : "new-password"
                  }
                  rightElement={
                    <motion.button
                      type="button"
                      whileTap={{ scale: 0.88 }}
                      onClick={() => setShowPassword((prev) => !prev)}
                      aria-label={
                        showPassword ? "Hide password" : "Show password"
                      }
                      className="text-[var(--muted)] hover:text-[var(--text)] transition-colors p-1 cursor-pointer"
                    >
                      <AnimatePresence mode="wait" initial={false}>
                        <motion.span
                          key={showPassword ? "hide" : "show"}
                          initial={{ opacity: 0, rotate: -20, scale: 0.8 }}
                          animate={{ opacity: 1, rotate: 0, scale: 1 }}
                          exit={{ opacity: 0, rotate: 20, scale: 0.8 }}
                          transition={{ duration: 0.15 }}
                          className="block"
                        >
                          {showPassword ? (
                            <EyeOff className="w-4 h-4" />
                          ) : (
                            <Eye className="w-4 h-4" />
                          )}
                        </motion.span>
                      </AnimatePresence>
                    </motion.button>
                  }
                />

                {/* Animated Password Strength Meter (Signup only) */}
                <AnimatePresence>
                  {mode === "signup" && password.length > 0 && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      exit={{ opacity: 0, height: 0 }}
                      transition={{ duration: 0.22 }}
                      className="overflow-hidden pt-0.5"
                    >
                      <div className="flex items-center justify-between gap-3">
                        <div className="flex-1 grid grid-cols-4 gap-1.5">
                          {[1, 2, 3, 4].map((step) => (
                            <div
                              key={step}
                              className="h-1 rounded-full bg-[var(--surface-muted)] overflow-hidden"
                            >
                              <motion.div
                                initial={{ scaleX: 0 }}
                                animate={{
                                  scaleX: strength.score >= step ? 1 : 0,
                                }}
                                transition={{
                                  duration: 0.28,
                                  ease: EASE_OUT_EXPO,
                                }}
                                style={{ transformOrigin: "left" }}
                                className={`h-full w-full rounded-full ${strength.color}`}
                              />
                            </div>
                          ))}
                        </div>
                        <span className="text-[11px] font-medium text-[var(--muted)] min-w-[44px] text-right">
                          {strength.label}
                        </span>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>

              {/* Premium Animated CTA Button */}
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: 0.45,
                  delay: 0.32,
                  ease: EASE_OUT_EXPO,
                }}
              >
                <motion.button
                  type="submit"
                  disabled={loading}
                  whileHover={loading ? undefined : { y: -1.5 }}
                  whileTap={loading ? undefined : { scale: 0.985 }}
                  className="group relative w-full mt-2 inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl gradient-brand text-white font-semibold shadow-lg shadow-[var(--primary)]/25 hover:shadow-xl hover:shadow-[var(--primary)]/35 transition-shadow overflow-hidden disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer"
                >
                  {/* Shimmer sweep */}
                  {!loading && !shouldReduceMotion && (
                    <motion.span
                      aria-hidden="true"
                      initial={{ x: "-120%" }}
                      animate={{ x: "220%" }}
                      transition={{
                        repeat: Infinity,
                        repeatDelay: 3.5,
                        duration: 1.4,
                        ease: "easeInOut",
                      }}
                      className="pointer-events-none absolute inset-y-0 w-1/3 skew-x-[-20deg] bg-gradient-to-r from-transparent via-white/25 to-transparent"
                    />
                  )}

                  <span className="relative z-10 inline-flex items-center gap-2">
                    {loading ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        Please wait...
                      </>
                    ) : mode === "login" ? (
                      <>
                        Sign In
                        <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                      </>
                    ) : (
                      <>
                        Create Account
                        <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                      </>
                    )}
                  </span>
                </motion.button>
              </motion.div>
            </motion.form>

            {/* Footer Switch */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.45, delay: 0.38 }}
              className="mt-6 text-center text-sm text-[var(--muted)]"
            >
              {mode === "login" ? (
                <>
                  Don&apos;t have an account?{" "}
                  <button
                    type="button"
                    onClick={() => setMode("signup")}
                    className="text-[var(--primary)] font-semibold hover:underline cursor-pointer"
                  >
                    Sign up
                  </button>
                </>
              ) : (
                <>
                  Already have an account?{" "}
                  <button
                    type="button"
                    onClick={() => setMode("login")}
                    className="text-[var(--primary)] font-semibold hover:underline cursor-pointer"
                  >
                    Sign in
                  </button>
                </>
              )}
            </motion.div>

            <p className="mt-6 text-[11px] text-center text-[var(--muted)]">
              By continuing, you agree to UniPulse Terms &amp; Privacy.
            </p>
          </div>
        </div>
      </motion.div>
    </div>
  );
}

function InputField({
  label,
  icon: Icon,
  value,
  onChange,
  placeholder,
  type = "text",
  autoComplete,
  rightElement,
}) {
  const [focused, setFocused] = useState(false);

  return (
    <div className="space-y-1.5">
      <label
        className={`block text-xs font-medium transition-colors duration-200 ${
          focused ? "text-[var(--primary)]" : "text-[var(--muted)]"
        }`}
      >
        {label}
      </label>
      <div className="relative flex items-center">
        <Icon
          className={`w-4 h-4 absolute left-4 pointer-events-none transition-all duration-200 ${
            focused
              ? "text-[var(--primary)] scale-110"
              : "text-[var(--muted)] scale-100"
          }`}
        />
        <input
          type={type}
          placeholder={placeholder}
          value={value}
          autoComplete={autoComplete}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          onChange={(e) => onChange(e.target.value)}
          className="w-full pl-11 pr-11 py-3 rounded-xl bg-[var(--surface-muted)]/60 border border-[var(--border)] text-sm text-[var(--text)] placeholder:text-[var(--muted)]/70 focus:bg-[var(--surface)] focus:border-[var(--primary)] focus:ring-4 focus:ring-[var(--primary)]/15 outline-none transition-all duration-200"
        />
        {rightElement && (
          <div className="absolute right-3 flex items-center">
            {rightElement}
          </div>
        )}
      </div>
    </div>
  );
}
