"use client";

import { usePathname } from "next/navigation";
import { AuthProvider } from "../context/AuthContext";
import Navbar from "../components/Navbar";
import ThemeToggle from "../components/ThemeToggle";
import { Toaster } from "react-hot-toast";

export default function ClientProviders({ children }) {
  const pathname = usePathname();

  // Pages where navbar & padding are hidden
  const hideNavbar = pathname === "/" || pathname === "/login";
  const noPadding = pathname === "/" || pathname === "/login";

  return (
    <AuthProvider>
      {/* 🌗 GLOBAL THEME TOGGLE (ALL PAGES) */}
      <div className="fixed top-6 right-6 z-[60]">
        <ThemeToggle />
      </div>

      {/* Navbar */}
      {!hideNavbar && <Navbar />}

      {/* Toasts */}
      <Toaster position="top-right" />

      {/* Page Content */}
      <main
        className={
          noPadding
            ? "min-h-screen"
            : "max-w-7xl mx-auto px-6 pt-28 pb-10"
        }
      >
        {children}
      </main>
    </AuthProvider>
  );
}
