import React, { useState, useContext } from "react";
import { Building } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { AuthContext } from "../../context/AuthContext";
import api from "../../api/axios";
import BackButton from "../../components/BackButton";

const VisitorLogin = () => {
  const { login } = useContext(AuthContext);
  const navigate = useNavigate();
  const [isSignup, setIsSignup] = useState(false);
  const [formData, setFormData] = useState({ name: "", email: "", password: "" });
  const [error, setError] = useState("");

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    try {
      if (isSignup) {
        const res = await api.post("/auth/visitor/signup", formData);
        login("visitor", { email: res.data.visitor.email, name: res.data.visitor.name });
      } else {
        const res = await api.post("/auth/visitor/login", formData);
        login("visitor", { email: res.data.visitor.email, name: res.data.visitor.name });
      }
      navigate("/visitor/dashboard");
    } catch (err) {
      setError(err.response?.data?.message || "Unable to sign in");
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-white">
      <div className="mx-auto max-w-6xl px-6 py-12 sm:px-8 lg:px-12">
        <div className="grid gap-10 lg:grid-cols-[1.2fr_1fr] items-center">
          <div className="space-y-6">
            <div className="inline-flex items-center gap-3 rounded-full border border-slate-800 bg-slate-900/80 px-4 py-2 text-sm text-slate-200">
              <Building className="h-4 w-4 text-indigo-300" />
              Visitor Portal
            </div>
            <div>
              <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight text-white">
                Visitor booking made simple.
              </h1>
              <p className="mt-5 max-w-2xl text-base sm:text-lg text-slate-300 leading-8">
                Register or login to request visitor access, manage bookings, and stay updated on approvals.
              </p>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="rounded-3xl border border-slate-800 bg-slate-900/80 p-5">
                <p className="text-sm uppercase tracking-[0.28em] text-slate-400">Fast requests</p>
                <p className="mt-3 text-lg font-semibold text-white">Submit booking details quickly and securely.</p>
              </div>
              <div className="rounded-3xl border border-slate-800 bg-slate-900/80 p-5">
                <p className="text-sm uppercase tracking-[0.28em] text-slate-400">Clear status</p>
                <p className="mt-3 text-lg font-semibold text-white">Track your visitor approval progress in one place.</p>
              </div>
            </div>
          </div>

          <div className="rounded-[2rem] border border-slate-800 bg-slate-900/90 p-8 shadow-xl shadow-black/20">
            <div className="mb-6 flex items-center justify-between gap-4">
              <div>
                <h2 className="text-3xl font-semibold text-white">
                  {isSignup ? "Visitor Sign Up" : "Visitor Login"}
                </h2>
                <p className="mt-2 text-sm text-slate-400">
                  {isSignup
                    ? "Create your visitor account to request campus access and bookings."
                    : "Login to continue your visitor booking application."}
                </p>
              </div>
              <BackButton label="Back" />
            </div>

            {error && <p className="mb-4 rounded-2xl bg-rose-600/20 px-4 py-3 text-rose-200">{error}</p>}

            <form onSubmit={handleSubmit} className="space-y-5">
              {isSignup && (
                <div>
                  <label className="block text-sm font-medium text-slate-300">Full Name</label>
                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    className="mt-2 w-full rounded-3xl border border-slate-800 bg-slate-950/70 px-4 py-3 text-white outline-none transition focus:border-indigo-400 focus:ring-2 focus:ring-indigo-400/20"
                    required
                  />
                </div>
              )}
              <div>
                <label className="block text-sm font-medium text-slate-300">Email</label>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  className="mt-2 w-full rounded-3xl border border-slate-800 bg-slate-950/70 px-4 py-3 text-white outline-none transition focus:border-indigo-400 focus:ring-2 focus:ring-indigo-400/20"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-300">Password</label>
                <input
                  type="password"
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  className="mt-2 w-full rounded-3xl border border-slate-800 bg-slate-950/70 px-4 py-3 text-white outline-none transition focus:border-indigo-400 focus:ring-2 focus:ring-indigo-400/20"
                  required
                />
              </div>

              <button
                type="submit"
                className="w-full rounded-full bg-indigo-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-400"
              >
                {isSignup ? "Create account" : "Login"}
              </button>
            </form>

            <div className="mt-8 border-t border-slate-700 pt-6 text-center text-sm text-slate-400 space-y-3">
              <button
                type="button"
                onClick={() => {
                  setIsSignup((prev) => !prev);
                  setError("");
                }}
                className="text-indigo-300 hover:text-indigo-200"
              >
                {isSignup ? "Already have an account? Login" : "New here? Sign up"}
              </button>
              {!isSignup && (
                <button
                  type="button"
                  onClick={() => {
                    navigate("/visitor/forgot-password");
                  }}
                  className="block w-full text-slate-300 hover:text-white"
                >
                  Forgot password?
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default VisitorLogin;
