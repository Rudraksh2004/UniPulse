"use client";

import { useEffect, useState } from "react";

export default function ProfilePage() {
  const [user, setUser] = useState(null);
  const [editing, setEditing] = useState(false);

  const [form, setForm] = useState({
    name: "",
    email: "",
    college: "",
    state: "",
    year: "",
  });

  // Load user from localStorage
  useEffect(() => {
    const stored = localStorage.getItem("user");
    if (stored) {
      const parsed = JSON.parse(stored);
      setUser(parsed);

      setForm({
        name: parsed.name || "",
        email: parsed.email || "",
        college: parsed.college || "",
        state: parsed.state || "",
        year: parsed.year || "",
      });
    }
  }, []);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const saveProfile = () => {
    const updatedUser = {
      ...user,
      ...form,
    };

    localStorage.setItem("user", JSON.stringify(updatedUser));
    setUser(updatedUser);
    setEditing(false);
  };

  if (!user) return <p className="p-6">Loading...</p>;

  return (
    <div className="max-w-3xl mx-auto space-y-8">
      {/* Header */}
      <div className="bg-gradient-to-br from-indigo-600 to-violet-600 text-white p-8 rounded-3xl shadow">
        <h1 className="text-4xl font-bold">Your Profile</h1>
        <p className="text-indigo-100 mt-2">
          Manage your personal and academic details
        </p>
      </div>

      {/* Card */}
      <div className="bg-white dark:bg-zinc-900 rounded-3xl shadow p-8 space-y-6 border dark:border-zinc-800">
        {/* Avatar */}
        <div className="flex items-center gap-4">
          <div className="w-20 h-20 rounded-full bg-gradient-to-br from-indigo-500 to-violet-500 flex items-center justify-center text-white text-2xl font-bold">
            {user.name?.[0]}
          </div>

          <div>
            <h2 className="text-2xl font-semibold text-gray-900 dark:text-white">
              {user.name}
            </h2>
            <p className="text-gray-500">{user.email}</p>
          </div>
        </div>

        {/* Fields */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Field label="Full Name">
            <input
              name="name"
              value={form.name}
              onChange={handleChange}
              disabled={!editing}
              className={inputClass(editing)}
            />
          </Field>

          <Field label="Email">
            <input
              value={form.email}
              disabled
              className="w-full p-3 rounded-xl bg-gray-100 dark:bg-zinc-800 border dark:border-zinc-700"
            />
          </Field>

          <Field label="College">
            <input
              name="college"
              value={form.college}
              onChange={handleChange}
              disabled={!editing}
              placeholder="e.g. IIT Delhi"
              className={inputClass(editing)}
            />
          </Field>

          <Field label="State">
            <input
              name="state"
              value={form.state}
              onChange={handleChange}
              disabled={!editing}
              placeholder="e.g. Maharashtra"
              className={inputClass(editing)}
            />
          </Field>

          <Field label="Year of Study">
            <select
              name="year"
              value={form.year}
              onChange={handleChange}
              disabled={!editing}
              className={inputClass(editing)}
            >
              <option value="">Select year</option>
              <option value="1st Year">1st Year</option>
              <option value="2nd Year">2nd Year</option>
              <option value="3rd Year">3rd Year</option>
              <option value="4th Year">4th Year</option>
            </select>
          </Field>
        </div>

        {/* Actions */}
        <div className="flex justify-end gap-3 pt-4">
          {!editing ? (
            <button
              onClick={() => setEditing(true)}
              className="px-6 py-2 rounded-xl bg-indigo-600 text-white hover:bg-indigo-700 transition"
            >
              Edit Profile
            </button>
          ) : (
            <>
              <button
                onClick={() => setEditing(false)}
                className="px-5 py-2 rounded-xl 
             bg-gray-200 text-gray-800 
             dark:bg-zinc-800 dark:text-gray-100
             hover:bg-gray-300 dark:hover:bg-zinc-700
             transition"
              >
                Cancel
              </button>

              <button
                onClick={saveProfile}
                className="px-6 py-2 rounded-xl bg-green-600 text-white hover:bg-green-700 transition"
              >
                Save Changes
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

/* Small reusable UI components */
function Field({ label, children }) {
  return (
    <div className="space-y-1">
      <label className="text-sm text-gray-600 dark:text-gray-400">
        {label}
      </label>
      {children}
    </div>
  );
}

function inputClass(editing) {
  return `
    w-full p-3 rounded-xl border transition
    text-gray-900 dark:text-white placeholder:text-gray-500 dark:placeholder:text-gray-400
    dark:bg-zinc-900 dark:border-zinc-700
    ${
      editing
        ? "bg-white dark:bg-zinc-900 border-gray-300 focus:ring-2 focus:ring-indigo-500"
        : "bg-gray-100 dark:bg-zinc-800 cursor-not-allowed"
    }
  `;
}
