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
  CalendarDays,
  Sparkles,
  ShieldCheck,
  Zap,
  Check,
  Clock,
  TrendingUp,
  GraduationCap,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import DashboardTransition from "./DashboardTransition";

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
    titlePrefix: "Launch your semester,",
    titleHighlight: "ahead of schedule.",
    subtitle:
      "Build your academic command center in seconds—smart attendance alerts, live schedules, and zero missed deadlines.",
  },
};

const FLOATING_PARTICLES = [
  { left: "8%", top: "18%", size: 7, delay: 0, dur: 7.5 },
  { left: "88%", top: "14%", size: 9, delay: 1.2, dur: 9.5 },
  { left: "78%", top: "82%", size: 6, delay: 0.6, dur: 8 },
  { left: "14%", top: "84%", size: 8, delay: 2.0, dur: 10.5 },
  { left: "52%", top: "8%", size: 5, delay: 1.7, dur: 8.5 },
];

function getPasswordStrength(pw) {
  if (!pw) {
    return {
      score: 0,
      label: "",
      color: "from-slate-400 to-slate-400",
      textColor: "text-[var(--muted)]",
      checks: { length: false, number: false, specialOrUpper: false },
    };
  }

  const checks = {
    length: pw.length >= 6,
    number: /[0-9]/.test(pw),
    specialOrUpper: /[A-Z]/.test(pw) || /[^A-Za-z0-9]/.test(pw),
  };

  let score = 0;
  if (checks.length) score += 1;
  if (pw.length >= 10) score += 1;
  if (checks.number) score += 1;
  if (checks.specialOrUpper) score += 1;

  if (score <= 1) {
    return {
      score: 1,
      label: "Weak",
      color: "from-rose-500 to-orange-500",
      textColor: "text-rose-500",
      checks,
    };
  }
  if (score === 2) {
    return {
      score: 2,
      label: "Fair",
      color: "from-amber-500 to-yellow-400",
      textColor: "text-amber-500",
      checks,
    };
  }
  if (score === 3) {
    return {
      score: 3,
      label: "Good",
      color: "from-cyan-500 to-indigo-500",
      textColor: "text-cyan-500",
      checks,
    };
  }
  return {
    score: 4,
    label: "Strong",
    color: "from-emerald-400 to-teal-500",
    textColor: "text-emerald-500",
    checks,
  };
}

export default function AuthExperience({ initialMode = "login" }) {
  const router = useRouter();
  const { user, setUser, setToken } = useAuth();
  const shouldReduceMotion = useReducedMotion();

  const [mode, setMode] = useState(initialMode);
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

  // Support /login?mode=signup deep links
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const paramMode = params.get("mode");
    if (paramMode === "signup" || paramMode === "login") {
      setMode(paramMode);
    }
  }, []);

  // Auto-redirect if already logged in
  useEffect(() => {
    if (user && !isTransitioning) {
      router.replace("/dashboard");
    }
  }, [user, isTransitioning, router]);

  const handleTransitionComplete = useCallback(() => {
    router.replace("/dashboard");
  }, [router]);

  const triggerShake = () => setShakeKey((k) => k + 1);

  const switchMode = (nextMode) => {
    if (nextMode === mode) return;
    setMode(nextMode);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!email || !password || (mode === "signup" && !name.trim())) {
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
        mode === "login"
          ? { email, password }
          : { name: name.trim(), email, password };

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
            userName: data.user.name || name.trim(),
          });
          setIsTransitioning(true);
          setToken?.(data.token);
          setUser(data.user);
          router.prefetch("/dashboard");
          toast.success("Account created! Welcome to UniPulse.");
          return;
        }
        toast.success("Account created! Please sign in.");
        setMode("login");
        setPassword("");
        return;
      }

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

  if (isTransitioning) {
    return (
      <DashboardTransition
        mode={transitionInfo.mode}
        userName={transitionInfo.userName}
        onComplete={handleTransitionComplete}
      />
    );
  }

  const isEmailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  const isNameValid = name.trim().length >= 2;

  return (
    <div className="relative min-h-screen flex items-center justify-center px-3 pt-14 pb-6 sm:p-6 lg:p-10 overflow-hidden">
      {/* Floating ambient particles */}
      {!shouldReduceMotion && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 overflow-hidden"
        >
          {FLOATING_PARTICLES.map((dot, idx) => (
            <motion.span
              key={idx}
              className="absolute rounded-full bg-gradient-to-br from-[var(--primary)] to-[var(--accent)] opacity-35 blur-[1px]"
              style={{
                left: dot.left,
                top: dot.top,
                width: dot.size,
                height: dot.size,
              }}
              animate={{
                y: [0, -24, 0],
                x: [0, idx % 2 === 0 ? 10 : -10, 0],
                opacity: [0.2, 0.65, 0.2],
                scale: [1, 1.35, 1],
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

      {/* Main Split Stage with Animated Conic Border Beam */}
      <motion.div
        initial={{ opacity: 0, y: 32, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.7, ease: EASE_OUT_EXPO }}
        className="relative w-full max-w-5xl rounded-2xl sm:rounded-[2rem] p-[1.5px] shadow-[0_25px_70px_-15px_rgba(15,23,42,0.22)] dark:shadow-[0_30px_80px_-15px_rgba(0,0,0,0.8)] overflow-hidden"
      >
        {/* Rotating Border Beam */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 rounded-2xl sm:rounded-[2rem] overflow-hidden"
        >
          <motion.div
            animate={shouldReduceMotion ? undefined : { rotate: 360 }}
            transition={{ duration: 10, repeat: Infinity, ease: "linear" }}
            className="absolute -inset-[100%] opacity-70 dark:opacity-90"
            style={{
              background:
                "conic-gradient(from 0deg, transparent 0deg, var(--primary) 60deg, var(--accent) 120deg, transparent 180deg, var(--secondary) 260deg, transparent 360deg)",
            }}
          />
        </div>

        {/* Inner Glassmorphic Surface */}
        <div className="relative z-10 w-full grid lg:grid-cols-12 rounded-[calc(1rem-1.5px)] sm:rounded-[calc(2rem-1.5px)] bg-[var(--surface)]/95 backdrop-blur-2xl overflow-hidden">
          {/* LEFT SHOWCASE PANEL (Desktop) */}
          <ShowcasePanel mode={mode} shouldReduceMotion={shouldReduceMotion} />

          {/* RIGHT FORM PANEL */}
          <div className="lg:col-span-6 p-5 sm:p-10 lg:p-12 flex flex-col justify-center relative">
            {/* Subtle top accent glow inside form panel */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-24 right-0 w-72 h-72 rounded-full opacity-15 dark:opacity-20 blur-3xl transition-colors duration-700"
              style={{
                background:
                  mode === "login"
                    ? "radial-gradient(circle, var(--primary), transparent 70%)"
                    : "radial-gradient(circle, var(--accent), transparent 70%)",
              }}
            />

            {/* Top Back Link & Mobile Brand */}
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.08, ease: EASE_OUT_EXPO }}
              className="relative z-10 flex items-center justify-between mb-7"
            >
              <Link
                href="/"
                className="group inline-flex items-center gap-1.5 px-3 py-1.5 -ml-3 rounded-full text-xs font-medium text-[var(--muted)] hover:text-[var(--text)] hover:bg-[var(--surface-muted)]/80 transition-all"
              >
                <ArrowLeft className="w-3.5 h-3.5 transition-transform group-hover:-translate-x-1" />
                Back to home
              </Link>

              <div className="flex lg:hidden items-center gap-2">
                <Image
                  src="/icon.png"
                  alt="UniPulse"
                  width={28}
                  height={28}
                  className="rounded-lg shadow-sm"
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
              className="relative z-10 grid grid-cols-2 p-1.5 rounded-2xl bg-[var(--surface-muted)] border border-[var(--border)] mb-6 sm:mb-7"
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
                    onClick={() => switchMode(tab.id)}
                    className={`relative py-2.5 text-sm font-semibold rounded-xl transition-colors cursor-pointer ${
                      active
                        ? "text-[var(--text)]"
                        : "text-[var(--muted)] hover:text-[var(--text)]"
                    }`}
                  >
                    {active && (
                      <motion.div
                        layoutId="auth-tab-pill"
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
            <div className="relative z-10 mb-6 min-h-[64px]">
              <AnimatePresence mode="wait">
                <motion.div
                  key={mode}
                  initial={{ opacity: 0, x: mode === "signup" ? 14 : -14, filter: "blur(4px)" }}
                  animate={{ opacity: 1, x: 0, filter: "blur(0px)" }}
                  exit={{ opacity: 0, x: mode === "signup" ? -14 : 14, filter: "blur(4px)" }}
                  transition={{ duration: 0.28, ease: EASE_OUT_EXPO }}
                  className="space-y-1.5"
                >
                  <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[var(--text)]">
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
              className="relative z-10 space-y-4"
            >
              <AnimatePresence initial={false} mode="popLayout">
                {mode === "signup" && (
                  <motion.div
                    key="name-field"
                    initial={{ opacity: 0, height: 0, y: -10 }}
                    animate={{ opacity: 1, height: "auto", y: 0 }}
                    exit={{ opacity: 0, height: 0, y: -10 }}
                    transition={{ duration: 0.3, ease: EASE_OUT_EXPO }}
                    className="overflow-hidden"
                  >
                    <InputField
                      label="Full name"
                      icon={User}
                      placeholder="Alex Johnson"
                      value={name}
                      onChange={setName}
                      autoComplete="name"
                      isValid={isNameValid}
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
                  isValid={isEmailValid}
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
                className="space-y-2.5"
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
                      whileTap={{ scale: 0.85 }}
                      onClick={() => setShowPassword((prev) => !prev)}
                      aria-label={
                        showPassword ? "Hide password" : "Show password"
                      }
                      className="text-[var(--muted)] hover:text-[var(--text)] transition-colors p-1.5 rounded-lg hover:bg-[var(--surface-muted)] cursor-pointer"
                    >
                      <AnimatePresence mode="wait" initial={false}>
                        <motion.span
                          key={showPassword ? "hide" : "show"}
                          initial={{ opacity: 0, rotate: -25, scale: 0.75 }}
                          animate={{ opacity: 1, rotate: 0, scale: 1 }}
                          exit={{ opacity: 0, rotate: 25, scale: 0.75 }}
                          transition={{ duration: 0.16 }}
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

                <AnimatePresence>
                  {mode === "signup" && password.length > 0 && (
                    <PasswordStrengthMeter password={password} />
                  )}
                </AnimatePresence>
              </motion.div>

              {/* Magnetic Shimmer CTA */}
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
                  whileHover={loading ? undefined : { y: -2, scale: 1.005 }}
                  whileTap={loading ? undefined : { scale: 0.98 }}
                  className="group relative w-full mt-2 inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl gradient-brand text-white font-semibold shadow-lg shadow-[var(--primary)]/25 hover:shadow-xl hover:shadow-[var(--primary)]/40 transition-all overflow-hidden disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer"
                >
                  {!loading && !shouldReduceMotion && (
                    <motion.span
                      aria-hidden="true"
                      initial={{ x: "-130%" }}
                      animate={{ x: "230%" }}
                      transition={{
                        repeat: Infinity,
                        repeatDelay: 3.2,
                        duration: 1.35,
                        ease: "easeInOut",
                      }}
                      className="pointer-events-none absolute inset-y-0 w-1/3 skew-x-[-20deg] bg-gradient-to-r from-transparent via-white/30 to-transparent"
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
                        <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1" />
                      </>
                    ) : (
                      <>
                        Create Account
                        <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1" />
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
              className="relative z-10 mt-6 text-center text-sm text-[var(--muted)]"
            >
              {mode === "login" ? (
                <>
                  Don&apos;t have an account?{" "}
                  <button
                    type="button"
                    onClick={() => switchMode("signup")}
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
                    onClick={() => switchMode("login")}
                    className="text-[var(--primary)] font-semibold hover:underline cursor-pointer"
                  >
                    Sign in
                  </button>
                </>
              )}
            </motion.div>

            <p className="relative z-10 mt-5 text-[11px] text-center text-[var(--muted)]">
              By continuing, you agree to UniPulse Terms &amp; Privacy.
            </p>
          </div>
        </div>
      </motion.div>
    </div>
  );
}

/* ============================================================================
   Interactive 3D Showcase Panel (Left)
   ============================================================================ */
function ShowcasePanel({ mode, shouldReduceMotion }) {
  const showcaseRef = useRef(null);
  const mouseX = useMotionValue(0.5);
  const mouseY = useMotionValue(0.5);

  const smoothX = useSpring(mouseX, { stiffness: 120, damping: 20 });
  const smoothY = useSpring(mouseY, { stiffness: 120, damping: 20 });

  const spotlightLeft = useTransform(smoothX, [0, 1], ["0%", "100%"]);
  const spotlightTop = useTransform(smoothY, [0, 1], ["0%", "100%"]);
  const cardParallaxX = useTransform(smoothX, [0, 1], [-10, 10]);
  const cardParallaxY = useTransform(smoothY, [0, 1], [-7, 7]);
  const cardParallaxXReverse = useTransform(smoothX, [0, 1], [8, -8]);
  const cardParallaxYReverse = useTransform(smoothY, [0, 1], [6, -6]);

  const handleMouseMove = (e) => {
    if (shouldReduceMotion || !showcaseRef.current) return;
    const rect = showcaseRef.current.getBoundingClientRect();
    mouseX.set(Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width)));
    mouseY.set(Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height)));
  };

  const handleMouseLeave = () => {
    mouseX.set(0.5);
    mouseY.set(0.5);
  };

  const copy = SHOWCASE_COPY[mode];

  return (
    <div
      ref={showcaseRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className="hidden lg:flex lg:col-span-6 relative flex-col justify-between p-10 bg-gradient-to-br from-[#070B1E] via-[#10183D] to-[#08152E] text-white overflow-hidden select-none"
    >
      {/* Decorative Grid */}
      <div className="bg-grid-pattern absolute inset-0 opacity-20" />

      {/* Cursor Spotlight */}
      {!shouldReduceMotion && (
        <motion.div
          className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 w-[420px] h-[420px] rounded-full opacity-40 blur-[85px]"
          style={{
            left: spotlightLeft,
            top: spotlightTop,
            background:
              mode === "login"
                ? "radial-gradient(circle, rgba(99,102,241,0.75) 0%, rgba(34,211,238,0.35) 45%, transparent 70%)"
                : "radial-gradient(circle, rgba(139,92,246,0.75) 0%, rgba(45,212,191,0.35) 45%, transparent 70%)",
          }}
        />
      )}

      {/* Animated Aurora Orbs */}
      <motion.div
        animate={
          shouldReduceMotion
            ? undefined
            : { scale: [1, 1.18, 1], x: [0, 20, 0], y: [0, -16, 0] }
        }
        transition={{ duration: 10, repeat: Infinity, ease: "easeInOut" }}
        className="absolute -top-24 -right-24 h-80 w-80 rounded-full opacity-45 blur-[95px]"
        style={{
          background:
            mode === "login"
              ? "radial-gradient(circle, #6366f1 0%, #8b5cf6 50%, transparent 75%)"
              : "radial-gradient(circle, #8b5cf6 0%, #ec4899 45%, transparent 75%)",
        }}
      />
      <motion.div
        animate={
          shouldReduceMotion
            ? undefined
            : { scale: [1, 1.22, 1], x: [0, -18, 0], y: [0, 18, 0] }
        }
        transition={{
          duration: 12,
          repeat: Infinity,
          ease: "easeInOut",
          delay: 1,
        }}
        className="absolute -bottom-24 -left-16 h-72 w-72 rounded-full opacity-40 blur-[95px]"
        style={{
          background:
            "radial-gradient(circle, #22d3ee 0%, #0d9488 45%, transparent 75%)",
        }}
      />

      {/* Double Orbital Rings */}
      {!shouldReduceMotion && (
        <>
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 48, repeat: Infinity, ease: "linear" }}
            className="pointer-events-none absolute -right-32 top-1/2 -translate-y-1/2 w-[440px] h-[440px] rounded-full border border-dashed border-white/[0.08]"
          >
            <span className="absolute -top-1 left-1/2 -translate-x-1/2 w-2 h-2 rounded-full bg-cyan-300 shadow-[0_0_12px_2px_rgba(34,211,238,0.8)]" />
          </motion.div>
          <motion.div
            animate={{ rotate: -360 }}
            transition={{ duration: 64, repeat: Infinity, ease: "linear" }}
            className="pointer-events-none absolute -right-20 top-1/2 -translate-y-1/2 w-[310px] h-[310px] rounded-full border border-white/[0.05]"
          >
            <span className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-1.5 h-1.5 rounded-full bg-indigo-300 shadow-[0_0_10px_2px_rgba(129,140,248,0.8)]" />
          </motion.div>
        </>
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
            whileHover={{ rotate: -8, scale: 1.08 }}
            transition={{ type: "spring", stiffness: 400, damping: 18 }}
          >
            <Image
              src="/icon.png"
              alt="UniPulse"
              width={40}
              height={40}
              className="rounded-xl shadow-lg shadow-indigo-500/25"
            />
          </motion.div>
          <span className="text-xl font-bold tracking-tight text-white">
            UniPulse
          </span>
        </Link>

        <AnimatePresence mode="wait">
          <motion.span
            key={copy.badge}
            initial={{ opacity: 0, y: -6, scale: 0.92 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 6, scale: 0.92 }}
            transition={{ duration: 0.25 }}
            className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 border border-white/15 text-xs font-medium text-cyan-200 backdrop-blur-md"
          >
            <Sparkles className="w-3 h-3 animate-pulse" />
            {copy.badge}
          </motion.span>
        </AnimatePresence>
      </motion.div>

      {/* Middle Copy + Mode-Specific Animated Preview Widgets */}
      <div className="relative z-10 space-y-6 my-auto py-8">
        <AnimatePresence mode="wait">
          <motion.div
            key={mode}
            initial={{ opacity: 0, y: 14, filter: "blur(4px)" }}
            animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
            exit={{ opacity: 0, y: -14, filter: "blur(4px)" }}
            transition={{ duration: 0.34, ease: EASE_OUT_EXPO }}
            className="space-y-3.5"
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

        {/* Mode-tailored Floating Cards */}
        <AnimatePresence mode="wait">
          {mode === "login" ? (
            <motion.div
              key="login-widgets"
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -18 }}
              transition={{ duration: 0.38, ease: EASE_OUT_EXPO }}
              className="space-y-3.5 pt-1"
            >
              {/* Animated Attendance Ring Card */}
              <motion.div
                style={
                  shouldReduceMotion
                    ? undefined
                    : { x: cardParallaxX, y: cardParallaxY }
                }
              >
                <motion.div
                  animate={shouldReduceMotion ? undefined : { y: [0, -4, 0] }}
                  transition={{
                    duration: 5,
                    repeat: Infinity,
                    ease: "easeInOut",
                  }}
                  whileHover={{ scale: 1.02, y: -2 }}
                  className="group relative overflow-hidden flex items-center justify-between p-4 rounded-2xl bg-white/[0.08] hover:bg-white/[0.12] border border-white/12 hover:border-white/25 backdrop-blur-md transition-colors"
                >
                  <div className="pointer-events-none absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-1000 bg-gradient-to-r from-transparent via-white/[0.08] to-transparent" />
                  <div className="flex items-center gap-3.5">
                    {/* Animated SVG Radial Gauge */}
                    <div className="relative w-12 h-12 flex items-center justify-center">
                      <svg className="w-12 h-12 -rotate-90" viewBox="0 0 44 44">
                        <circle
                          cx="22"
                          cy="22"
                          r="18"
                          fill="none"
                          stroke="rgba(255,255,255,0.12)"
                          strokeWidth="4"
                        />
                        <motion.circle
                          cx="22"
                          cy="22"
                          r="18"
                          fill="none"
                          stroke="url(#attendanceGrad)"
                          strokeWidth="4"
                          strokeLinecap="round"
                          strokeDasharray={2 * Math.PI * 18}
                          initial={{ strokeDashoffset: 2 * Math.PI * 18 }}
                          animate={{
                            strokeDashoffset: 2 * Math.PI * 18 * (1 - 0.924),
                          }}
                          transition={{
                            duration: 1.2,
                            delay: 0.2,
                            ease: EASE_OUT_EXPO,
                          }}
                        />
                        <defs>
                          <linearGradient
                            id="attendanceGrad"
                            x1="0%"
                            y1="0%"
                            x2="100%"
                            y2="100%"
                          >
                            <stop offset="0%" stopColor="#2dd4bf" />
                            <stop offset="100%" stopColor="#22d3ee" />
                          </linearGradient>
                        </defs>
                      </svg>
                      <span className="absolute text-[10px] font-bold text-teal-200">
                        92%
                      </span>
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
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-emerald-400/15 text-emerald-300 border border-emerald-400/20">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" />
                    On Track
                  </span>
                </motion.div>
              </motion.div>

              {/* Next Lecture Card */}
              <motion.div
                style={
                  shouldReduceMotion
                    ? undefined
                    : { x: cardParallaxXReverse, y: cardParallaxYReverse }
                }
              >
                <motion.div
                  animate={shouldReduceMotion ? undefined : { y: [0, 4, 0] }}
                  transition={{
                    duration: 6,
                    repeat: Infinity,
                    ease: "easeInOut",
                    delay: 0.8,
                  }}
                  whileHover={{ scale: 1.02, y: -2 }}
                  className="group relative overflow-hidden flex items-center justify-between p-4 rounded-2xl bg-white/[0.08] hover:bg-white/[0.12] border border-white/12 hover:border-white/25 backdrop-blur-md transition-colors"
                >
                  <div className="pointer-events-none absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-1000 bg-gradient-to-r from-transparent via-white/[0.08] to-transparent" />
                  <div className="flex items-center gap-3.5">
                    <div className="w-11 h-11 rounded-xl bg-indigo-400/15 border border-indigo-400/25 flex items-center justify-center text-indigo-300">
                      <CalendarDays className="w-5 h-5" />
                    </div>
                    <div>
                      <p className="text-xs text-slate-300 flex items-center gap-1.5">
                        Next Lecture
                        <span className="inline-flex items-center gap-1 text-[10px] text-cyan-300 font-medium">
                          <Clock className="w-2.5 h-2.5" /> in 18m
                        </span>
                      </p>
                      <p className="text-sm font-semibold text-white">
                        Data Structures • 10:00 AM
                      </p>
                    </div>
                  </div>
                  <span className="px-2.5 py-1 rounded-lg bg-white/[0.07] border border-white/12 text-xs font-mono text-cyan-200">
                    LH-204
                  </span>
                </motion.div>
              </motion.div>
            </motion.div>
          ) : (
            <motion.div
              key="signup-widgets"
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -18 }}
              transition={{ duration: 0.38, ease: EASE_OUT_EXPO }}
              className="space-y-3.5 pt-1"
            >
              {/* Semester Setup Checklist Preview */}
              <motion.div
                style={
                  shouldReduceMotion
                    ? undefined
                    : { x: cardParallaxX, y: cardParallaxY }
                }
              >
                <motion.div
                  animate={shouldReduceMotion ? undefined : { y: [0, -4, 0] }}
                  transition={{
                    duration: 5.5,
                    repeat: Infinity,
                    ease: "easeInOut",
                  }}
                  className="p-4 rounded-2xl bg-white/[0.08] border border-white/12 backdrop-blur-md space-y-3"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2 text-xs font-semibold text-cyan-200">
                      <GraduationCap className="w-4 h-4" />
                      Instant Semester Setup
                    </div>
                    <span className="text-[11px] font-mono text-slate-300">
                      ~30 sec
                    </span>
                  </div>
                  <div className="space-y-2">
                    {[
                      "Auto-track 75% attendance threshold",
                      "Weekly timetable & room reminders",
                      "Exam & assignment countdowns",
                    ].map((item, idx) => (
                      <motion.div
                        key={item}
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.12 + idx * 0.1 }}
                        className="flex items-center gap-2.5 text-xs text-slate-200"
                      >
                        <span className="w-4 h-4 rounded-full bg-emerald-400/20 border border-emerald-400/40 flex items-center justify-center text-emerald-300 shrink-0">
                          <Check className="w-2.5 h-2.5" />
                        </span>
                        {item}
                      </motion.div>
                    ))}
                  </div>
                </motion.div>
              </motion.div>

              {/* Animated Progress Pill */}
              <motion.div
                style={
                  shouldReduceMotion
                    ? undefined
                    : { x: cardParallaxXReverse, y: cardParallaxYReverse }
                }
              >
                <motion.div
                  animate={shouldReduceMotion ? undefined : { y: [0, 4, 0] }}
                  transition={{
                    duration: 6,
                    repeat: Infinity,
                    ease: "easeInOut",
                    delay: 0.5,
                  }}
                  className="flex items-center justify-between p-4 rounded-2xl bg-white/[0.08] border border-white/12 backdrop-blur-md"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-violet-400/20 border border-violet-400/30 flex items-center justify-center text-violet-200">
                      <TrendingUp className="w-5 h-5" />
                    </div>
                    <div>
                      <p className="text-xs text-slate-300">Smart Alerts</p>
                      <p className="text-sm font-semibold text-white">
                        Zero Surprise Shortages
                      </p>
                    </div>
                  </div>
                  <span className="px-2.5 py-1 rounded-full bg-cyan-400/15 border border-cyan-400/25 text-[11px] font-semibold text-cyan-200">
                    Free Forever
                  </span>
                </motion.div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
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
  );
}

/* ============================================================================
   Password Strength Meter
   ============================================================================ */
function PasswordStrengthMeter({ password }) {
  const strength = getPasswordStrength(password);

  return (
    <motion.div
      initial={{ opacity: 0, height: 0 }}
      animate={{ opacity: 1, height: "auto" }}
      exit={{ opacity: 0, height: 0 }}
      transition={{ duration: 0.24 }}
      className="overflow-hidden pt-0.5 space-y-2"
    >
      <div className="flex items-center justify-between gap-3">
        <div className="flex-1 grid grid-cols-4 gap-1.5">
          {[1, 2, 3, 4].map((step) => (
            <div
              key={step}
              className="h-1.5 rounded-full bg-[var(--surface-muted)] overflow-hidden"
            >
              <motion.div
                initial={{ scaleX: 0 }}
                animate={{ scaleX: strength.score >= step ? 1 : 0 }}
                transition={{ duration: 0.3, ease: EASE_OUT_EXPO }}
                style={{ transformOrigin: "left" }}
                className={`h-full w-full rounded-full bg-gradient-to-r ${strength.color}`}
              />
            </div>
          ))}
        </div>
        <span
          className={`text-[11px] font-semibold min-w-[44px] text-right ${strength.textColor}`}
        >
          {strength.label}
        </span>
      </div>

      <div className="flex flex-wrap gap-2">
        {[
          { ok: strength.checks.length, label: "6+ chars" },
          { ok: strength.checks.number, label: "Number" },
          { ok: strength.checks.specialOrUpper, label: "Uppercase / Symbol" },
        ].map((req) => (
          <span
            key={req.label}
            className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-medium border transition-colors ${
              req.ok
                ? "bg-emerald-500/10 border-emerald-500/25 text-emerald-600 dark:text-emerald-400"
                : "bg-[var(--surface-muted)]/60 border-[var(--border)] text-[var(--muted)]"
            }`}
          >
            <Check className={`w-2.5 h-2.5 ${req.ok ? "opacity-100" : "opacity-35"}`} />
            {req.label}
          </span>
        ))}
      </div>
    </motion.div>
  );
}

/* ============================================================================
   Interactive Input Field
   ============================================================================ */
function InputField({
  label,
  icon: Icon,
  value,
  onChange,
  placeholder,
  type = "text",
  autoComplete,
  rightElement,
  isValid = false,
}) {
  const [focused, setFocused] = useState(false);

  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between">
        <label
          className={`block text-xs font-medium transition-colors duration-200 ${
            focused ? "text-[var(--primary)]" : "text-[var(--muted)]"
          }`}
        >
          {label}
        </label>
        <AnimatePresence>
          {isValid && !rightElement && (
            <motion.span
              initial={{ opacity: 0, scale: 0.6 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.6 }}
              className="inline-flex items-center gap-1 text-[10px] font-medium text-emerald-500"
            >
              <CheckCircle2 className="w-3 h-3" />
              Looks good
            </motion.span>
          )}
        </AnimatePresence>
      </div>
      <div className="relative flex items-center group">
        <Icon
          className={`w-4 h-4 absolute left-4 pointer-events-none transition-all duration-200 ${
            focused
              ? "text-[var(--primary)] scale-110"
              : "text-[var(--muted)] group-hover:text-[var(--text)]/70 scale-100"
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
          className="w-full pl-11 pr-11 py-3 rounded-xl bg-[var(--surface-muted)]/60 border border-[var(--border)] text-sm text-[var(--text)] placeholder:text-[var(--muted)]/70 hover:border-[var(--primary)]/40 focus:bg-[var(--surface)] focus:border-[var(--primary)] focus:ring-4 focus:ring-[var(--primary)]/15 outline-none transition-all duration-200"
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
