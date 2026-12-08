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
    <html
      lang="en"
      suppressHydrationWarning
      className={`${geistSans.variable} ${geistMono.variable}`}
    >
      <body className="bg-[var(--bg)] text-[var(--text)] font-sans antialiased min-h-screen selection:bg-[var(--primary)]/20 selection:text-[var(--primary)]">
        <ClientProviders>{children}</ClientProviders>
      </body>
    </html>
  );
}
