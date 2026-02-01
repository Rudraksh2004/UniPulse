"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { useAuth } from "../../context/AuthContext";

export default function AuthPage() {
  const router = useRouter();
  const { user, setUser } = useAuth();

  const [mode, setMode] = useState("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  // ✅ AUTO REDIRECT IF ALREADY LOGGED IN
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

      // ✅ FIXED: correct env variable usage
      const endpoint =
        mode === "login"
          ? `${process.env.NEXT_PUBLIC_API_URL}/api/auth/login`
          : `${process.env.NEXT_PUBLIC_API_URL}/api/auth/signup`;

      const body =
        mode === "login"
          ? { email, password }
          : { name, email, password };

      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });

      // ✅ SAFE JSON PARSING (kept as-is)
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
        return;
      }

      // ✅ LOGIN SUCCESS
      localStorage.setItem("token", data.token);
      localStorage.setItem("user", JSON.stringify(data.user));

      setUser(data.user); // triggers redirect via useEffect
      toast.success("Welcome back!");

    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-6">
      <div className="w-full max-w-md bg-[var(--surface)] border border-[var(--border)] rounded-[2.5rem] p-10 shadow-xl space-y-8">

        <div className="text-center space-y-2">
          <h1 className="text-3xl font-bold text-[var(--text)]">
            {mode === "login" ? "Welcome back" : "Create your account"}
          </h1>
          <p className="text-[var(--muted)] text-sm">
            {mode === "login"
              ? "Login to continue to UniPulse"
              : "Join UniPulse and organize your college life"}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {mode === "signup" && (
            <Input placeholder="Full name" value={name} onChange={setName} />
          )}

          <Input
            placeholder="Email address"
            value={email}
            onChange={setEmail}
            type="email"
          />

          <Input
            placeholder="Password"
            value={password}
            onChange={setPassword}
            type="password"
          />

          <button
            disabled={loading}
            className="w-full px-6 py-3 rounded-xl bg-[var(--primary)] text-white font-medium shadow-lg hover:opacity-90 active:scale-[0.98] transition disabled:opacity-60"
          >
            {loading
              ? "Please wait..."
              : mode === "login"
              ? "Login"
              : "Create Account"}
          </button>
        </form>

        <div className="text-center text-sm text-[var(--muted)]">
          {mode === "login" ? (
            <>
              Don’t have an account?{" "}
              <button
                onClick={() => setMode("signup")}
                className="text-[var(--primary)] font-medium hover:underline"
              >
                Sign up
              </button>
            </>
          ) : (
            <>
              Already have an account?{" "}
              <button
                onClick={() => setMode("login")}
                className="text-[var(--primary)] font-medium hover:underline"
              >
                Login
              </button>
            </>
          )}
        </div>

        <p className="text-xs text-center text-[var(--muted)]">
          By continuing, you agree to UniPulse Terms & Privacy.
        </p>
      </div>
    </div>
  );
}

function Input({ value, onChange, placeholder, type = "text" }) {
  return (
    <input
      type={type}
      placeholder={placeholder}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="w-full px-5 py-3.5 rounded-xl bg-[var(--surface)] border border-[var(--border)] text-[var(--text)] placeholder:text-[var(--muted)] focus:ring-2 focus:ring-[var(--primary)] outline-none transition"
    />
  );
}
