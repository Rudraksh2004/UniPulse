"use client";

import Link from "next/link";
import { useRouter, usePathname } from "next/navigation";

const navItems = [
  { name: "Dashboard", href: "/dashboard", icon: "🏠" },
  { name: "Timetable", href: "/timetable", icon: "📅" },
  { name: "Attendance", href: "/attendance", icon: "📊" },
  { name: "Exams", href: "/exams", icon: "🧪" },
  { name: "Assignments", href: "/assignments", icon: "📝" },
  { name: "Notices", href: "/notices", icon: "📢" },
];

export default function DashboardLayout({ children }) {
  const router = useRouter();
  const pathname = usePathname();

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    router.push("/login");
  };

  return (
    <div className="flex min-h-screen bg-slate-100">
      {/* Sidebar */}
      <aside className="w-72 bg-black text-white p-6 flex flex-col justify-between">
        <div>
          {/* Logo */}
          <h1 className="text-3xl font-bold tracking-tight mb-10">
            UniPulse
          </h1>

          {/* Navigation */}
          <nav className="space-y-2">
            {navItems.map((item) => {
              const isActive = pathname === item.href;

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`
                    flex items-center gap-3 px-4 py-3 rounded-xl
                    transition-all duration-200
                    ${
                      isActive
                        ? "bg-white text-black shadow-md"
                        : "text-gray-400 hover:bg-white/10 hover:text-white"
                    }
                  `}
                >
                  <span className="text-lg">{item.icon}</span>
                  <span className="font-medium">{item.name}</span>
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Logout */}
        <button
          onClick={logout}
          className="mt-6 bg-white/10 hover:bg-red-500 hover:text-white transition px-4 py-3 rounded-xl text-sm font-medium"
        >
          Logout
        </button>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-8">
        {children}
      </main>
    </div>
  );
}
