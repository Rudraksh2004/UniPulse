"use client";

export default function AmbientBackground() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden select-none"
    >
      {/* Rich multi-stop base gradient */}
      <div className="bg-ambient-base absolute inset-0 transition-colors duration-500" />

      {/* Top-down luminous spotlight wash */}
      <div
        className="absolute inset-0 opacity-90 dark:opacity-100 transition-opacity duration-500"
        style={{
          background:
            "radial-gradient(ellipse 85% 55% at 50% -12%, color-mix(in srgb, var(--primary) 26%, transparent), transparent 72%)",
        }}
      />

      {/* Tech-savvy architectural grid + glowing dot matrix */}
      <div className="bg-grid-pattern absolute inset-0 [mask-image:radial-gradient(ellipse_85%_75%_at_50%_30%,#000_45%,transparent_100%)]" />

      {/* Glowing orbital / radar rings for futuristic depth */}
      <div className="absolute -top-64 left-1/2 -translate-x-1/2 h-[820px] w-[820px] rounded-full border border-[var(--primary)]/[0.14] dark:border-[var(--primary)]/[0.22] shadow-[0_0_60px_-15px_rgba(99,102,241,0.2)] dark:shadow-[0_0_80px_-15px_rgba(99,102,241,0.35)]" />
      <div className="absolute -top-44 left-1/2 -translate-x-1/2 h-[560px] w-[560px] rounded-full border border-[var(--accent)]/[0.16] dark:border-[var(--accent)]/[0.24] shadow-[0_0_50px_-12px_rgba(34,211,238,0.2)] dark:shadow-[0_0_70px_-12px_rgba(34,211,238,0.32)]" />

      {/* Subtle glowing top horizon beam */}
      <div
        className="animate-pulse-glow absolute top-0 left-1/2 -translate-x-1/2 h-[2px] w-[min(780px,90vw)]"
        style={{
          background:
            "linear-gradient(90deg, transparent 0%, var(--primary) 25%, var(--accent) 50%, var(--secondary) 75%, transparent 100%)",
          boxShadow: "0 0 24px 2px rgba(99, 102, 241, 0.45)",
        }}
      />

      {/* Primary Aurora Mesh (top-center) */}
      <div
        className="animate-aurora-slow absolute -top-48 left-1/2 -translate-x-1/2 h-[560px] w-[960px] rounded-full opacity-45 dark:opacity-55 blur-[120px]"
        style={{
          background:
            "radial-gradient(ellipse at center, var(--primary) 0%, var(--secondary) 48%, transparent 76%)",
        }}
      />

      {/* Secondary Luminous Cyber-Cyan Orb (top-right) */}
      <div
        className="animate-aurora-reverse absolute top-[14%] -right-36 h-[480px] w-[480px] rounded-full opacity-35 dark:opacity-40 blur-[110px]"
        style={{
          background:
            "radial-gradient(circle, var(--accent) 0%, var(--teal) 42%, transparent 72%)",
        }}
      />

      {/* Tertiary Royal Violet Mesh (bottom-left) */}
      <div
        className="animate-aurora-slow absolute -bottom-40 -left-36 h-[500px] w-[500px] rounded-full opacity-35 dark:opacity-45 blur-[120px]"
        style={{
          background:
            "radial-gradient(circle, var(--secondary) 0%, var(--primary) 45%, transparent 75%)",
        }}
      />

      {/* Teal / Cyan counter-glow (bottom-right) */}
      <div
        className="animate-aurora-reverse absolute -bottom-32 right-[10%] h-[400px] w-[460px] rounded-full opacity-30 dark:opacity-35 blur-[110px]"
        style={{
          background:
            "radial-gradient(circle, var(--teal) 0%, var(--accent) 35%, transparent 72%)",
        }}
      />

      {/* Micro-grain texture overlay to eliminate gradient banding */}
      <div className="bg-noise absolute inset-0 opacity-[0.025] dark:opacity-[0.04] mix-blend-overlay" />
    </div>
  );
}
