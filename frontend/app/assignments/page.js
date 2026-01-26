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

    try {
      const res = await fetch("http://localhost:5000/api/assignments", {
        headers: { Authorization: `Bearer ${token}` },
      });

      const data = await res.json();
      setAssignments(data);
    } catch {
      toast.error("Failed to load assignments");
    }
  };

  useEffect(() => {
    fetchAssignments();
  }, [token]);

  const handleAdd = async (e) => {
    e.preventDefault();

    if (!title || !subject || !dueDate) {
      toast.error("Please fill all fields");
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
    <div className="space-y-16">
      {/* Hero (unchanged) */}
      <div className="relative overflow-hidden bg-gradient-to-r from-[var(--primary)] via-[var(--secondary)] to-[var(--accent)] text-white p-10 rounded-[2.5rem] shadow-xl">
        <div className="absolute inset-0 bg-black/10" />
        <div className="relative">
          <h1 className="text-4xl font-bold tracking-tight">📝 Assignments</h1>
          <p className="text-white/90 mt-2 text-lg">
            Track, submit and manage your assignments
          </p>
        </div>
      </div>

      {/* Add Assignment */}
      <form
        onSubmit={handleAdd}
        className="bg-[var(--surface)] border border-[var(--border)] rounded-[2.6rem] p-10 shadow-xl space-y-8"
      >
        <div className="space-y-1">
          <h2 className="text-2xl font-semibold text-[var(--text)]">
            Add New Assignment
          </h2>
          <p className="text-sm text-[var(--muted)]">
            Keep track of deadlines and tasks
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          <Input
            label="Title"
            placeholder="e.g. OS Lab Report"
            value={title}
            onChange={setTitle}
          />
          <Input
            label="Subject"
            placeholder="e.g. Operating Systems"
            value={subject}
            onChange={setSubject}
          />
          <Input
            label="Due date"
            type="date"
            value={dueDate}
            onChange={setDueDate}
          />
        </div>

        <button className="px-8 py-3.5 rounded-xl bg-[var(--primary)] text-white font-medium shadow-lg hover:opacity-90 active:scale-[0.97] transition">
          Add Assignment
        </button>
      </form>

      {/* Assignments List */}
      <div className="space-y-6">
        {assignments.length === 0 ? (
          <div className="bg-[var(--surface)] border border-[var(--border)] rounded-[2.6rem] p-10 shadow-xl text-center">
            <p className="text-[var(--muted)] italic">
              No assignments added yet
            </p>
          </div>
        ) : (
          assignments.map((a) => (
            <div
              key={a._id}
              className="bg-[var(--surface)] border border-[var(--border)] rounded-[2.4rem] p-8 shadow-lg flex justify-between items-center hover:shadow-xl transition-all"
            >
              <div className="space-y-1">
                <h3 className="text-lg font-semibold text-[var(--text)]">
                  {a.title}
                </h3>
                <p className="text-sm text-[var(--muted)]">
                  {a.subject} • Due {a.dueDate}
                </p>
                <p className="text-xs">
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

function Input({ value, onChange, type = "text", placeholder, label }) {
  return (
    <div className="space-y-1.5">
      {label && (
        <label className="text-sm font-medium text-[var(--text)]">
          {label}
        </label>
      )}
      <input
        type={type}
        placeholder={placeholder}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full px-5 py-3.5 rounded-xl bg-[var(--surface)] border border-[var(--border)] text-[var(--text)] placeholder:text-[var(--muted)] focus:ring-2 focus:ring-[var(--primary)] outline-none transition"
      />
    </div>
  );
}
