import React, { useState, useContext } from "react";
import { GraduationCap } from "lucide-react";
import { useNavigate, Link } from "react-router-dom";
import { AuthContext } from "../../context/AuthContext";
import api from "../../api/axios";
import BackButton from "../../components/BackButton";

const StudentLogin = () => {
  const { login } = useContext(AuthContext);
  const navigate = useNavigate();

  const [formData, setFormData] = useState({ name: "", email: "", studentId: "", password: "" });
  const [isSignup, setIsSignup] = useState(false);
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
        const res = await api.post("/auth/student/signup", formData);
        login("student", { studentId: res.data.studentId });
        navigate("/student/home");
      } else {
        const res = await api.post("/auth/student/login", formData);
        login("student", { studentId: res.data.studentId });
        navigate("/student/home");
      }
    } catch (err) {
      setError(err.response?.data?.message || "Server error");
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-white">
      <div className="mx-auto max-w-6xl px-6 py-12 sm:px-8 lg:px-12">
        <div className="grid gap-10 lg:grid-cols-[1.4fr_1fr] items-center">
          <div className="space-y-6">
            <div className="inline-flex items-center gap-3 rounded-full border border-indigo-300/20 bg-indigo-500/10 px-4 py-2 text-sm text-indigo-200">
              <GraduationCap className="h-4 w-4" />
              Student Portal Access
            </div>
            <div>
              <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight text-white">
                Welcome back, student.
              </h1>
              <p className="mt-5 max-w-2xl text-base sm:text-lg text-slate-300 leading-8">
                Login or sign up to access appointments, complaints, and direct communication with the dean.
              </p>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="rounded-3xl border border-slate-800 bg-slate-900/80 p-5">
                <p className="text-sm uppercase tracking-[0.28em] text-slate-400">Quick access</p>
                <p className="mt-3 text-lg font-semibold text-white">Campus services, bookings, and support</p>
              </div>
              <div className="rounded-3xl border border-slate-800 bg-slate-900/80 p-5">
                <p className="text-sm uppercase tracking-[0.28em] text-slate-400">Secure login</p>
                <p className="mt-3 text-lg font-semibold text-white">Student credentials kept safe with every session</p>
              </div>
            </div>
          </div>

          <div className="rounded-[2rem] border border-slate-800 bg-slate-900/90 p-8 shadow-xl shadow-black/20">
            <div className="mb-6 flex items-center justify-between gap-4">
              <div>
                <h2 className="text-3xl font-semibold text-white">
                  {isSignup ? "Create account" : "Student login"}
                </h2>
                <p className="mt-2 text-sm text-slate-400">
                  {isSignup
                    ? "Register to join the student portal and manage campus requests."
                    : "Enter your student ID and password to continue."}
                </p>
              </div>
              <BackButton label="Back" />
            </div>

            {error && <p className="rounded-2xl bg-red-500/10 px-4 py-3 text-sm text-red-200 mb-6">{error}</p>}

            <form onSubmit={handleSubmit} className="space-y-5">
              {isSignup && (
                <div>
                  <label className="block mb-2 text-sm font-medium text-slate-200">Full Name</label>
                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    className="w-full rounded-3xl border border-slate-800 bg-slate-950/70 px-4 py-3 text-white outline-none transition focus:border-indigo-400 focus:ring-2 focus:ring-indigo-400/20"
                    required
                  />
                </div>
              )}

              {isSignup && (
                <div>
                  <label className="block mb-2 text-sm font-medium text-slate-200">Email</label>
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    className="w-full rounded-3xl border border-slate-800 bg-slate-950/70 px-4 py-3 text-white outline-none transition focus:border-indigo-400 focus:ring-2 focus:ring-indigo-400/20"
                    required
                  />
                </div>
              )}

              <div>
                <label className="block mb-2 text-sm font-medium text-slate-200">Student ID</label>
                <input
                  type="text"
                  name="studentId"
                  value={formData.studentId}
                  onChange={handleChange}
                  className="w-full rounded-3xl border border-slate-800 bg-slate-950/70 px-4 py-3 text-white outline-none transition focus:border-indigo-400 focus:ring-2 focus:ring-indigo-400/20"
                  required
                />
              </div>

              <div>
                <label className="block mb-2 text-sm font-medium text-slate-200">Password</label>
                <input
                  type="password"
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  className="w-full rounded-3xl border border-slate-800 bg-slate-950/70 px-4 py-3 text-white outline-none transition focus:border-indigo-400 focus:ring-2 focus:ring-indigo-400/20"
                  required
                />
              </div>

              <button
                type="submit"
                className="w-full rounded-full bg-indigo-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-400"
              >
                {isSignup ? "Sign up" : "Login"}
              </button>
            </form>

            <div className="mt-6 flex flex-col gap-3 text-sm text-center sm:flex-row sm:justify-between sm:text-left">
              <button
                type="button"
                onClick={() => setIsSignup(!isSignup)}
                className="text-indigo-300 hover:text-indigo-100"
              >
                {isSignup ? "Already have an account? Login" : "New here? Sign up"}
              </button>
              {!isSignup && (
                <Link
                  to="/student/forgot-password"
                  className="text-slate-400 hover:text-slate-200"
                >
                  Forgot Password?
                </Link>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default StudentLogin;
