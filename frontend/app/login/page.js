"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import toast from "react-hot-toast";
import { motion, AnimatePresence } from "framer-motion";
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
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";

export default function AuthPage() {
  const router = useRouter();
  const { user, setUser } = useAuth();

  const [mode, setMode] = useState("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  // Support /login?mode=signup deep links
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get("mode") === "signup") {
      setMode("signup");
    }
  }, []);

  // AUTO REDIRECT IF ALREADY LOGGED IN
  useEffect(() => {
    if (user) {
      router.replace("/dashboard");
    }
  }, [user, router]);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!email || !password || (mode === "signup" && !name)) {
      toast.error("All fields are required");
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
        toast.success("Account created! Please login.");
        setMode("login");
        setPassword("");
        return;
      }

      // LOGIN SUCCESS
      localStorage.setItem("token", data.token);
      localStorage.setItem("user", JSON.stringify(data.user));

      setUser(data.user);
      toast.success("Welcome back!");
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative min-h-screen flex items-center justify-center p-4 sm:p-6 lg:p-10 overflow-hidden">
      {/* Ambient Background */}
      <div className="pointer-events-none fixed inset-0 -z-10">
        <div className="bg-grid-pattern absolute inset-0 [mask-image:radial-gradient(ellipse_70%_70%_at_50%_50%,#000_45%,transparent_100%)]" />
        <div
          className="absolute -top-32 -left-32 h-[420px] w-[420px] rounded-full opacity-20 dark:opacity-25 blur-[120px]"
          style={{
            background: "radial-gradient(circle, var(--primary), transparent 70%)",
          }}
        />
        <div
          className="absolute -bottom-32 -right-32 h-[420px] w-[420px] rounded-full opacity-20 dark:opacity-25 blur-[120px]"
          style={{
            background: "radial-gradient(circle, var(--accent), transparent 70%)",
          }}
        />
      </div>

      {/* Main Split Container */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
        className="w-full max-w-5xl grid lg:grid-cols-12 rounded-[2rem] border border-[var(--border)] bg-[var(--surface)] shadow-2xl shadow-slate-900/10 dark:shadow-black/60 overflow-hidden"
      >
        {/* LEFT SHOWCASE PANEL (Desktop) */}
        <div className="hidden lg:flex lg:col-span-6 relative flex-col justify-between p-10 bg-gradient-to-br from-[#0B1026] via-[#12193B] to-[#09152E] text-white overflow-hidden">
          {/* Decorative glow & grid */}
          <div className="bg-grid-pattern absolute inset-0 opacity-20" />
          <div
            className="absolute -top-24 -right-24 h-72 w-72 rounded-full opacity-40 blur-[90px]"
            style={{
              background:
                "radial-gradient(circle, #6366f1 0%, #8b5cf6 50%, transparent 75%)",
            }}
          />
          <div
            className="absolute -bottom-24 -left-16 h-64 w-64 rounded-full opacity-35 blur-[90px]"
            style={{
              background: "radial-gradient(circle, #22d3ee 0%, transparent 75%)",
            }}
          />

          {/* Top Brand */}
          <div className="relative z-10 flex items-center justify-between">
            <Link href="/" className="flex items-center gap-3 group">
              <Image
                src="/icon.png"
                alt="UniPulse"
                width={38}
                height={38}
                className="rounded-xl shadow-lg group-hover:scale-105 transition-transform"
              />
              <span className="text-xl font-bold tracking-tight text-white">
                UniPulse
              </span>
            </Link>

            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 border border-white/15 text-xs font-medium text-cyan-200 backdrop-blur-md">
              <Sparkles className="w-3 h-3" />
              Student OS
            </span>
          </div>

          {/* Middle Copy + Floating Preview Cards */}
          <div className="relative z-10 space-y-6 my-auto py-8">
            <h2 className="text-3xl xl:text-4xl font-bold leading-tight tracking-tight">
              Your entire semester,{" "}
              <span className="bg-gradient-to-r from-indigo-300 via-violet-300 to-cyan-300 bg-clip-text text-transparent">
                in perfect sync.
              </span>
            </h2>
            <p className="text-sm text-slate-300 leading-relaxed max-w-md">
              Track attendance thresholds, organize your weekly timetable, and
              stay ahead of every exam and assignment deadline.
            </p>

            {/* Floating Mini Cards */}
            <div className="space-y-3 pt-2">
              <div className="flex items-center justify-between p-4 rounded-2xl bg-white/[0.07] border border-white/10 backdrop-blur-md">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-teal-400/15 border border-teal-400/25 flex items-center justify-center text-teal-300">
                    <BarChart3 className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-xs text-slate-300">Overall Attendance</p>
                    <p className="text-sm font-semibold text-white">
                      92.4% • Safe Zone
                    </p>
                  </div>
                </div>
                <span className="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-emerald-400/15 text-emerald-300">
                  On Track
                </span>
              </div>

              <div className="flex items-center justify-between p-4 rounded-2xl bg-white/[0.07] border border-white/10 backdrop-blur-md">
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
                <span className="text-xs font-mono text-slate-300">LH-204</span>
              </div>
            </div>
          </div>

          {/* Bottom Highlights */}
          <div className="relative z-10 flex flex-wrap gap-x-5 gap-y-2 text-xs text-slate-300">
            <span className="flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-cyan-300" />
              Private & encrypted
            </span>
            <span className="flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-indigo-300" />
              Instant sync
            </span>
          </div>
        </div>

        {/* RIGHT FORM PANEL */}
        <div className="lg:col-span-6 p-7 sm:p-10 lg:p-12 flex flex-col justify-center">
          {/* Top Back Link & Mobile Brand */}
          <div className="flex items-center justify-between mb-8">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--muted)] hover:text-[var(--text)] transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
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
          </div>

          {/* Segmented Tab Switcher */}
          <div className="grid grid-cols-2 p-1 rounded-2xl bg-[var(--surface-muted)] border border-[var(--border)] mb-8">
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
                  className={`relative py-2.5 text-sm font-semibold rounded-xl transition-colors ${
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
                        stiffness: 380,
                        damping: 30,
                      }}
                      className="absolute inset-0 rounded-xl bg-[var(--surface)] border border-[var(--border)] shadow-sm"
                    />
                  )}
                  <span className="relative z-10">{tab.label}</span>
                </button>
              );
            })}
          </div>

          {/* Header */}
          <div className="space-y-1.5 mb-7">
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[var(--text)]">
              {mode === "login" ? "Welcome back" : "Get started with UniPulse"}
            </h1>
            <p className="text-sm text-[var(--muted)]">
              {mode === "login"
                ? "Enter your credentials to access your dashboard."
                : "Create your student account in just a few seconds."}
            </p>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            <AnimatePresence initial={false} mode="popLayout">
              {mode === "signup" && (
                <motion.div
                  key="name-field"
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={{ duration: 0.2 }}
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

            <InputField
              label="Email address"
              icon={Mail}
              placeholder="you@university.edu"
              value={email}
              onChange={setEmail}
              type="email"
              autoComplete="email"
            />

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
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="text-[var(--muted)] hover:text-[var(--text)] transition-colors p-1"
                >
                  {showPassword ? (
                    <EyeOff className="w-4 h-4" />
                  ) : (
                    <Eye className="w-4 h-4" />
                  )}
                </button>
              }
            />

            <button
              type="submit"
              disabled={loading}
              className="w-full mt-2 inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl gradient-brand text-white font-semibold shadow-lg shadow-[var(--primary)]/25 hover:opacity-95 active:scale-[0.99] transition disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Please wait...
                </>
              ) : mode === "login" ? (
                <>
                  Sign In
                  <ArrowRight className="w-4 h-4" />
                </>
              ) : (
                <>
                  Create Account
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>

          {/* Footer Switch */}
          <div className="mt-6 text-center text-sm text-[var(--muted)]">
            {mode === "login" ? (
              <>
                Don&apos;t have an account?{" "}
                <button
                  type="button"
                  onClick={() => setMode("signup")}
                  className="text-[var(--primary)] font-semibold hover:underline"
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
                  className="text-[var(--primary)] font-semibold hover:underline"
                >
                  Sign in
                </button>
              </>
            )}
          </div>

          <p className="mt-6 text-[11px] text-center text-[var(--muted)]">
            By continuing, you agree to UniPulse Terms &amp; Privacy.
          </p>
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
  return (
    <div className="space-y-1.5">
      <label className="block text-xs font-medium text-[var(--muted)]">
        {label}
      </label>
      <div className="relative flex items-center">
        <Icon className="w-4 h-4 text-[var(--muted)] absolute left-4 pointer-events-none" />
        <input
          type={type}
          placeholder={placeholder}
          value={value}
          autoComplete={autoComplete}
          onChange={(e) => onChange(e.target.value)}
          className="w-full pl-11 pr-11 py-3 rounded-xl bg-[var(--surface-muted)]/60 border border-[var(--border)] text-sm text-[var(--text)] placeholder:text-[var(--muted)]/70 focus:bg-[var(--surface)] focus:border-[var(--primary)] focus:ring-2 focus:ring-[var(--primary)]/20 outline-none transition"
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
