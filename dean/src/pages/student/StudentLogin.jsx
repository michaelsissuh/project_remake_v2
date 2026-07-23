import React, { useState, useContext } from "react";
import { GraduationCap } from "lucide-react";
import { useNavigate, Link } from "react-router-dom";
import { AuthContext } from "../../context/AuthContext";
import api from "../../api/axios";
import BackButton from "../../components/BackButton";
import AccountRecoveryPanel from "../../components/AccountRecoveryPanel";

const StudentLogin = () => {
  const { login } = useContext(AuthContext);
  const navigate = useNavigate();

  const [formData, setFormData] = useState({ name: "", email: "", studentId: "", password: "" });
  const [isSignup, setIsSignup] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [recoveryMode, setRecoveryMode] = useState(false);
  const [recoveryStep, setRecoveryStep] = useState("email");
  const [recoveryEmail, setRecoveryEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [recoveryLoading, setRecoveryLoading] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleRecoveryRequest = async (e) => {
    if (e) e.preventDefault();
    setError("");
    setSuccess("");
    setRecoveryLoading(true);

    try {
      const res = await api.post("/auth/student/forgot-password", {
        email: recoveryEmail.trim(),
        studentId: formData.studentId,
      });
      setSuccess(res.data.message || "OTP sent to your email");
      setRecoveryStep("otp");
    } catch (err) {
      setError(err.response?.data?.message || "Unable to send recovery OTP");
    } finally {
      setRecoveryLoading(false);
    }
  };

  const handleVerifyRecoveryOTP = async (e) => {
    if (e) e.preventDefault();
    setError("");
    setSuccess("");
    setRecoveryLoading(true);

    try {
      await api.post("/auth/verify-otp", {
        email: recoveryEmail.trim(),
        otp,
      });
      setSuccess("OTP verified. Enter your new password.");
      setRecoveryStep("reset");
    } catch (err) {
      setError(err.response?.data?.message || "Unable to verify OTP");
    } finally {
      setRecoveryLoading(false);
    }
  };

  const handleRecoveryReset = async (e) => {
    if (e) e.preventDefault();
    setError("");
    setSuccess("");

    if (!recoveryEmail.trim()) {
      setError("Please enter your email address first");
      return;
    }

    if (newPassword !== confirmPassword) {
      setError("Passwords do not match");
      return;
    }

    if (newPassword.length < 6) {
      setError("Password must be at least 6 characters long");
      return;
    }

    setRecoveryLoading(true);

    try {
      const res = await api.post("/auth/student/reset-password", {
        email: recoveryEmail.trim(),
        otp,
        newPassword,
        confirmPassword,
        studentId: formData.studentId,
      });
      setSuccess("");
      setRecoveryMode(false);
      setRecoveryStep("email");
      setOtp("");
      setNewPassword("");
      setConfirmPassword("");
      setFormData((prev) => ({ ...prev, password: "" }));
      setTimeout(() => {
        navigate("/student/login", { replace: true });
      }, 900);
      if (res.data.studentId) {
        login("student", { studentId: res.data.studentId });
      }
    } catch (err) {
      setError(err.response?.data?.message || "Unable to reset password");
    } finally {
      setRecoveryLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (recoveryMode) {
      if (recoveryStep === "email") {
        await handleRecoveryRequest(e);
      } else if (recoveryStep === "otp") {
        await handleVerifyRecoveryOTP(e);
      } else {
        await handleRecoveryReset(e);
      }
      return;
    }

    try {
      if (isSignup) {
        const res = await api.post("/auth/student/signup", formData);
        login("student", { studentId: res.data.studentId });
        navigate("/student/home");
      } else {
        const res = await api.post("/auth/student/login", formData);
        if (res.data.requiresRecovery) {
          setRecoveryMode(true);
          setRecoveryEmail(formData.email.trim().toLowerCase());
          setRecoveryStep("email");
          setOtp("");
          setNewPassword("");
          setConfirmPassword("");
          setError(res.data.message || "Account locked. Complete recovery below.");
          return;
        }
        login("student", { studentId: res.data.studentId });
        navigate("/student/home");
      }
    } catch (err) {
      if (err.response?.status === 403 && err.response?.data?.requiresRecovery) {
        setRecoveryMode(true);
        setRecoveryEmail(formData.email.trim().toLowerCase());
        setRecoveryStep("email");
        setOtp("");
        setNewPassword("");
        setConfirmPassword("");
        setError(err.response?.data?.message || "Account locked. Complete recovery below.");
        return;
      }

      const message = err.response?.data?.warning || err.response?.data?.message || "Server error";
      setError(message);
    }
  };

  return (
    <div className="min-h-screen bg-transparent text-[#2d1212]">
      <div className="mx-auto max-w-6xl px-6 py-12 sm:px-8 lg:px-12">
        <div className="grid gap-10 lg:grid-cols-[1.4fr_1fr] items-center">
          <div className="space-y-6">
            <div className="inline-flex items-center gap-3 rounded-full border border-red-200 bg-rose-50 px-4 py-2 text-sm text-red-700">
              <GraduationCap className="h-4 w-4" />
              Student Portal Access
            </div>
            <div>
              <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight text-[#2d1212]">
                Welcome back, student.
              </h1>
              <p className="mt-5 max-w-2xl text-base sm:text-lg text-[#6f4b4b] leading-8">
                Login or sign up to access appointments, complaints, and direct communication with the dean.
              </p>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="rounded-3xl border border-rose-200 bg-white/90 p-5 shadow-[0_12px_30px_rgba(136,17,31,0.08)]">
                <p className="text-sm uppercase tracking-[0.28em] text-red-700">Quick access</p>
                <p className="mt-3 text-lg font-semibold text-[#2d1212]">Campus services, bookings, and support</p>
              </div>
              <div className="rounded-3xl border border-rose-200 bg-white/90 p-5 shadow-[0_12px_30px_rgba(136,17,31,0.08)]">
                <p className="text-sm uppercase tracking-[0.28em] text-red-700">Secure login</p>
                <p className="mt-3 text-lg font-semibold text-[#2d1212]">Student credentials kept safe with every session</p>
              </div>
            </div>
          </div>

          <div className="rounded-[2rem] border border-rose-200 bg-white/95 p-8 shadow-[0_18px_45px_rgba(136,17,31,0.14)]">
            <div className="mb-6 flex items-center justify-between gap-4">
              <div>
                <h2 className="text-3xl font-semibold text-[#2d1212]">
                  {isSignup ? "Create account" : "Student login"}
                </h2>
                <p className="mt-2 text-sm text-[#6f4b4b]">
                  {isSignup
                    ? "Register to join the student portal and manage campus requests."
                    : "Enter your student ID and password to continue."}
                </p>
              </div>
              <BackButton label="Back" />
            </div>

            {!recoveryMode && error && <p className="rounded-2xl bg-red-50 px-4 py-3 text-sm text-red-700 mb-6">{error}</p>}
            {!recoveryMode && success && <p className="rounded-2xl bg-emerald-50 px-4 py-3 text-sm text-emerald-700 mb-6">{success}</p>}

            {recoveryMode ? (
              <div className="space-y-4">
                <AccountRecoveryPanel
                  currentStep={recoveryStep}
                  email={recoveryEmail}
                  setEmail={setRecoveryEmail}
                  otp={otp}
                  setOtp={setOtp}
                  newPassword={newPassword}
                  setNewPassword={setNewPassword}
                  confirmPassword={confirmPassword}
                  setConfirmPassword={setConfirmPassword}
                  loading={recoveryLoading}
                  error={error}
                  success={success}
                  onSendOtp={handleRecoveryRequest}
                  onVerifyOtp={handleVerifyRecoveryOTP}
                  onReset={handleRecoveryReset}
                  title="Recover account"
                  description="Use your email to get a one-time code and set a new password."
                  emailLabel="Email linked to this account"
                  sendButtonLabel="Send code"
                  verifyButtonLabel="Verify code"
                  resetButtonLabel="Set new password"
                />
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-5">
                {isSignup && (
                  <div>
                    <label className="block mb-2 text-sm font-medium text-[#2d1212]">Full Name</label>
                    <input
                      type="text"
                      name="name"
                      value={formData.name}
                      onChange={handleChange}
                      className="w-full rounded-3xl border border-rose-200 bg-white px-4 py-3 text-[#2d1212] outline-none transition focus:border-red-400 focus:ring-2 focus:ring-red-200"
                      required
                    />
                  </div>
                )}

                {isSignup && (
                  <div>
                    <label className="block mb-2 text-sm font-medium text-[#2d1212]">Email</label>
                    <input
                      type="email"
                      name="email"
                      value={formData.email}
                      onChange={handleChange}
                      className="w-full rounded-3xl border border-rose-200 bg-white px-4 py-3 text-[#2d1212] outline-none transition focus:border-red-400 focus:ring-2 focus:ring-red-200"
                      required
                    />
                  </div>
                )}

                <div>
                  <label className="block mb-2 text-sm font-medium text-[#2d1212]">Student ID</label>
                  <input
                    type="text"
                    name="studentId"
                    value={formData.studentId}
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
                  {isSignup ? "Sign up" : "Login"}
                </button>
              </form>
            )}

            <div className="mt-6 flex flex-col gap-3 text-sm text-center sm:flex-row sm:justify-between sm:text-left">
              <button
                type="button"
                onClick={() => {
                  setIsSignup(!isSignup);
                  setRecoveryMode(false);
                  setRecoveryStep("email");
                  setRecoveryEmail("");
                  setOtp("");
                  setNewPassword("");
                  setConfirmPassword("");
                  setError("");
                  setSuccess("");
                }}
                className="text-red-700 hover:text-red-800"
              >
                {isSignup ? "Already have an account? Login" : "New here? Sign up"}
              </button>
              {!isSignup && !recoveryMode && (
                <Link
                  to="/student/forgot-password"
                  className="text-[#6f4b4b] hover:text-red-700"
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
