"use client";

export default function AmbientBackground() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden select-none"
    >
      {/* Base top-down radial wash */}
      <div
        className="absolute inset-0 opacity-80 dark:opacity-100 transition-opacity duration-500"
        style={{
          background:
            "radial-gradient(ellipse 80% 50% at 50% -10%, color-mix(in srgb, var(--primary) 16%, transparent), transparent 70%)",
        }}
      />

      {/* Architectural dot-matrix + grid layer */}
      <div className="bg-grid-pattern absolute inset-0 [mask-image:radial-gradient(ellipse_80%_70%_at_50%_20%,#000_50%,transparent_100%)]" />

      {/* Subtle orbital rings for geometric depth */}
      <div className="absolute -top-64 left-1/2 -translate-x-1/2 h-[760px] w-[760px] rounded-full border border-[var(--primary)]/[0.08] dark:border-[var(--primary)]/[0.12]" />
      <div className="absolute -top-44 left-1/2 -translate-x-1/2 h-[540px] w-[540px] rounded-full border border-[var(--accent)]/[0.07] dark:border-[var(--accent)]/[0.10]" />

      {/* Primary Aurora Mesh (top-center) */}
      <div
        className="animate-aurora-slow absolute -top-44 left-1/2 -translate-x-1/2 h-[520px] w-[900px] rounded-full opacity-30 dark:opacity-35 blur-[130px]"
        style={{
          background:
            "radial-gradient(ellipse at center, var(--primary) 0%, var(--secondary) 45%, transparent 75%)",
        }}
      />

      {/* Secondary Luminous Cyan Orb (top-right) */}
      <div
        className="animate-aurora-reverse absolute top-[18%] -right-40 h-[460px] w-[460px] rounded-full opacity-20 dark:opacity-25 blur-[120px]"
        style={{
          background:
            "radial-gradient(circle, var(--accent) 0%, var(--teal) 40%, transparent 72%)",
        }}
      />

      {/* Tertiary Violet/Rose Mesh (bottom-left) */}
      <div
        className="animate-aurora-slow absolute -bottom-40 -left-36 h-[480px] w-[480px] rounded-full opacity-20 dark:opacity-25 blur-[130px]"
        style={{
          background:
            "radial-gradient(circle, var(--secondary) 0%, var(--primary) 45%, transparent 75%)",
        }}
      />

      {/* Warm/Teal counter-glow (bottom-right) */}
      <div
        className="animate-aurora-reverse absolute -bottom-32 right-[12%] h-[360px] w-[420px] rounded-full opacity-15 dark:opacity-20 blur-[120px]"
        style={{
          background:
            "radial-gradient(circle, var(--teal) 0%, transparent 70%)",
        }}
      />

      {/* Micro-grain texture overlay to eliminate gradient banding */}
      <div className="bg-noise absolute inset-0 opacity-[0.025] dark:opacity-[0.04] mix-blend-overlay" />
    </div>
  );
}
