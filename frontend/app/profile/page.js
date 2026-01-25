"use client";

import { useState } from "react";

export default function ProfilePage() {
  const [editing, setEditing] = useState(false);

  const [form, setForm] = useState({
    name: "Rudraksh",
    email: "rudraksh@gmail.com",
    college: "Techno Main Salt Lake",
    state: "West Bengal",
    year: "2nd Year",
  });

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  return (
    <div className="max-w-4xl mx-auto">
      <div className="bg-white/80 dark:bg-zinc-900/80 backdrop-blur-xl border border-gray-200 dark:border-zinc-800 rounded-3xl p-8 shadow-xl space-y-8">

        {/* Header */}
        <div className="flex items-center gap-6">
          <div className="relative">
            <div className="w-24 h-24 rounded-full bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center text-white text-3xl font-bold shadow-lg">
              R
            </div>
            <div className="absolute -bottom-1 -right-1 bg-green-500 w-5 h-5 rounded-full border-4 border-white dark:border-zinc-900" />
          </div>

          <div>
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
              {form.name}
            </h2>
            <p className="text-gray-500">{form.email}</p>
          </div>
        </div>

        {/* Form */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Input label="Full Name" name="name" value={form.name} onChange={handleChange} disabled={!editing} />
          <Input label="Email" name="email" value={form.email} onChange={handleChange} disabled />
          <Input label="College" name="college" value={form.college} onChange={handleChange} disabled={!editing} />
          <Input label="State" name="state" value={form.state} onChange={handleChange} disabled={!editing} />

          <div>
            <label className="text-sm font-medium text-gray-600 dark:text-gray-400">Year of Study</label>
            <select
              name="year"
              value={form.year}
              onChange={handleChange}
              disabled={!editing}
              className="mt-2 w-full px-4 py-3 rounded-xl bg-gray-50 dark:bg-zinc-800 border border-gray-200 dark:border-zinc-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-indigo-500 outline-none transition"
            >
              <option>1st Year</option>
              <option>2nd Year</option>
              <option>3rd Year</option>
              <option>4th Year</option>
            </select>
          </div>
        </div>

        {/* Buttons */}
        <div className="flex justify-end gap-3">
          {!editing ? (
            <button
              onClick={() => setEditing(true)}
              className="px-6 py-3 rounded-xl bg-gradient-to-r from-indigo-500 to-violet-600 text-white font-medium shadow-lg hover:opacity-90 transition"
            >
              Edit Profile
            </button>
          ) : (
            <>
              <button
                onClick={() => setEditing(false)}
                className="px-6 py-3 rounded-xl bg-gray-200 dark:bg-zinc-800 text-gray-900 dark:text-white hover:bg-gray-300 dark:hover:bg-zinc-700 transition"
              >
                Cancel
              </button>

              <button
                className="px-6 py-3 rounded-xl bg-gradient-to-r from-indigo-500 to-violet-600 text-white font-medium shadow-lg hover:opacity-90 transition"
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

function Input({ label, name, value, onChange, disabled }) {
  return (
    <div>
      <label className="text-sm font-medium text-gray-600 dark:text-gray-400">
        {label}
      </label>
      <input
        name={name}
        value={value}
        onChange={onChange}
        disabled={disabled}
        className="mt-2 w-full px-4 py-3 rounded-xl bg-gray-50 dark:bg-zinc-800 border border-gray-200 dark:border-zinc-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-indigo-500 outline-none transition disabled:opacity-60"
      />
    </div>
  );
}
