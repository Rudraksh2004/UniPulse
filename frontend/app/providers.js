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

  const isAuthPage = pathname === "/login" || pathname === "/signup";
  const hideNavbar = pathname === "/" || isAuthPage;
  const noPadding = pathname === "/" || isAuthPage;

  return (
    <AuthProvider>
      {/* Global Animated Mesh & Grid Background */}
      <AmbientBackground />

      {/* 🌗 Floating Theme Toggle (only on pages without Navbar/Landing header) */}
      {isAuthPage && (
        <div className="fixed top-4 right-4 sm:top-6 sm:right-6 z-[60]">
          <ThemeToggle />
        </div>
      )}

      {/* Navbar */}
      {!hideNavbar && <Navbar />}

      {/* Toasts */}
      <Toaster position="top-right" />

      {/* Page Content */}
      <main
        className={
          noPadding
            ? "relative z-10 min-h-screen"
            : "relative z-10 max-w-7xl mx-auto px-2.5 sm:px-6 pt-16 sm:pt-26 pb-20 lg:pb-10"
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
