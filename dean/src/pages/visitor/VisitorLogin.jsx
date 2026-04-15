import React, { useState, useContext } from "react";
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
    <div className="min-h-screen bg-gray-900 flex items-center justify-center p-4">
      <div className="bg-gray-800 rounded-3xl shadow-2xl p-10 w-full max-w-3xl">
        <div className="mb-6">
          <BackButton label="Back to previous page" />
        </div>
        <div className="text-center mb-8">
          <h1 className="text-3xl md:text-4xl font-bold text-indigo-300 mb-4">
            Visitor Venue Booking Portal
          </h1>
          <p className="text-gray-300 text-base md:text-lg max-w-2xl mx-auto">
            External visitors can register, book campus venues, upload their formal letter to the Dean, and track request status.
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-2 mb-8">
          <div className="bg-gray-900 border border-gray-700 p-6 rounded-3xl shadow-lg">
            <h2 className="text-xl font-semibold text-white mb-3">Visitor Login</h2>
            <p className="text-gray-400 leading-relaxed">
              Use your email and password to sign in and continue with your venue request.
            </p>
          </div>
          <div className="bg-gray-900 border border-gray-700 p-6 rounded-3xl shadow-lg">
            <h2 className="text-xl font-semibold text-white mb-3">New Visitor?</h2>
            <p className="text-gray-400 leading-relaxed">
              Create an account to submit visitor booking requests and track approval progress.
            </p>
          </div>
        </div>

        <div className="bg-slate-950 rounded-3xl border border-slate-800 p-8 shadow-lg">
          <h2 className="text-2xl font-semibold text-white mb-5">{isSignup ? "Visitor Sign Up" : "Visitor Login"}</h2>
          {error && <p className="mb-4 rounded-xl bg-rose-600/20 px-4 py-3 text-rose-200">{error}</p>}
          <form onSubmit={handleSubmit} className="space-y-5">
            {isSignup && (
              <div>
                <label className="block text-sm font-medium text-slate-300">Full Name</label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  className="mt-2 w-full rounded-2xl border border-slate-700 bg-slate-950 px-4 py-3 text-white"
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
                className="mt-2 w-full rounded-2xl border border-slate-700 bg-slate-950 px-4 py-3 text-white"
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
                className="mt-2 w-full rounded-2xl border border-slate-700 bg-slate-950 px-4 py-3 text-white"
                required
              />
            </div>

            <button
              type="submit"
              className="w-full rounded-2xl bg-indigo-600 px-5 py-3 text-white font-semibold hover:bg-indigo-500 transition"
            >
              {isSignup ? "Create account" : "Login"}
            </button>
          </form>

          <div className="mt-6 text-center text-sm text-slate-400">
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
          </div>
        </div>
      </div>
    </div>
  );
};

export default VisitorLogin;
