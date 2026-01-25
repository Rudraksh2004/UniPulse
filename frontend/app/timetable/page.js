"use client";

import { useEffect, useState } from "react";
import { useAuth } from "../../context/AuthContext";

const days = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
];

export default function TimetablePage() {
  const { user } = useAuth();
  const [token, setToken] = useState(null);

  const [classes, setClasses] = useState([]);

  const [subject, setSubject] = useState("");
  const [day, setDay] = useState("Monday");
  const [startTime, setStartTime] = useState("");
  const [endTime, setEndTime] = useState("");

  // Get token
  useEffect(() => {
    const t = localStorage.getItem("token");
    setToken(t);
  }, []);

  // Fetch timetable
  const fetchClasses = async () => {
    if (!token) return;

    const res = await fetch("http://localhost:5000/api/timetable", {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    const data = await res.json();
    setClasses(data);
  };

  useEffect(() => {
    fetchClasses();
  }, [token]);

  // Add class
  const handleAdd = async (e) => {
    e.preventDefault();

    if (!subject || !startTime || !endTime) return;

    await fetch("http://localhost:5000/api/timetable", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ subject, day, startTime, endTime }),
    });

    setSubject("");
    setStartTime("");
    setEndTime("");

    fetchClasses();
  };

  // Delete class
  const deleteClass = async (id) => {
    await fetch(`http://localhost:5000/api/timetable/${id}`, {
      method: "DELETE",
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    fetchClasses();
  };

  if (!user) return null;

  return (
    <div className="space-y-10">
      {/* Hero */}
      <div className="relative overflow-hidden bg-gradient-to-r from-[var(--primary)] via-[var(--secondary)] to-[var(--accent)] text-white p-10 rounded-[2.5rem] shadow-xl">
        <div className="absolute inset-0 bg-black/10" />
        <div className="relative">
          <h1 className="text-4xl font-bold tracking-tight">
            📅 Timetable
          </h1>
          <p className="text-white/90 mt-2 text-lg">
            Manage your weekly class schedule easily
          </p>
        </div>
      </div>

      {/* Add Class */}
      <form
        onSubmit={handleAdd}
        className="bg-white/80 dark:bg-zinc-900/80 backdrop-blur-xl border border-gray-200 dark:border-zinc-800 rounded-3xl p-8 shadow-xl space-y-6"
      >
        <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
          Add New Class
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Input
            placeholder="Subject"
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
          />

          <select
            value={day}
            onChange={(e) => setDay(e.target.value)}
            className="w-full px-4 py-3 rounded-xl 
             bg-white dark:bg-zinc-900 
             text-black dark:text-white
             border border-gray-300 dark:border-zinc-700"
          >
            {days.map((d) => (
              <option
                key={d}
                value={d}
                className="text-black bg-white dark:text-white dark:bg-zinc-900"
              >
                {d}
              </option>
            ))}
          </select>

          <Input
            type="time"
            value={startTime}
            onChange={(e) => setStartTime(e.target.value)}
          />
          <Input
            type="time"
            value={endTime}
            onChange={(e) => setEndTime(e.target.value)}
          />
        </div>

        <button className="px-6 py-3 rounded-xl bg-gradient-to-r from-indigo-500 to-violet-600 text-white font-medium shadow-lg hover:opacity-90 transition">
          Add Class
        </button>
      </form>

      {/* Weekly Timetable */}
      <div className="space-y-6">
        <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
          Weekly Schedule
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {days.map((d) => (
            <div
              key={d}
              className="bg-white/80 dark:bg-zinc-900/80 backdrop-blur border border-gray-200 dark:border-zinc-800 rounded-3xl p-6 shadow-lg space-y-4"
            >
              <h3 className="text-lg font-semibold">{d}</h3>

              {classes.filter((c) => c.day === d).length === 0 ? (
                <p className="text-gray-500 text-sm">No classes</p>
              ) : (
                <div className="space-y-3">
                  {classes
                    .filter((c) => c.day === d)
                    .map((c) => (
                      <ClassItem
                        key={c._id}
                        subject={c.subject}
                        time={`${c.startTime} – ${c.endTime}`}
                        onDelete={() => deleteClass(c._id)}
                      />
                    ))}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/* Reusable Components */

function Input(props) {
  return (
    <input
      {...props}
      className="w-full px-5 py-3 rounded-xl bg-gray-50 dark:bg-zinc-800 border border-gray-200 dark:border-zinc-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-indigo-500 outline-none transition"
    />
  );
}

function ClassItem({ subject, time, onDelete }) {
  return (
    <div className="flex justify-between items-center bg-gray-100 dark:bg-zinc-800 p-4 rounded-xl">
      <div>
        <p className="font-medium text-gray-900 dark:text-white">{subject}</p>
        <p className="text-sm text-gray-500">{time}</p>
      </div>

      <button
        onClick={onDelete}
        className="text-red-500 hover:text-red-600 font-medium text-sm"
      >
        Delete
      </button>
    </div>
  );
}
