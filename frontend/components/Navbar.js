"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { LayoutDashboard, Calendar, BarChart3, GraduationCap, FileText, Bell, LogOut, Moon, Sun, User } from "lucide-react";
import { useState, useEffect } from "react";

export default function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const [dark, setDark] = useState(false);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", dark);
  }, [dark]);

  const logout = () => {
    localStorage.clear();
    router.push("/login");
  };

  const nav = [
    { name: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
    { name: "Timetable", href: "/timetable", icon: Calendar },
    { name: "Attendance", href: "/attendance", icon: BarChart3 },
    { name: "Exams", href: "/exams", icon: GraduationCap },
    { name: "Assignments", href: "/assignments", icon: FileText },
    { name: "Notices", href: "/notices", icon: Bell },
  ];

  return (
    <header className="sticky top-0 z-50 bg-white dark:bg-zinc-950 border-b border-gray-200 dark:border-zinc-800">
      <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
        
        {/* Logo */}
        <h1 className="text-2xl font-bold text-indigo-600">UniPulse</h1>

        {/* Navigation */}
        <nav className="hidden md:flex gap-6">
          {nav.map(({ name, href, icon: Icon }) => (
            <Link
              key={name}
              href={href}
              className={`flex items-center gap-2 text-sm font-medium transition
              ${pathname === href 
                ? "text-indigo-600" 
                : "text-gray-600 dark:text-gray-300 hover:text-indigo-600"}`}
            >
              <Icon size={18} />
              {name}
            </Link>
          ))}
        </nav>

        {/* Right Controls */}
        <div className="flex items-center gap-4">
          <button onClick={() => setDark(!dark)}>
            {dark ? <Sun size={20}/> : <Moon size={20}/>}
          </button>

          <div className="flex items-center gap-2 text-sm">
            <User size={18} />
            Profile
          </div>

          <button onClick={logout} className="text-red-500">
            <LogOut size={20}/>
          </button>
        </div>
      </div>
    </header>
  );
}
