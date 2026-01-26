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
      <body
        className={`
          ${geistSans.variable} ${geistMono.variable}
          antialiased transition-colors duration-300
          bg-gray-50 dark:bg-[#0b0f1a]
          text-gray-900 dark:text-gray-100
        `}
      >
        <ClientProviders>{children}</ClientProviders>
      </body>
    </html>
  );
}
