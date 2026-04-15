import React, { useState, useContext } from "react";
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
    <div className="bg-gray-900 flex justify-center items-center min-h-screen">
      <div className="bg-gray-800 p-8 rounded-lg shadow-lg w-full max-w-md">
        <div className="mb-6">
          <BackButton label="Back to previous page" />
        </div>
        <h2 className="text-2xl font-bold text-center text-indigo-300 mb-6">
          {isSignup ? "Student Sign Up" : "Student Login"}
        </h2>
        {error && <p className="text-indigo-400 text-center mb-4">{error}</p>}
        <form onSubmit={handleSubmit}>
          {isSignup && (
            <div className="mb-4">
              <label className="block mb-1 font-medium text-white">Full Name</label>
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                className="form-input w-full rounded-lg px-4 py-2"
                required
              />
            </div>
          )}
          {isSignup && (
            <div className="mb-4">
              <label className="block mb-1 font-medium text-white">Email</label>
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                className="form-input w-full rounded-lg px-4 py-2"
                required
              />
            </div>
          )}
          <div className="mb-4">
            <label className="block mb-1 font-medium text-white">Student ID</label>
            <input
              type="text"
              name="studentId"
              value={formData.studentId}
              onChange={handleChange}
              className="form-input w-full rounded-lg px-4 py-2"
              required
            />
          </div>
          <div className="mb-6">
            <label className="block mb-1 font-medium text-white">Password</label>
            <input
              type="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              className="form-input w-full rounded-lg px-4 py-2"
              required
            />
          </div>
          <button
            type="submit"
            className="btn-primary w-full py-2 px-4 rounded-lg font-medium text-white"
          >
            {isSignup ? "Sign Up" : "Login"}
          </button>
        </form>

        <div className="flex justify-between mt-6 text-sm">
          <button
            onClick={() => setIsSignup(!isSignup)}
            className="text-indigo-400 hover:text-indigo-300"
          >
            {isSignup ? "Already have an account? Login" : "New here? Sign up"}
          </button>
          {!isSignup && (
            <Link
              to="/student/forgot-password"
              className="text-gray-400 hover:text-gray-300"
            >
              Forgot Password?
            </Link>
          )}
        </div>
      </div>
    </div>
  );
};

export default StudentLogin;
