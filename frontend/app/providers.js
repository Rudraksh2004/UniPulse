"use client";

import { usePathname } from "next/navigation";
import { AuthProvider } from "../context/AuthContext";
import Navbar from "../components/Navbar";
import ThemeToggle from "../components/ThemeToggle";
import AmbientBackground from "../components/AmbientBackground";
import { Toaster } from "react-hot-toast";
import Footer from "../components/Footer";

export default function ClientProviders({ children }) {
  const pathname = usePathname();

  const hideNavbar = pathname === "/" || pathname === "/login";
  const noPadding = pathname === "/" || pathname === "/login";

  return (
    <AuthProvider>
      {/* Global Animated Mesh & Grid Background */}
      <AmbientBackground />

      {/* 🌗 Global Theme Toggle */}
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
            ? "relative z-10 min-h-screen"
            : "relative z-10 max-w-7xl mx-auto px-6 pt-28 pb-10"
        }
      >
        {children}
      </main>

      {/* Footer */}
      <div className="relative z-10">
        <Footer />
      </div>
    </AuthProvider>
  );
}
