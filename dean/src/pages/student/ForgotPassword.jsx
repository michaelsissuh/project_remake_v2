import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../api/axios";
import BackButton from "../../components/BackButton";

const ForgotPassword = () => {
  const [studentId, setStudentId] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    try {
      await api.post("/auth/student/forgot-password", { studentId, newPassword });
      setSuccess(true);
      setTimeout(() => navigate("/student/login"), 2000);
    } catch (err) {
      setError(err.response?.data?.message || "Error resetting password");
    }
  };

  return (
    <div className="flex justify-center items-center min-h-screen bg-slate-950">
      <div className="bg-gray-800 p-8 rounded-lg shadow-lg w-full max-w-md">
        <div className="mb-6">
          <BackButton label="Back to previous page" />
        </div>
        <h2 className="text-2xl font-bold text-center text-indigo-300 mb-6">
          Forgot Password
        </h2>
        {!success ? (
          <form onSubmit={handleSubmit}>
            {error && <p className="text-indigo-400 mb-4">{error}</p>}
            <div className="mb-4">
              <label className="block mb-1 font-medium">Student ID</label>
              <input
                type="text"
                value={studentId}
                onChange={(e) => setStudentId(e.target.value)}
                className="form-input w-full rounded-lg px-4 py-2"
                required
              />
            </div>
            <div className="mb-6">
              <label className="block mb-1 font-medium">New Password</label>
              <input
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className="form-input w-full rounded-lg px-4 py-2"
                required
              />
            </div>
            <button
              type="submit"
              className="btn-primary w-full py-2 px-4 rounded-lg font-medium"
            >
              Reset Password
            </button>
          </form>
        ) : (
          <p className="text-green-400 text-center font-medium">
            Password reset successful! Redirecting...
          </p>
        )}
      </div>
    </div>
  );
};

export default ForgotPassword;
