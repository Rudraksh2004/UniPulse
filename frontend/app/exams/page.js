"use client";

import { useEffect, useState } from "react";
import { useAuth } from "../../context/AuthContext";

export default function ExamsPage() {
  const { user } = useAuth();
  const [token, setToken] = useState(null);

  const [exams, setExams] = useState([]);

  const [subject, setSubject] = useState("");
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [type, setType] = useState("Exam");

  // Get token safely
  useEffect(() => {
    const t = localStorage.getItem("token");
    setToken(t);
  }, []);

  // Fetch exams
  const fetchExams = async () => {
    if (!token) return;

    const res = await fetch("http://localhost:5000/api/exams", {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    const data = await res.json();
    setExams(data);
  };

  useEffect(() => {
    fetchExams();
  }, [token]);

  // Add exam
  const handleAdd = async (e) => {
    e.preventDefault();

    if (!subject || !date || !time) return;

    await fetch("http://localhost:5000/api/exams", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ subject, date, time, type }),
    });

    setSubject("");
    setDate("");
    setTime("");
    setType("Exam");

    fetchExams();
  };

  // Delete exam
  const deleteExam = async (id) => {
    await fetch(`http://localhost:5000/api/exams/${id}`, {
      method: "DELETE",
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    fetchExams();
  };

  if (!user) return null;

  return (
    <div className="space-y-10">
      <h1 className="text-3xl font-bold">🧪 Exams</h1>

      {/* Add Exam */}
      <form
        onSubmit={handleAdd}
        className="bg-white p-6 rounded-xl shadow space-y-4"
      >
        <h2 className="font-semibold text-lg">Add New Exam</h2>

        <input
          placeholder="Subject"
          value={subject}
          onChange={(e) => setSubject(e.target.value)}
          className="w-full border p-2 rounded"
        />

        <input
          type="date"
          value={date}
          onChange={(e) => setDate(e.target.value)}
          className="w-full border p-2 rounded"
        />

        <input
          type="time"
          value={time}
          onChange={(e) => setTime(e.target.value)}
          className="w-full border p-2 rounded"
        />

        <select
          value={type}
          onChange={(e) => setType(e.target.value)}
          className="w-full border p-2 rounded"
        >
          <option value="Exam">Exam</option>
          <option value="Endsem">Endsem</option>
          <option value="Midsem">Midsem</option>
          <option value="Quiz">Quiz</option>
          <option value="Test">Test</option>
        </select>

        <button className="bg-black text-white px-4 py-2 rounded">
          Add Exam
        </button>
      </form>

      {/* List Exams */}
      <div className="bg-white p-6 rounded-xl shadow">
        <h2 className="font-semibold text-lg mb-4">📋 Upcoming Exams</h2>

        {exams.length === 0 ? (
          <p className="text-gray-500">No exams added yet</p>
        ) : (
          <div className="space-y-3">
            {exams.map((e) => (
              <div
                key={e._id}
                className="flex justify-between items-center border-b pb-2 text-sm"
              >
                <div>
                  <p className="font-semibold">{e.subject}</p>
                  <p className="text-gray-500">
                    {e.type} • {e.date} at {e.time}
                  </p>
                </div>

                <button
                  onClick={() => deleteExam(e._id)}
                  className="bg-red-500 text-white px-3 py-1 rounded"
                >
                  Delete
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
