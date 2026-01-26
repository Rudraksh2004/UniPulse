"use client";

import { useEffect, useState } from "react";
import { useAuth } from "../../context/AuthContext";
import toast from "react-hot-toast";

export default function AssignmentsPage() {
  const { user } = useAuth();
  const [token, setToken] = useState(null);

  const [assignments, setAssignments] = useState([]);
  const [title, setTitle] = useState("");
  const [subject, setSubject] = useState("");
  const [dueDate, setDueDate] = useState("");

  useEffect(() => {
    const t = localStorage.getItem("token");
    setToken(t);
  }, []);

  const fetchAssignments = async () => {
    if (!token) return;

    const res = await fetch("http://localhost:5000/api/assignments", {
      headers: { Authorization: `Bearer ${token}` },
    });

    const data = await res.json();
    setAssignments(data);
  };

  useEffect(() => {
    fetchAssignments();
  }, [token]);

  const handleAdd = async (e) => {
    e.preventDefault();
    if (!title || !subject || !dueDate) {
      toast.error("All fields are required");
      return;
    }

    try {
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

      toast.success("Assignment added");
      fetchAssignments();
    } catch {
      toast.error("Failed to add assignment");
    }
  };

  const markSubmitted = async (id) => {
    try {
      await fetch(`http://localhost:5000/api/assignments/${id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ status: "submitted" }),
      });

      toast.success("Marked as submitted");
      fetchAssignments();
    } catch {
      toast.error("Failed to update assignment");
    }
  };

  const deleteAssignment = async (id) => {
    try {
      await fetch(`http://localhost:5000/api/assignments/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });

      toast.success("Assignment deleted");
      fetchAssignments();
    } catch {
      toast.error("Failed to delete assignment");
    }
  };

  if (!user) return null;

  return (
    <div className="space-y-14">
      {/* Hero */}
      <div className="relative overflow-hidden bg-gradient-to-r from-[var(--primary)] via-[var(--secondary)] to-[var(--accent)] text-white p-10 rounded-[2.5rem] shadow-xl">
        <div className="absolute inset-0 bg-black/10" />
        <div className="relative">
          <h1 className="text-4xl font-bold tracking-tight">📝 Assignments</h1>
          <p className="text-white/90 mt-2 text-lg">
            Track, submit and manage your assignments
          </p>
        </div>
      </div>

      {/* Add Form */}
      <form
        onSubmit={handleAdd}
        className="bg-[var(--surface)] border border-[var(--border)] rounded-[2.5rem] p-10 shadow-xl space-y-8"
      >
        <h2 className="text-xl font-semibold text-[var(--text)]">
          Add New Assignment
        </h2>

        <div className="grid md:grid-cols-3 gap-6">
          <Input placeholder="Title" value={title} onChange={setTitle} />
          <Input placeholder="Subject" value={subject} onChange={setSubject} />
          <Input type="date" value={dueDate} onChange={setDueDate} />
        </div>

        <button className="px-7 py-3 rounded-xl bg-[var(--primary)] text-white font-medium shadow-lg hover:opacity-90 active:scale-[0.98] transition">
          Add Assignment
        </button>
      </form>

      {/* Assignments List */}
      <div className="space-y-6">
        {assignments.length === 0 ? (
          <div className="bg-[var(--surface)] border border-[var(--border)] rounded-[2.5rem] p-10 shadow-xl text-center">
            <p className="text-[var(--muted)] italic">
              No assignments added yet
            </p>
          </div>
        ) : (
          assignments.map((a) => (
            <div
              key={a._id}
              className="bg-[var(--surface)] border border-[var(--border)] rounded-[2.2rem] p-8 shadow-lg flex justify-between items-center hover:shadow-xl transition-all"
            >
              <div>
                <h3 className="text-lg font-semibold text-[var(--text)]">
                  {a.title}
                </h3>
                <p className="text-sm text-[var(--muted)] mt-1">
                  {a.subject} • Due: {a.dueDate}
                </p>
                <p className="text-xs mt-1">
                  Status:{" "}
                  <span
                    className={`font-medium ${
                      a.status === "submitted"
                        ? "text-green-500"
                        : "text-yellow-500"
                    }`}
                  >
                    {a.status}
                  </span>
                </p>
              </div>

              <div className="flex gap-3">
                {a.status === "pending" && (
                  <button
                    onClick={() => markSubmitted(a._id)}
                    className="px-4 py-2 rounded-xl bg-green-500/10 text-green-500 hover:bg-green-500/20 transition font-medium"
                  >
                    Submit
                  </button>
                )}

                <button
                  onClick={() => deleteAssignment(a._id)}
                  className="px-4 py-2 rounded-xl bg-red-500/10 text-red-500 hover:bg-red-500/20 transition font-medium"
                >
                  Delete
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

/* ---------- Inputs ---------- */

function Input({ value, onChange, type = "text", placeholder }) {
  return (
    <input
      type={type}
      placeholder={placeholder}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="w-full px-5 py-3.5 rounded-xl bg-[var(--surface)] border border-[var(--border)] text-[var(--text)] placeholder:text-[var(--muted)] focus:ring-2 focus:ring-[var(--primary)] outline-none transition"
    />
  );
}
