"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import toast from "react-hot-toast";
import {
  User,
  Mail,
  Building2,
  MapPin,
  GraduationCap,
  Pencil,
  Check,
  X,
  Sparkles,
  ShieldCheck,
  Copy,
  LogOut,
  ArrowUpRight,
  CalendarDays,
  BarChart3,
  Loader2,
  Lock,
  CheckCircle2,
  Circle,
} from "lucide-react";

import { useAuth } from "../../context/AuthContext";
import Reveal from "../../components/ui/Reveal";
import Skeleton from "../../components/ui/Skeleton";

const API = process.env.NEXT_PUBLIC_API_URL;

const YEAR_OPTIONS = ["1st Year", "2nd Year", "3rd Year", "4th Year"];

function getInitials(name) {
  if (!name || !name.trim()) return "U";
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0][0].toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export default function ProfilePage() {
  const router = useRouter();
  const { user: contextUser, token: contextToken, setUser, logout } = useAuth();

  const [mounted, setMounted] = useState(false);
  const [editing, setEditing] = useState(false);
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(false);
  const [savedSnapshot, setSavedSnapshot] = useState({
    name: "",
    email: "",
    college: "",
    state: "",
    year: "",
    createdAt: "",
  });

  const [form, setForm] = useState({
    name: "",
    email: "",
    college: "",
    state: "",
    year: "",
  });

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!mounted) return;

    const storedUserRaw = localStorage.getItem("user");
    const storedToken = contextToken || localStorage.getItem("token");

    if ((!storedUserRaw && !contextUser) || !storedToken) {
      router.push("/login");
      return;
    }

    let parsedUser = contextUser;
    if (!parsedUser && storedUserRaw && storedUserRaw !== "undefined") {
      try {
        parsedUser = JSON.parse(storedUserRaw);
      } catch {
        router.push("/login");
        return;
      }
    }

    if (!parsedUser) {
      router.push("/login");
      return;
    }

    const initialData = {
      name: parsedUser.name || "",
      email: parsedUser.email || "",
      college: parsedUser.college || "",
      state: parsedUser.state || "",
      year: parsedUser.year || "",
    };

    setForm(initialData);
    setSavedSnapshot({
      ...initialData,
      createdAt: parsedUser.createdAt || "",
    });
    setToken(storedToken);
  }, [mounted, contextUser, contextToken, router]);

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleCancel = () => {
    setForm({
      name: savedSnapshot.name,
      email: savedSnapshot.email,
      college: savedSnapshot.college,
      state: savedSnapshot.state,
      year: savedSnapshot.year,
    });
    setEditing(false);
  };

  const handleCopyEmail = async () => {
    if (!form.email) return;
    try {
      await navigator.clipboard.writeText(form.email);
      toast.success("Email copied to clipboard");
    } catch {
      toast.error("Could not copy email");
    }
  };

  const handleSave = async (e) => {
    if (e) e.preventDefault();

    if (!form.name.trim() || !form.college.trim() || !form.state.trim() || !form.year.trim()) {
      toast.error("Please fill all required fields");
      return;
    }

    try {
      setLoading(true);

      const res = await fetch(`${API}/api/auth/update`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          name: form.name.trim(),
          college: form.college.trim(),
          state: form.state.trim(),
          year: form.year,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        toast.error(data.message || "Update failed");
        return;
      }

      localStorage.setItem("user", JSON.stringify(data));
      if (setUser) {
        setUser(data);
      }

      const updatedFields = {
        name: data.name || "",
        email: data.email || "",
        college: data.college || "",
        state: data.state || "",
        year: data.year || "",
      };

      setForm(updatedFields);
      setSavedSnapshot({
        ...updatedFields,
        createdAt: data.createdAt || savedSnapshot.createdAt || "",
      });

      setEditing(false);
      toast.success("Profile updated successfully");
    } catch (err) {
      console.error(err);
      toast.error("Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  const completionItems = useMemo(
    () => [
      { label: "Full Name", done: Boolean(savedSnapshot.name?.trim()) },
      { label: "Email Address", done: Boolean(savedSnapshot.email?.trim()) },
      { label: "College / University", done: Boolean(savedSnapshot.college?.trim()) },
      { label: "State / Region", done: Boolean(savedSnapshot.state?.trim()) },
      { label: "Year of Study", done: Boolean(savedSnapshot.year?.trim()) },
    ],
    [savedSnapshot]
  );

  const completionPercent = useMemo(() => {
    const completed = completionItems.filter((item) => item.done).length;
    return Math.round((completed / completionItems.length) * 100);
  }, [completionItems]);

  const memberSince = useMemo(() => {
    if (!savedSnapshot.createdAt) return null;
    const d = new Date(savedSnapshot.createdAt);
    if (Number.isNaN(d.getTime())) return null;
    return d.toLocaleDateString("en-US", { month: "short", year: "numeric" });
  }, [savedSnapshot.createdAt]);

  if (!mounted) {
    return (
      <div className="max-w-5xl mx-auto space-y-6 py-4">
        <Skeleton className="h-64 w-full rounded-[2rem]" />
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <Skeleton className="h-80 w-full rounded-3xl" />
          <Skeleton className="h-80 lg:col-span-2 w-full rounded-3xl" />
        </div>
      </div>
    );
  }

  const initials = getInitials(form.name);

  return (
    <div className="max-w-5xl mx-auto space-y-4 sm:space-y-8 pb-2 sm:pb-10">
      {/* Hero Profile Banner */}
      <Reveal>
        <section className="card overflow-hidden relative">
          {/* Top Gradient Cover */}
          <div className="relative h-24 sm:h-48 bg-gradient-to-br from-[var(--primary)] via-[var(--secondary)] to-[var(--accent)] overflow-hidden">
            <div className="pointer-events-none absolute -top-20 -right-16 h-64 w-64 rounded-full bg-white/15 blur-3xl" />
            <div className="pointer-events-none absolute -bottom-20 left-1/4 h-56 w-56 rounded-full bg-cyan-300/20 blur-3xl" />
            <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(rgba(255,255,255,0.16)_1px,transparent_1px)] [background-size:20px_20px] opacity-40" />

            {/* Top-right status pill */}
            <div className="relative z-10 flex items-center justify-between p-3.5 sm:p-6">
              <div className="inline-flex items-center gap-1.5 sm:gap-2 rounded-full bg-white/15 backdrop-blur-md border border-white/25 px-3 py-1 sm:px-3.5 sm:py-1.5 text-[11px] sm:text-xs font-medium text-white">
                <Sparkles size={12} />
                <span>UniPulse Student Profile</span>
              </div>

              {memberSince && (
                <div className="hidden sm:inline-flex items-center gap-1.5 rounded-full bg-black/20 backdrop-blur-md border border-white/15 px-3.5 py-1.5 text-xs font-medium text-white/90">
                  <span>Member since {memberSince}</span>
                </div>
              )}
            </div>
          </div>

          {/* Identity Content */}
          <div className="px-4 sm:px-8 pb-5 sm:pb-8">
            <div className="relative flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 sm:gap-5 -mt-10 sm:-mt-16">
              {/* Avatar + Name */}
              <div className="flex flex-col sm:flex-row sm:items-end gap-3 sm:gap-5">
                <div className="relative w-20 h-20 sm:w-32 sm:h-32 shrink-0">
                  <div className="w-full h-full rounded-2xl sm:rounded-3xl bg-gradient-to-br from-[var(--primary)] via-[var(--secondary)] to-[var(--accent)] p-1 shadow-2xl shadow-indigo-500/25 ring-4 ring-[var(--surface)]">
                    <div className="w-full h-full rounded-[0.875rem] sm:rounded-[1.25rem] bg-slate-950/20 backdrop-blur-sm flex items-center justify-center text-white text-2xl sm:text-4xl font-bold tracking-tight">
                      {initials}
                    </div>
                  </div>
                  <span
                    title="Active Account"
                    className="absolute -bottom-1 -right-1 w-5 h-5 sm:w-6 sm:h-6 rounded-full bg-emerald-500 border-4 border-[var(--surface)] shadow-md"
                  />
                </div>

                <div className="space-y-1.5 pb-1">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[var(--text)]">
                      {form.name || "Your Profile"}
                    </h1>
                    <span className="inline-flex items-center gap-1 rounded-full bg-indigo-500/10 dark:bg-indigo-400/15 text-indigo-600 dark:text-indigo-300 border border-indigo-500/20 px-2.5 py-0.5 text-xs font-semibold">
                      <ShieldCheck size={13} />
                      Verified
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-sm text-[var(--muted)]">
                    <span className="inline-flex items-center gap-1.5 break-all">
                      <Mail size={14} className="text-[var(--primary)] shrink-0" />
                      {form.email}
                    </span>
                    {savedSnapshot.college && (
                      <span className="inline-flex items-center gap-1.5">
                        <Building2 size={14} className="text-[var(--secondary)]" />
                        {savedSnapshot.college}
                      </span>
                    )}
                    {savedSnapshot.year && (
                      <span className="inline-flex items-center gap-1.5">
                        <GraduationCap size={14} className="text-[var(--accent)]" />
                        {savedSnapshot.year}
                      </span>
                    )}
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center gap-2.5 self-start sm:self-end">
                <AnimatePresence mode="wait">
                  {!editing ? (
                    <motion.button
                      key="edit-btn"
                      initial={{ opacity: 0, scale: 0.96 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.96 }}
                      transition={{ duration: 0.15 }}
                      onClick={() => setEditing(true)}
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-[var(--primary)] to-[var(--secondary)] text-white text-sm font-semibold shadow-lg shadow-indigo-500/25 hover:opacity-95 active:scale-[0.98] transition cursor-pointer"
                    >
                      <Pencil size={15} />
                      Edit Profile
                    </motion.button>
                  ) : (
                    <motion.div
                      key="save-actions"
                      initial={{ opacity: 0, scale: 0.96 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.96 }}
                      transition={{ duration: 0.15 }}
                      className="flex items-center gap-2.5"
                    >
                      <button
                        type="button"
                        onClick={handleCancel}
                        disabled={loading}
                        className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl panel-muted text-sm font-medium text-[var(--text)] hover:bg-slate-200/70 dark:hover:bg-white/10 transition cursor-pointer disabled:opacity-50"
                      >
                        <X size={15} />
                        Cancel
                      </button>
                      <button
                        type="button"
                        onClick={handleSave}
                        disabled={loading}
                        className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-[var(--primary)] to-[var(--secondary)] text-white text-sm font-semibold shadow-lg shadow-indigo-500/25 hover:opacity-95 active:scale-[0.98] transition cursor-pointer disabled:opacity-60"
                      >
                        {loading ? (
                          <Loader2 size={15} className="animate-spin" />
                        ) : (
                          <Check size={15} />
                        )}
                        {loading ? "Saving..." : "Save Changes"}
                      </button>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>
          </div>
        </section>
      </Reveal>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Sidebar */}
        <div className="space-y-6">
          {/* Profile Completeness Card */}
          <Reveal delay={0.05}>
            <div className="card card-glow p-6 space-y-5">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-base font-semibold text-[var(--text)]">
                    Profile Strength
                  </h2>
                  <p className="text-xs text-[var(--muted)] mt-0.5">
                    {completionPercent === 100
                      ? "Your academic profile is complete"
                      : "Fill missing details for full personalization"}
                  </p>
                </div>
                <span className="text-lg font-bold bg-gradient-to-r from-[var(--primary)] to-[var(--accent)] bg-clip-text text-transparent">
                  {completionPercent}%
                </span>
              </div>

              {/* Progress Bar */}
              <div className="h-2.5 w-full rounded-full bg-[var(--surface-muted)] overflow-hidden border border-[var(--border)]">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${completionPercent}%` }}
                  transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
                  className="h-full rounded-full bg-gradient-to-r from-[var(--primary)] via-[var(--secondary)] to-[var(--accent)]"
                />
              </div>

              {/* Checklist */}
              <ul className="space-y-2.5 pt-1">
                {completionItems.map((item) => (
                  <li
                    key={item.label}
                    className="flex items-center justify-between text-sm"
                  >
                    <span
                      className={
                        item.done ? "text-[var(--text)]" : "text-[var(--muted)]"
                      }
                    >
                      {item.label}
                    </span>
                    {item.done ? (
                      <CheckCircle2
                        size={16}
                        className="text-emerald-500 shrink-0"
                      />
                    ) : (
                      <Circle
                        size={16}
                        className="text-[var(--muted)]/50 shrink-0"
                      />
                    )}
                  </li>
                ))}
              </ul>

              {completionPercent < 100 && !editing && (
                <button
                  type="button"
                  onClick={() => setEditing(true)}
                  className="w-full py-2.5 rounded-xl text-xs font-semibold text-[var(--primary)] bg-indigo-500/10 hover:bg-indigo-500/15 border border-indigo-500/20 transition cursor-pointer"
                >
                  Complete Missing Fields
                </button>
              )}
            </div>
          </Reveal>

          {/* Quick Campus Shortcuts */}
          <Reveal delay={0.1}>
            <div className="card card-glow p-6 space-y-4">
              <h2 className="text-base font-semibold text-[var(--text)]">
                Quick Workspace
              </h2>
              <div className="space-y-2">
                <Link
                  href="/dashboard"
                  className="flex items-center justify-between p-3 rounded-xl panel-muted hover:border-[var(--primary)]/40 transition group"
                >
                  <div className="flex items-center gap-3">
                    <div className="p-2 rounded-lg bg-indigo-500/10 text-indigo-500">
                      <Sparkles size={16} />
                    </div>
                    <span className="text-sm font-medium text-[var(--text)]">
                      Dashboard Overview
                    </span>
                  </div>
                  <ArrowUpRight
                    size={16}
                    className="text-[var(--muted)] group-hover:text-[var(--primary)] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition"
                  />
                </Link>

                <Link
                  href="/timetable"
                  className="flex items-center justify-between p-3 rounded-xl panel-muted hover:border-[var(--primary)]/40 transition group"
                >
                  <div className="flex items-center gap-3">
                    <div className="p-2 rounded-lg bg-violet-500/10 text-violet-500">
                      <CalendarDays size={16} />
                    </div>
                    <span className="text-sm font-medium text-[var(--text)]">
                      Class Timetable
                    </span>
                  </div>
                  <ArrowUpRight
                    size={16}
                    className="text-[var(--muted)] group-hover:text-[var(--primary)] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition"
                  />
                </Link>

                <Link
                  href="/attendance"
                  className="flex items-center justify-between p-3 rounded-xl panel-muted hover:border-[var(--primary)]/40 transition group"
                >
                  <div className="flex items-center gap-3">
                    <div className="p-2 rounded-lg bg-cyan-500/10 text-cyan-500">
                      <BarChart3 size={16} />
                    </div>
                    <span className="text-sm font-medium text-[var(--text)]">
                      Attendance Tracker
                    </span>
                  </div>
                  <ArrowUpRight
                    size={16}
                    className="text-[var(--muted)] group-hover:text-[var(--primary)] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition"
                  />
                </Link>
              </div>
            </div>
          </Reveal>
        </div>

        {/* Right Main Column */}
        <div className="lg:col-span-2 space-y-6">
          {/* Personal & Academic Info Form */}
          <Reveal delay={0.08}>
            <form onSubmit={handleSave} className="card p-5 sm:p-8 space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[var(--border)]">
                <div>
                  <h2 className="text-lg font-semibold text-[var(--text)]">
                    Personal & Academic Details
                  </h2>
                  <p className="text-sm text-[var(--muted)] mt-0.5">
                    Manage your student identity across UniPulse.
                  </p>
                </div>

                <span
                  className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium border ${
                    editing
                      ? "bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/25"
                      : "bg-[var(--surface-muted)] text-[var(--muted)] border-[var(--border)]"
                  }`}
                >
                  <span
                    className={`w-1.5 h-1.5 rounded-full ${
                      editing ? "bg-amber-500 animate-pulse" : "bg-emerald-500"
                    }`}
                  />
                  {editing ? "Editing Mode" : "Read Only"}
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <ProfileInput
                  label="Full Name"
                  name="name"
                  placeholder="Enter your full name"
                  value={form.name}
                  onChange={handleChange}
                  disabled={!editing}
                  icon={User}
                />

                <ProfileInput
                  label="Email Address"
                  name="email"
                  value={form.email}
                  disabled
                  icon={Mail}
                  locked
                  action={
                    <button
                      type="button"
                      onClick={handleCopyEmail}
                      title="Copy email"
                      className="p-1.5 rounded-lg text-[var(--muted)] hover:text-[var(--text)] hover:bg-black/5 dark:hover:bg-white/10 transition cursor-pointer"
                    >
                      <Copy size={14} />
                    </button>
                  }
                />

                <ProfileInput
                  label="College / University"
                  name="college"
                  placeholder="e.g. IIT Delhi, NIT Trichy"
                  value={form.college}
                  onChange={handleChange}
                  disabled={!editing}
                  icon={Building2}
                />

                <ProfileInput
                  label="State / Region"
                  name="state"
                  placeholder="e.g. Maharashtra, Karnataka"
                  value={form.state}
                  onChange={handleChange}
                  disabled={!editing}
                  icon={MapPin}
                />

                <div className="md:col-span-2">
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[var(--muted)] mb-2">
                    Year of Study
                  </label>
                  <div className="relative">
                    <GraduationCap
                      size={17}
                      className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--muted)]"
                    />
                    <select
                      name="year"
                      value={form.year}
                      onChange={handleChange}
                      disabled={!editing}
                      className={`w-full pl-11 pr-4 py-3 rounded-xl border text-sm font-medium outline-none transition ${
                        editing
                          ? "bg-[var(--surface)] border-[var(--border)] text-[var(--text)] focus:border-[var(--primary)] focus:ring-4 focus:ring-[var(--primary)]/15"
                          : "bg-[var(--surface-muted)] border-[var(--border)] text-[var(--text)]/80 cursor-not-allowed"
                      }`}
                    >
                      <option value="">Select your current year</option>
                      {YEAR_OPTIONS.map((yr) => (
                        <option key={yr} value={yr}>
                          {yr}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>

              {editing && (
                <div className="flex flex-col-reverse sm:flex-row sm:items-center sm:justify-end gap-3 pt-4 border-t border-[var(--border)]">
                  <button
                    type="button"
                    onClick={handleCancel}
                    disabled={loading}
                    className="w-full sm:w-auto px-5 py-2.5 rounded-xl panel-muted text-sm font-medium text-[var(--text)] hover:bg-slate-200/70 dark:hover:bg-white/10 transition cursor-pointer"
                  >
                    Discard
                  </button>
                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-xl bg-gradient-to-r from-[var(--primary)] to-[var(--secondary)] text-white text-sm font-semibold shadow-lg shadow-indigo-500/25 hover:opacity-95 transition cursor-pointer disabled:opacity-60"
                  >
                    {loading && <Loader2 size={15} className="animate-spin" />}
                    {loading ? "Saving Changes..." : "Save Changes"}
                  </button>
                </div>
              )}
            </form>
          </Reveal>

          {/* Account Session Card */}
          <Reveal delay={0.14}>
            <div className="card p-6 sm:p-7 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1">
                <h3 className="text-base font-semibold text-[var(--text)]">
                  Account Session
                </h3>
                <p className="text-sm text-[var(--muted)]">
                  Signed in as{" "}
                  <span className="font-medium text-[var(--text)]">
                    {form.email}
                  </span>
                </p>
              </div>

              <button
                type="button"
                onClick={logout}
                className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl border border-rose-500/25 bg-rose-500/10 text-rose-600 dark:text-rose-400 text-sm font-semibold hover:bg-rose-500/15 transition cursor-pointer"
              >
                <LogOut size={16} />
                Sign Out
              </button>
            </div>
          </Reveal>
        </div>
      </div>
    </div>
  );
}

function ProfileInput({
  label,
  name,
  value,
  onChange,
  disabled,
  placeholder,
  icon: Icon,
  locked = false,
  action = null,
}) {
  return (
    <div>
      <div className="flex items-center justify-between mb-2">
        <label className="block text-xs font-semibold uppercase tracking-wider text-[var(--muted)]">
          {label}
        </label>
        {locked && (
          <span className="inline-flex items-center gap-1 text-[11px] font-medium text-[var(--muted)]">
            <Lock size={11} />
            Locked
          </span>
        )}
      </div>
      <div className="relative flex items-center">
        {Icon && (
          <Icon
            size={17}
            className="pointer-events-none absolute left-3.5 text-[var(--muted)]"
          />
        )}
        <input
          name={name}
          value={value}
          onChange={onChange}
          disabled={disabled}
          placeholder={placeholder}
          className={`w-full ${Icon ? "pl-11" : "pl-4"} ${
            action ? "pr-11" : "pr-4"
          } py-3 rounded-xl border text-sm font-medium outline-none transition ${
            !disabled
              ? "bg-[var(--surface)] border-[var(--border)] text-[var(--text)] focus:border-[var(--primary)] focus:ring-4 focus:ring-[var(--primary)]/15"
              : "bg-[var(--surface-muted)] border-[var(--border)] text-[var(--text)]/80 cursor-not-allowed"
          }`}
        />
        {action && <div className="absolute right-2.5">{action}</div>}
      </div>
    </div>
  );
}
