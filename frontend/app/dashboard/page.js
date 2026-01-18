"use client";

import { useEffect, useState } from "react";

export default function Dashboard() {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [notice, setNotice] = useState(null);

  // Load user + token safely from browser
  useEffect(() => {
    const storedUser = localStorage.getItem("user");
    const storedToken = localStorage.getItem("token");

    if (storedUser) setUser(JSON.parse(storedUser));
    if (storedToken) setToken(storedToken);
  }, []);

  // Fetch notices only when token is ready
  useEffect(() => {
    if (!token) return;

    const fetchNotice = async () => {
      try {
        const res = await fetch("http://localhost:5000/api/notices", {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        const data = await res.json();

        if (data.length > 0) {
          setNotice(data[0]);
        }
      } catch (err) {
        console.error("Failed to fetch notice:", err);
      }
    };

    fetchNotice();
  }, [token]);

  if (!user) {
    return <p className="p-6">Loading dashboard...</p>;
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold">Welcome, {user.name} 👋</h1>
        <p className="text-gray-600">Here’s your UniPulse overview</p>
      </div>

      {/* Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <div className="bg-white p-5 rounded-xl shadow">
          <h2 className="text-lg font-semibold">📅 Today's Classes</h2>
          <p className="text-gray-500 mt-2">Coming soon...</p>
        </div>

        <div className="bg-white p-5 rounded-xl shadow">
          <h2 className="text-lg font-semibold">📊 Attendance</h2>
          <p className="text-gray-500 mt-2">Coming soon...</p>
        </div>

        <div className="bg-white p-5 rounded-xl shadow">
          <h2 className="text-lg font-semibold">🧪 Upcoming Exams</h2>
          <p className="text-gray-500 mt-2">Coming soon...</p>
        </div>

        <div className="bg-white p-5 rounded-xl shadow">
          <h2 className="text-lg font-semibold">📝 Assignments Due</h2>
          <p className="text-gray-500 mt-2">Coming soon...</p>
        </div>

        <div className="bg-white p-5 rounded-xl shadow lg:col-span-2">
          <h2 className="text-lg font-semibold">📢 Latest Notice</h2>

          {notice ? (
            <div className="mt-2">
              <p className="font-medium">{notice.title}</p>
              <p className="text-gray-600 text-sm">{notice.message}</p>
              <p className="text-xs text-gray-400 mt-1">{notice.date}</p>
            </div>
          ) : (
            <p className="text-gray-500 mt-2">No notices yet</p>
          )}
        </div>
      </div>
    </div>
  );
}
