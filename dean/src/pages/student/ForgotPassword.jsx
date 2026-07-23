import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../api/axios";
import BackButton from "../../components/BackButton";

const ForgotPassword = () => {
  const [step, setStep] = useState(1); // 1: Request OTP, 2: Reset Password
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleRequestOTP = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      await api.post("/auth/student/forgot-password", { email });
      setStep(2);
    } catch (err) {
      setError(err.response?.data?.message || "Error sending OTP");
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    setError("");

    if (newPassword !== confirmPassword) {
      setError("Passwords do not match");
      return;
    }

    if (newPassword.length < 6) {
      setError("Password must be at least 6 characters long");
      return;
    }

    setLoading(true);

    try {
      await api.post("/auth/student/reset-password", {
        email,
        otp,
        newPassword,
        confirmPassword,
      });
      setSuccess(true);
      setTimeout(() => navigate("/student/login"), 3000);
    } catch (err) {
      setError(err.response?.data?.message || "Error resetting password");
    } finally {
      setLoading(false);
    }
  };

  const handleBackToStep1 = () => {
    setStep(1);
    setOtp("");
    setNewPassword("");
    setConfirmPassword("");
    setError("");
  };

  return (
    <div className="flex justify-center items-center min-h-screen bg-slate-950">
      <div className="bg-gray-800 p-8 rounded-lg shadow-lg w-full max-w-md">
        <div className="mb-6">
          <BackButton label="Back to login" />
        </div>

        <h2 className="text-2xl font-bold text-center text-indigo-300 mb-6">
          {step === 1 ? "Forgot Password" : "Reset Password"}
        </h2>

        {!success ? (
          <>
            {/* Step Indicator */}
            <div className="flex justify-center mb-6">
              <div className="flex items-center">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
                  step >= 1 ? 'bg-indigo-600 text-white' : 'bg-gray-600 text-gray-400'
                }`}>
                  1
                </div>
                <div className={`w-8 h-1 mx-2 ${
                  step >= 2 ? 'bg-indigo-600' : 'bg-gray-600'
                }`}></div>
                <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
                  step >= 2 ? 'bg-indigo-600 text-white' : 'bg-gray-600 text-gray-400'
                }`}>
                  2
                </div>
              </div>
            </div>

            {step === 1 ? (
              /* Step 1: Request OTP */
              <form onSubmit={handleRequestOTP}>
                {error && <p className="rounded-2xl bg-red-500/10 px-4 py-3 text-sm text-red-200 mb-6 text-center">{error}</p>}
                <div className="mb-4">
                  <label className="block mb-2 text-sm font-medium text-slate-200">
                    Email Address
                  </label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full rounded-3xl border border-slate-800 bg-slate-950/70 px-4 py-3 text-white outline-none transition focus:border-indigo-400 focus:ring-2 focus:ring-indigo-400/20 placeholder-gray-400"
                    placeholder="Enter your registered email"
                    required
                  />
                </div>
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full rounded-full bg-indigo-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-400 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {loading ? "Sending OTP..." : "Send OTP"}
                </button>
              </form>
            ) : (
              /* Step 2: Reset Password */
              <form onSubmit={handleResetPassword}>
                {error && <p className="rounded-2xl bg-red-500/10 px-4 py-3 text-sm text-red-200 mb-6 text-center">{error}</p>}

                <div className="mb-4">
                  <label className="block mb-2 text-sm font-medium text-slate-200">
                    Email Address
                  </label>
                  <input
                    type="email"
                    value={email}
                    readOnly
                    className="w-full rounded-3xl border border-slate-600 bg-slate-600/70 px-4 py-3 text-gray-300 cursor-not-allowed outline-none"
                  />
                </div>

                <div className="mb-4">
                  <label className="block mb-2 text-sm font-medium text-slate-200">
                    OTP Code
                  </label>
                  <input
                    type="text"
                    value={otp}
                    onChange={(e) => setOtp(e.target.value)}
                    className="w-full rounded-3xl border border-slate-800 bg-slate-950/70 px-4 py-3 text-white outline-none transition focus:border-indigo-400 focus:ring-2 focus:ring-indigo-400/20 placeholder-gray-400"
                    placeholder="Enter 6-digit OTP"
                    maxLength="6"
                    required
                  />
                </div>

                <div className="mb-4">
                  <label className="block mb-2 text-sm font-medium text-slate-200">
                    New Password
                  </label>
                  <input
                    type="password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    className="w-full rounded-3xl border border-slate-800 bg-slate-950/70 px-4 py-3 text-white outline-none transition focus:border-indigo-400 focus:ring-2 focus:ring-indigo-400/20 placeholder-gray-400"
                    placeholder="Enter new password"
                    required
                  />
                </div>

                <div className="mb-6">
                  <label className="block mb-2 text-sm font-medium text-slate-200">
                    Confirm New Password
                  </label>
                  <input
                    type="password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className="w-full rounded-3xl border border-slate-800 bg-slate-950/70 px-4 py-3 text-white outline-none transition focus:border-indigo-400 focus:ring-2 focus:ring-indigo-400/20 placeholder-gray-400"
                    placeholder="Confirm new password"
                    required
                  />
                </div>

                <div className="flex gap-3">
                  <button
                    type="button"
                    onClick={handleBackToStep1}
                    className="flex-1 rounded-full border border-slate-600 px-5 py-3 text-sm font-semibold text-slate-300 transition hover:bg-slate-700 focus:outline-none focus:ring-2 focus:ring-slate-400"
                  >
                    Back
                  </button>
                  <button
                    type="submit"
                    disabled={loading}
                    className="flex-1 rounded-full bg-indigo-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-400 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {loading ? "Resetting..." : "Reset Password"}
                  </button>
                </div>
              </form>
            )}
          </>
        ) : (
          <div className="text-center">
            <div className="text-green-400 mb-4">
              <svg className="w-16 h-16 mx-auto mb-4" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
              </svg>
            </div>
            <p className="text-green-400 text-center font-medium mb-4">
              Password reset successful!
            </p>
            <p className="text-gray-400 text-sm">
              Redirecting to login page...
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default ForgotPassword;
