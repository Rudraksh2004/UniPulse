"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";

export default function ProfilePage() {
  const router = useRouter();

  const [mounted, setMounted] = useState(false);
  const [editing, setEditing] = useState(false);
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(false);

  const [form, setForm] = useState({
    name: "",
    email: "",
    college: "",
    state: "",
    year: "",
  });

  // ✅ Mark component mounted (IMPORTANT)
  useEffect(() => {
    setMounted(true);
  }, []);

  // ✅ Load user + token safely
  useEffect(() => {
    if (!mounted) return;

    const storedUser = localStorage.getItem("user");
    const storedToken = localStorage.getItem("token");

    if (!storedUser || !storedToken) {
      router.push("/login");
      return;
    }

    const user = JSON.parse(storedUser);

    setForm({
      name: user.name || "",
      email: user.email || "",
      college: user.college || "",
      state: user.state || "",
      year: user.year || "",
    });

    setToken(storedToken);
  }, [mounted, router]);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  // ✅ Save profile
  const handleSave = async () => {
    if (!form.name || !form.college || !form.state || !form.year) {
      toast.error("Please fill all fields");
      return;
    }

    try {
      setLoading(true);

      const res = await fetch("process.env.NEXT_PUBLIC_API_URL/api/auth/update", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          name: form.name,
          college: form.college,
          state: form.state,
          year: form.year,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        toast.error(data.message || "Update failed");
        return;
      }

      localStorage.setItem("user", JSON.stringify(data));

      setForm({
        name: data.name || "",
        email: data.email || "",
        college: data.college || "",
        state: data.state || "",
        year: data.year || "",
      });

      setEditing(false);
      toast.success("Profile updated successfully 🎉");
    } catch (err) {
      console.error(err);
      toast.error("Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  // ✅ Prevent blank screen
  if (!mounted) {
    return <div className="p-10">Loading profile...</div>;
  }

  return (
    <div className="max-w-4xl mx-auto">
      <div className="bg-white/80 dark:bg-zinc-900/80 backdrop-blur-xl border border-gray-200 dark:border-zinc-800 rounded-3xl p-8 shadow-xl space-y-8">

        {/* Header */}
        <div className="flex items-center gap-6">
          <div className="relative">
            <div className="w-24 h-24 rounded-full bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center text-white text-3xl font-bold shadow-lg">
              {form.name?.[0] || "U"}
            </div>
            <div className="absolute -bottom-1 -right-1 bg-green-500 w-5 h-5 rounded-full border-4 border-white dark:border-zinc-900" />
          </div>

          <div>
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
              {form.name || "Your Profile"}
            </h2>
            <p className="text-gray-500">{form.email}</p>
          </div>
        </div>

        {/* Form */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Input label="Full Name" name="name" value={form.name} onChange={handleChange} disabled={!editing} />
          <Input label="Email" name="email" value={form.email} disabled />
          <Input label="College" name="college" value={form.college} onChange={handleChange} disabled={!editing} />
          <Input label="State" name="state" value={form.state} onChange={handleChange} disabled={!editing} />

          <div>
            <label className="text-sm font-medium text-gray-600 dark:text-gray-400">
              Year of Study
            </label>
            <select
              name="year"
              value={form.year}
              onChange={handleChange}
              disabled={!editing}
              className="mt-2 w-full px-4 py-3 rounded-xl bg-gray-50 dark:bg-zinc-800 border border-gray-200 dark:border-zinc-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-indigo-500 outline-none transition"
            >
              <option value="">Select year</option>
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
                onClick={handleSave}
                disabled={loading}
                className="px-6 py-3 rounded-xl bg-gradient-to-r from-indigo-500 to-violet-600 text-white font-medium shadow-lg hover:opacity-90 transition disabled:opacity-60"
              >
                {loading ? "Saving..." : "Save Changes"}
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
