"use client";

import Link from "next/link";
import { useRouter, usePathname } from "next/navigation";

export default function DashboardLayout({ children }) {
  const router = useRouter();
  const pathname = usePathname();

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    router.push("/login");
  };

  const links = [
    { name: "Dashboard", href: "/dashboard", icon: "🏠" },
    { name: "Timetable", href: "/timetable", icon: "📅" },
    { name: "Attendance", href: "/attendance", icon: "📊" },
    { name: "Exams", href: "/exams", icon: "🧪" },
    { name: "Assignments", href: "/assignments", icon: "📝" },
    { name: "Notices", href: "/notices", icon: "📢" },
  ];

  return (
    <div className="flex min-h-screen">
      
      {/* Sidebar */}
      <aside className="w-64 bg-black text-white p-6 flex flex-col">
        
        {/* Logo */}
        <h1 className="text-2xl font-bold mb-8">UniPulse</h1>

        {/* Navigation */}
        <nav className="flex-1 space-y-2">
          {links.map((link) => {
            const isActive = pathname === link.href;

            return (
              <Link
                key={link.href}
                href={link.href}
                className={`flex items-center gap-3 px-4 py-2 rounded-lg transition
                  ${
                    isActive
                      ? "bg-white text-black font-semibold"
                      : "text-gray-300 hover:bg-gray-800 hover:text-white"
                  }
                `}
              >
                <span>{link.icon}</span>
                <span>{link.name}</span>
              </Link>
            );
          })}
        </nav>

        {/* Logout */}
        <button
          onClick={logout}
          className="mt-6 bg-red-500 hover:bg-red-600 transition px-4 py-2 rounded-lg"
        >
          Logout
        </button>
      </aside>

      {/* Main */}
      <main className="flex-1 bg-gray-100 p-6">{children}</main>
    </div>
  );
}
