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

    /* Light mode background */
    bg-[radial-gradient(1200px_circle_at_top,#eef2ff,transparent)]
    bg-gradient-to-br from-slate-50 via-white to-indigo-50

    /* Dark mode background */
    dark:bg-[radial-gradient(1000px_circle_at_top,#1e1b4b,transparent)]
    dark:bg-gradient-to-br dark:from-black dark:via-zinc-950 dark:to-indigo-950

    text-slate-900 dark:text-zinc-100
    transition-colors duration-500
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
