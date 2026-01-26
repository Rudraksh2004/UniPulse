"use client";

import { usePathname } from "next/navigation";
import { AuthProvider } from "../context/AuthContext";
import Navbar from "../components/Navbar";
import { Toaster } from "react-hot-toast";

export default function ClientProviders({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const hideNavbar = pathname === "/login";

  return (
    <AuthProvider>
      {!hideNavbar && <Navbar />}
      <Toaster position="top-right" />
      <main className="max-w-7xl mx-auto px-6 pt-28 pb-10">{children}</main>
    </AuthProvider>
  );
}
