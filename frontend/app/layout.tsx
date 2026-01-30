import "./globals.css";
import { Geist, Geist_Mono } from "next/font/google";
import ClientProviders from "./providers";

export const metadata = {
  title: "UniPulse",
  icons: {
    icon: "/icon.png",
    shortcut: "/icon.png",
    apple: "/icon.png",
  },
};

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
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="bg-[var(--bg)] text-[var(--text)] min-h-screen">
        <ClientProviders>{children}</ClientProviders>
      </body>
    </html>
  );
}
