"use client";

import { useEffect, useState } from "react";
import { useAuth } from "../../context/AuthContext";

export default function NoticesPage() {
  const { user } = useAuth();
  const [token, setToken] = useState(null);

  const [notices, setNotices] = useState([]);
  const [title, setTitle] = useState("");
  const [message, setMessage] = useState("");
  const [date, setDate] = useState("");

  // Get token
  useEffect(() => {
    const t = localStorage.getItem("token");
    setToken(t);
  }, []);

  // Fetch notices
  const fetchNotices = async () => {
    if (!token) return;

    const res = await fetch("http://localhost:5000/api/notices", {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    const data = await res.json();
    setNotices(data);
  };

  useEffect(() => {
    fetchNotices();
  }, [token]);

  // Add notice
  const handleAdd = async (e) => {
  e.preventDefault();

  if (!title || !message || !date) {
    alert("All fields are required");
    return;
  }

  await fetch("http://localhost:5000/api/notices", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ title, message, date }),
  });

  setTitle("");
  setMessage("");
  setDate("");

  fetchNotices();
};


  // Delete notice
  const deleteNotice = async (id) => {
    await fetch(`http://localhost:5000/api/notices/${id}`, {
      method: "DELETE",
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    fetchNotices();
  };

  if (!user) return null;

  return (
    <div className="space-y-10">
      <h1 className="text-3xl font-bold">📢 Notices</h1>

      {/* Add Notice */}
      <form
        onSubmit={handleAdd}
        className="bg-white p-6 rounded-xl shadow space-y-4"
      >
        <h2 className="font-semibold text-lg">Post New Notice</h2>

        <input
          placeholder="Title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="w-full border p-2 rounded"
        />

        <textarea
          placeholder="Message"
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          className="w-full border p-2 rounded"
        />

        <input
          type="date"
          value={date}
          onChange={(e) => setDate(e.target.value)}
          className="w-full border p-2 rounded"
        />

        <button className="bg-black text-white px-4 py-2 rounded">
          Post Notice
        </button>
      </form>

      {/* List Notices */}
      <div className="space-y-4">
        {notices.length === 0 ? (
          <p className="text-gray-500">No notices yet</p>
        ) : (
          notices.map((n) => (
            <div
              key={n._id}
              className="bg-white p-5 rounded-xl shadow space-y-2"
            >
              <div className="flex justify-between items-center">
                <h3 className="font-bold text-lg">{n.title}</h3>

                <button
                  onClick={() => deleteNotice(n._id)}
                  className="bg-red-500 text-white px-3 py-1 rounded text-sm"
                >
                  Delete
                </button>
              </div>

              <p className="text-gray-600">{n.message}</p>
              <p className="text-xs text-gray-400">{n.date}</p>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
