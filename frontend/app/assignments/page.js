"use client";

import { useEffect, useState } from "react";
import { useAuth } from "../../context/AuthContext";

export default function AssignmentsPage() {
  const { user } = useAuth();
  const [token, setToken] = useState(null);

  const [assignments, setAssignments] = useState([]);
  const [title, setTitle] = useState("");
  const [subject, setSubject] = useState("");
  const [dueDate, setDueDate] = useState("");

  // Get token safely
  useEffect(() => {
    const t = localStorage.getItem("token");
    setToken(t);
  }, []);

  // Fetch assignments
  const fetchAssignments = async () => {
    if (!token) return;

    const res = await fetch("http://localhost:5000/api/assignments", {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    const data = await res.json();
    setAssignments(data);
  };

  useEffect(() => {
    fetchAssignments();
  }, [token]);

  // Add assignment
  const handleAdd = async (e) => {
    e.preventDefault();

    if (!title || !subject || !dueDate) return;

    await fetch("http://localhost:5000/api/assignments", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ title, subject, dueDate }),
    });

    setTitle("");
    setSubject("");
    setDueDate("");
    fetchAssignments();
  };

  // Mark submitted
  const markSubmitted = async (id) => {
    await fetch(`http://localhost:5000/api/assignments/${id}`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ status: "submitted" }),
    });

    fetchAssignments();
  };

  // Delete assignment
  const deleteAssignment = async (id) => {
    await fetch(`http://localhost:5000/api/assignments/${id}`, {
      method: "DELETE",
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    fetchAssignments();
  };

  if (!user) return null;

  return (
    <div className="space-y-8">

      <h1 className="text-3xl font-bold">📝 Assignments</h1>

      {/* Add Form */}
      <form onSubmit={handleAdd} className="bg-white p-6 rounded-xl shadow space-y-4">
        <h2 className="font-semibold text-lg">Add New Assignment</h2>

        <input
          placeholder="Title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="w-full border p-2 rounded"
        />

        <input
          placeholder="Subject"
          value={subject}
          onChange={(e) => setSubject(e.target.value)}
          className="w-full border p-2 rounded"
        />

        <input
          type="date"
          value={dueDate}
          onChange={(e) => setDueDate(e.target.value)}
          className="w-full border p-2 rounded"
        />

        <button className="bg-black text-white px-4 py-2 rounded">
          Add Assignment
        </button>
      </form>

      {/* List */}
      <div className="grid gap-4">
        {assignments.map((a) => (
          <div key={a._id} className="bg-white p-5 rounded-xl shadow flex justify-between items-center">
            <div>
              <h3 className="font-bold">{a.title}</h3>
              <p className="text-sm text-gray-500">{a.subject} • Due: {a.dueDate}</p>
              <p className="text-xs text-gray-400">Status: {a.status}</p>
            </div>

            <div className="flex gap-2">
              {a.status === "pending" && (
                <button
                  onClick={() => markSubmitted(a._id)}
                  className="bg-green-500 text-white px-3 py-1 rounded"
                >
                  Submit
                </button>
              )}

              <button
                onClick={() => deleteAssignment(a._id)}
                className="bg-red-500 text-white px-3 py-1 rounded"
              >
                Delete
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
