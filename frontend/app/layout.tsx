"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { AuthProvider } from "../context/AuthContext";
import Navbar from "../components/Navbar";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const hideNavbar = pathname === "/login";

  useEffect(() => {
    document.title = "UniPulse";
  }, []);

  return (
    <html lang="en">
      <body
        className={`
          ${geistSans.variable} ${geistMono.variable} antialiased

          bg-linear-to-br from-[#d88d37] to-white text-slate-900
          dark:bg-linear-to-br dark:from-[#4217da] dark:to-[#020617] dark:text-slate-100

          transition-colors duration-300
        `}
      >
        <AuthProvider>
          {!hideNavbar && <Navbar />}
          <main className="max-w-7xl mx-auto px-6 py-10">{children}</main>
        </AuthProvider>
      </body>
    </html>
  );
}
