"use client";

import { useEffect, useState } from "react";
import { useAuth } from "../../context/AuthContext";
import toast from "react-hot-toast";

// helper
const safeArray = (data) => (Array.isArray(data) ? data : []);

const API = process.env.NEXT_PUBLIC_API_URL;

export default function NoticesPage() {
  const { user, token: contextToken } = useAuth();
  const [token, setToken] = useState(contextToken);

  const [notices, setNotices] = useState([]);
  const [title, setTitle] = useState("");
  const [message, setMessage] = useState("");
  const [date, setDate] = useState("");

  // Sync token properly
  useEffect(() => {
    const raw = contextToken || localStorage.getItem("token");
    if (raw && raw !== "null" && raw !== "undefined") {
      setToken(raw);
    } else {
      setToken(null);
    }
  }, [contextToken]);

  // =========================
  // FETCH NOTICES
  // =========================
  const fetchNotices = async () => {
    if (!token || !API) return;

    try {
      const res = await fetch(`${API}/api/notices`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      const data = await res.json().catch(() => null);

      if (!res.ok) {
        setNotices([]);
        toast.error(
          data?.message ||
            (res.status === 401
              ? "Session expired. Please log in again."
              : "Failed to load notices")
        );
        return;
      }

      setNotices(safeArray(data));
    } catch {
      setNotices([]);
      toast.error("Unable to reach server. Please check your connection.");
    }
  };

  useEffect(() => {
    fetchNotices();
  }, [token]);

  // =========================
  // ADD NOTICE
  // =========================
  const handleAdd = async (e) => {
    e.preventDefault();

    if (!title || !message || !date) {
      toast.error("Please fill all fields");
      return;
    }

    try {
      const res = await fetch(`${API}/api/notices`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ title, message, date }),
      });

      if (!res.ok) throw new Error();

      setTitle("");
      setMessage("");
      setDate("");

      toast.success("Notice posted");
      fetchNotices();
    } catch {
      toast.error("Failed to post notice");
    }
  };

  // =========================
  // DELETE NOTICE
  // =========================
  const deleteNotice = async (id) => {
    if (!confirm("Delete this notice?")) return;

    try {
      const res = await fetch(`${API}/api/notices/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });

      if (!res.ok) throw new Error();

      toast.success("Notice deleted");
      fetchNotices();
    } catch {
      toast.error("Failed to delete notice");
    }
  };

  if (!user) return null;

  return (
    <div className="space-y-16">
      {/* Hero */}
      <div className="relative overflow-hidden bg-gradient-to-r from-[var(--primary)] via-[var(--secondary)] to-[var(--accent)] text-white p-10 rounded-[2.5rem] shadow-xl">
        <div className="absolute inset-0 bg-black/10" />
        <div className="relative">
          <h1 className="text-4xl font-bold tracking-tight">📢 Notices</h1>
          <p className="text-white/90 mt-2 text-lg">
            Stay updated with important announcements
          </p>
        </div>
      </div>

      {/* Add Notice */}
      <form
        onSubmit={handleAdd}
        className="bg-[var(--surface)] border border-[var(--border)] rounded-[2.6rem] p-10 shadow-xl space-y-8"
      >
        <div>
          <h2 className="text-2xl font-semibold text-[var(--text)]">
            Post New Notice
          </h2>
          <p className="text-sm text-[var(--muted)]">
            Share important updates with students
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          <Input
            label="Title"
            placeholder="e.g. Midsem postponed"
            value={title}
            onChange={setTitle}
          />
          <Input label="Date" type="date" value={date} onChange={setDate} />
        </div>

        <Textarea
          label="Message"
          placeholder="Write the notice details here..."
          value={message}
          onChange={setMessage}
        />

        <button className="px-8 py-3.5 rounded-xl bg-[var(--primary)] text-white font-medium shadow-lg hover:opacity-90 transition">
          Post Notice
        </button>
      </form>

      {/* Notices List */}
      <div className="space-y-6">
        {notices.length === 0 ? (
          <div className="bg-[var(--surface)] border border-[var(--border)] rounded-[2.6rem] p-10 shadow-xl text-center">
            <p className="text-[var(--muted)] italic">
              No notices yet — post your first one 📌
            </p>
          </div>
        ) : (
          notices.map((n) => (
            <div
              key={n._id}
              className="bg-[var(--surface)] border border-[var(--border)] rounded-[2.3rem] p-8 shadow-lg space-y-4 hover:shadow-xl transition"
            >
              <div className="flex justify-between items-start gap-6">
                <div>
                  <h3 className="text-lg font-semibold text-[var(--text)]">
                    {n.title}
                  </h3>
                  <p className="text-xs text-[var(--muted)] mt-1">{n.date}</p>
                </div>

                <button
                  onClick={() => deleteNotice(n._id)}
                  className="px-4 py-2 rounded-xl bg-red-500/10 text-red-500 hover:bg-red-500/20 transition text-sm"
                >
                  Delete
                </button>
              </div>

              <p className="text-sm text-[var(--muted)] leading-relaxed">
                {n.message}
              </p>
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
      <label className="text-sm font-medium text-[var(--text)]">
        {label}
      </label>
      <input
        type={type}
        placeholder={placeholder}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full px-5 py-3.5 rounded-xl bg-[var(--surface)] border border-[var(--border)] focus:ring-2 focus:ring-[var(--primary)] outline-none"
      />
    </div>
  );
}

function Textarea({ value, onChange, placeholder, label }) {
  return (
    <div className="space-y-1.5">
      <label className="text-sm font-medium text-[var(--text)]">
        {label}
      </label>
      <textarea
        rows={5}
        placeholder={placeholder}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full px-5 py-4 rounded-xl bg-[var(--surface)] border border-[var(--border)] focus:ring-2 focus:ring-[var(--primary)] outline-none resize-none"
      />
    </div>
  );
}
