"use client";

export default function Footer() {
  return (
    <footer className="mt-20 border-t border-[var(--border)] bg-[var(--surface)]/80 backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-6 py-6 text-center">
        <p className="text-sm text-[var(--muted)]">
          © {new Date().getFullYear()}{" "}
          <span className="font-medium text-[var(--text)]">
            Rudraksh Ganguly
          </span>{" "}
          • UniPulse. All rights reserved.
        </p>
      </div>
    </footer>
  );
}
