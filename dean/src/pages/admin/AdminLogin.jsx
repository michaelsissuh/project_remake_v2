// src/pages/admin/AdminLogin.jsx
import React, { useState, useContext } from "react";
import { Shield } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { AuthContext } from "../../context/AuthContext";
import api from "../../api/axios";
import BackButton from "../../components/BackButton";

const AdminLogin = () => {
  const { login } = useContext(AuthContext);
  const navigate = useNavigate();

  const [formData, setFormData] = useState({ username: "", password: "" });
  const [error, setError] = useState("");

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    try {
      const res = await api.post("/auth/admin/login", formData); // cookies auto sent
      login("admin", { username: res.data.username });
      navigate("/admin/dashboard");
    } catch (err) {
      setError(err.response?.data?.message || "Server error");
    }
  };

  return (
    <div className="min-h-screen bg-transparent text-[#2d1212]">
      <div className="mx-auto max-w-6xl px-6 py-12 sm:px-8 lg:px-12">
        <div className="grid gap-10 lg:grid-cols-[1.4fr_1fr] items-center">
          <div className="space-y-6">
            <div className="inline-flex items-center gap-3 rounded-full border border-red-200 bg-rose-50 px-4 py-2 text-sm text-red-700">
              <Shield className="h-4 w-4" />
              Admin Secure Portal
            </div>
            <div>
              <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight text-[#2d1212]">
                Admin access for campus management.
              </h1>
              <p className="mt-5 max-w-2xl text-base sm:text-lg text-[#6f4b4b] leading-8">
                Login to review appointments, resolve complaints, and manage hostel or visitor workflows.
              </p>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="rounded-3xl border border-rose-200 bg-white/90 p-5 shadow-[0_12px_30px_rgba(136,17,31,0.08)]">
                <p className="text-sm uppercase tracking-[0.28em] text-red-700">Control center</p>
                <p className="mt-3 text-lg font-semibold text-[#2d1212]">Handle requests, alerts, and approvals from one dashboard.</p>
              </div>
              <div className="rounded-3xl border border-rose-200 bg-white/90 p-5 shadow-[0_12px_30px_rgba(136,17,31,0.08)]">
                <p className="text-sm uppercase tracking-[0.28em] text-red-700">Fast access</p>
                <p className="mt-3 text-lg font-semibold text-[#2d1212]">Secure admin authentication with clear campus context.</p>
              </div>
            </div>
          </div>

          <div className="rounded-[2rem] border border-rose-200 bg-white/95 p-8 shadow-[0_18px_45px_rgba(136,17,31,0.14)]">
            <div className="mb-6 flex items-center justify-between gap-4">
              <div>
                <h2 className="text-3xl font-semibold text-[#2d1212]">Admin login</h2>
                <p className="mt-2 text-sm text-[#6f4b4b]">Sign in with your admin credentials to manage the student portal.</p>
              </div>
              <BackButton label="Back" />
            </div>

            {error && <p className="rounded-2xl bg-red-50 px-4 py-3 text-sm text-red-700 mb-6">{error}</p>}

            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label className="block mb-2 text-sm font-medium text-[#2d1212]">Username</label>
                <input
                  type="text"
                  name="username"
                  value={formData.username}
                  onChange={handleChange}
                  className="w-full rounded-3xl border border-rose-200 bg-white px-4 py-3 text-[#2d1212] outline-none transition focus:border-red-400 focus:ring-2 focus:ring-red-200"
                  required
                />
              </div>
              <div>
                <label className="block mb-2 text-sm font-medium text-[#2d1212]">Password</label>
                <input
                  type="password"
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  className="w-full rounded-3xl border border-rose-200 bg-white px-4 py-3 text-[#2d1212] outline-none transition focus:border-red-400 focus:ring-2 focus:ring-red-200"
                  required
                />
              </div>
              <button
                type="submit"
                className="w-full rounded-full bg-red-700 px-5 py-3 text-sm font-semibold text-white transition hover:bg-red-800 focus:outline-none focus:ring-2 focus:ring-red-300"
              >
                Login
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminLogin;
