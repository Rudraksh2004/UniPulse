"use client";

import { useEffect, useState } from "react";
import { useAuth } from "../../context/AuthContext";
import { CalendarDays, Trash2 } from "lucide-react";

const days = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

export default function TimetablePage() {
  const { user } = useAuth();
  const [token, setToken] = useState(null);
  const [classes, setClasses] = useState([]);

  const [subject, setSubject] = useState("");
  const [day, setDay] = useState("Monday");
  const [startTime, setStartTime] = useState("");
  const [endTime, setEndTime] = useState("");

  useEffect(() => {
    const t = localStorage.getItem("token");
    setToken(t);
  }, []);

  const fetchClasses = async () => {
    if (!token) return;

    const res = await fetch("http://localhost:5000/api/timetable", {
      headers: { Authorization: `Bearer ${token}` },
    });

    const data = await res.json();
    setClasses(data);
  };

  useEffect(() => {
    fetchClasses();
  }, [token]);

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

  const deleteClass = async (id) => {
    await fetch(`http://localhost:5000/api/timetable/${id}`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${token}` },
    });

    fetchClasses();
  };

  if (!user) return null;

  return (
    <div className="space-y-12">
      {/* Hero */}
      <div className="rounded-[2.5rem] bg-gradient-to-r from-primary via-secondary to-accent p-10 text-white shadow-2xl">
        <div className="flex items-center gap-4">
          <div className="bg-white/20 p-4 rounded-2xl">
            <CalendarDays size={32} />
          </div>
          <div>
            <h1 className="text-4xl font-bold">Timetable</h1>
            <p className="text-white/80">
              Manage your weekly class schedule easily
            </p>
          </div>
        </div>
      </div>

      {/* Add Class */}
      <form
        onSubmit={handleAdd}
        className="bg-surface border border-muted rounded-3xl p-8 shadow-xl space-y-6"
      >
        <h2 className="text-xl font-semibold text-text">Add New Class</h2>

        <div className="grid md:grid-cols-2 gap-6">
          <Input placeholder="Subject" value={subject} onChange={setSubject} />
          <Select value={day} onChange={setDay} />
          <Input type="time" value={startTime} onChange={setStartTime} />
          <Input type="time" value={endTime} onChange={setEndTime} />
        </div>

        <button className="px-6 py-3 rounded-xl bg-primary text-white font-medium shadow-lg hover:opacity-90 transition">
          Add Class
        </button>
      </form>

      {/* Weekly Cards */}
      <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-8">
        {days.map((d) => {
          const dayClasses = classes.filter((c) => c.day === d);

          return (
            <div
              key={d}
              className="bg-surface border border-muted rounded-3xl p-6 shadow-lg hover:shadow-xl transition-all"
            >
              <h3 className="text-xl font-semibold text-text mb-4">{d}</h3>

              {dayClasses.length === 0 ? (
                <p className="text-sm text-muted">No classes</p>
              ) : (
                <div className="space-y-4">
                  {dayClasses.map((c) => (
                    <div
                      key={c._id}
                      className="p-4 rounded-2xl bg-primary/10 border border-primary/20 flex justify-between items-center"
                    >
                      <div>
                        <p className="font-medium text-text">{c.subject}</p>
                        <p className="text-sm text-muted">
                          {c.startTime} - {c.endTime}
                        </p>
                      </div>

                      <button
                        onClick={() => deleteClass(c._id)}
                        className="p-2 rounded-lg bg-red-500/10 text-red-500 hover:bg-red-500/20 transition"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

function Input({ value, onChange, type = "text", placeholder }) {
  return (
    <input
      type={type}
      placeholder={placeholder}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="w-full px-4 py-3 rounded-xl bg-surface border border-muted text-text focus:ring-2 focus:ring-primary outline-none transition"
    />
  );
}

function Select({ value, onChange }) {
  return (
    <select
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="w-full px-4 py-3 rounded-xl bg-surface border border-muted text-text focus:ring-2 focus:ring-primary outline-none transition"
    >
      {days.map((d) => (
        <option key={d}>{d}</option>
      ))}
    </select>
  );
}
