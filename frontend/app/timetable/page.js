"use client";

import { useEffect, useState } from "react";
import { useAuth } from "../../context/AuthContext";

const days = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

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
      <h1 className="text-3xl font-bold">📅 Timetable</h1>

      {/* Add class */}
      <form
        onSubmit={handleAdd}
        className="bg-white p-6 rounded-xl shadow space-y-4"
      >
        <h2 className="font-semibold text-lg">Add Class</h2>

        <input
          placeholder="Subject"
          value={subject}
          onChange={(e) => setSubject(e.target.value)}
          className="w-full border p-2 rounded"
        />

        <select
          value={day}
          onChange={(e) => setDay(e.target.value)}
          className="w-full border p-2 rounded"
        >
          {days.map((d) => (
            <option key={d} value={d}>
              {d}
            </option>
          ))}
        </select>

        <input
          type="time"
          value={startTime}
          onChange={(e) => setStartTime(e.target.value)}
          className="w-full border p-2 rounded"
        />

        <input
          type="time"
          value={endTime}
          onChange={(e) => setEndTime(e.target.value)}
          className="w-full border p-2 rounded"
        />

        <button className="bg-black text-white px-4 py-2 rounded">
          Add Class
        </button>
      </form>

      {/* Weekly timetable */}
      <div className="space-y-6">
        {days.map((d) => (
          <div key={d} className="bg-white p-6 rounded-xl shadow">
            <h2 className="font-semibold text-lg mb-4">{d}</h2>

            {classes.filter((c) => c.day === d).length === 0 ? (
              <p className="text-gray-500 text-sm">No classes</p>
            ) : (
              <div className="space-y-3">
                {classes
                  .filter((c) => c.day === d)
                  .map((c) => (
                    <div
                      key={c._id}
                      className="flex justify-between items-center border-b pb-2 text-sm"
                    >
                      <div>
                        <p className="font-medium">{c.subject}</p>
                        <p className="text-gray-500">
                          {c.startTime} - {c.endTime}
                        </p>
                      </div>

                      <button
                        onClick={() => deleteClass(c._id)}
                        className="bg-red-500 text-white px-3 py-1 rounded"
                      >
                        Delete
                      </button>
                    </div>
                  ))}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
