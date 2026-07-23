import React, { useState, useContext } from "react";
import { Building } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { AuthContext } from "../../context/AuthContext";
import api from "../../api/axios";
import BackButton from "../../components/BackButton";
import AccountRecoveryPanel from "../../components/AccountRecoveryPanel";

const VisitorLogin = () => {
  const { login } = useContext(AuthContext);
  const navigate = useNavigate();
  const [isSignup, setIsSignup] = useState(false);
  const [formData, setFormData] = useState({ name: "", email: "", password: "" });
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [recoveryMode, setRecoveryMode] = useState(false);
  const [recoveryEmail, setRecoveryEmail] = useState("");
  const [recoveryStep, setRecoveryStep] = useState("email");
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
      const normalizedEmail = recoveryEmail.trim().toLowerCase();
      await api.post("/auth/visitor/forgot-password", { email: normalizedEmail });
      setSuccess("OTP sent to your email");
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
      const normalizedEmail = recoveryEmail.trim().toLowerCase();
      await api.post("/auth/verify-otp", {
        email: normalizedEmail,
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

    const normalizedEmail = recoveryEmail.trim().toLowerCase();

    if (!normalizedEmail) {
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
      await api.post("/auth/visitor/reset-password", {
        email: normalizedEmail,
        otp,
        newPassword,
        confirmPassword,
      });

      setSuccess("");
      setRecoveryMode(false);
      setRecoveryStep("email");
      setOtp("");
      setNewPassword("");
      setConfirmPassword("");
      setFormData((prev) => ({ ...prev, password: "" }));
      setTimeout(() => {
        navigate("/visitor/login", { replace: true });
      }, 900);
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
        const res = await api.post("/auth/visitor/signup", formData);
        login("visitor", { email: res.data.visitor.email, name: res.data.visitor.name });
        navigate("/visitor/dashboard");
      } else {
        const res = await api.post("/auth/visitor/login", {
          ...formData,
          email: formData.email.trim().toLowerCase(),
        });
        setRecoveryMode(false);
        login("visitor", { email: res.data.visitor.email, name: res.data.visitor.name });
        navigate("/visitor/dashboard");
      }
    } catch (err) {
      const message = err.response?.data?.message || "Unable to sign in";
      const warning = err.response?.data?.warning;
      setError(warning || message);
      if (!isSignup && err.response?.data?.requiresRecovery) {
        setRecoveryMode(true);
        setRecoveryEmail(formData.email.trim().toLowerCase());
        setRecoveryStep("email");
        setOtp("");
        setNewPassword("");
        setConfirmPassword("");
      }
    }
  };

  return (
    <div className="min-h-screen bg-transparent text-[#2d1212]">
      <div className="mx-auto max-w-6xl px-6 py-12 sm:px-8 lg:px-12">
        <div className="grid gap-10 lg:grid-cols-[1.2fr_1fr] items-center">
          <div className="space-y-6">
            <div className="inline-flex items-center gap-3 rounded-full border border-red-200 bg-rose-50 px-4 py-2 text-sm text-red-700">
              <Building className="h-4 w-4 text-red-700" />
              Visitor Portal
            </div>
            <div>
              <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight text-[#2d1212]">
                Visitor booking made simple.
              </h1>
              <p className="mt-5 max-w-2xl text-base sm:text-lg text-[#6f4b4b] leading-8">
                Register or login to request visitor access, manage bookings, and stay updated on approvals.
              </p>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="rounded-3xl border border-rose-200 bg-white/90 p-5 shadow-[0_12px_30px_rgba(136,17,31,0.08)]">
                <p className="text-sm uppercase tracking-[0.28em] text-red-700">Fast requests</p>
                <p className="mt-3 text-lg font-semibold text-[#2d1212]">Submit booking details quickly and securely.</p>
              </div>
              <div className="rounded-3xl border border-rose-200 bg-white/90 p-5 shadow-[0_12px_30px_rgba(136,17,31,0.08)]">
                <p className="text-sm uppercase tracking-[0.28em] text-red-700">Clear status</p>
                <p className="mt-3 text-lg font-semibold text-[#2d1212]">Track your visitor approval progress in one place.</p>
              </div>
            </div>
          </div>

          <div className="rounded-[2rem] border border-rose-200 bg-white/95 p-8 shadow-[0_18px_45px_rgba(136,17,31,0.14)]">
            <div className="mb-6 flex items-center justify-between gap-4">
              <div>
                <h2 className="text-3xl font-semibold text-[#2d1212]">
                  {isSignup ? "Visitor Sign Up" : "Visitor Login"}
                </h2>
                <p className="mt-2 text-sm text-[#6f4b4b]">
                  {isSignup
                    ? "Create your visitor account to request campus access and bookings."
                    : "Login to continue your visitor booking application."}
                </p>
              </div>
              <BackButton label="Back" />
            </div>

            {!isSignup && !recoveryMode && error && <p className="mb-4 rounded-2xl bg-red-50 px-4 py-3 text-red-700">{error}</p>}
            {!isSignup && !recoveryMode && success && <p className="mb-4 rounded-2xl bg-emerald-50 px-4 py-3 text-emerald-700">{success}</p>}

            {!isSignup && recoveryMode ? (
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
                otpLabel="OTP code"
                newPasswordLabel="New password"
                confirmPasswordLabel="Confirm password"
                sendButtonLabel="Send code"
                verifyButtonLabel="Verify code"
                resetButtonLabel="Set new password"
              />
            ) : (
              <form onSubmit={handleSubmit} className="space-y-5">
                {isSignup && (
                  <div>
                    <label className="block text-sm font-medium text-[#2d1212]">Full Name</label>
                    <input
                      type="text"
                      name="name"
                      value={formData.name}
                      onChange={handleChange}
                      className="mt-2 w-full rounded-3xl border border-rose-200 bg-white px-4 py-3 text-[#2d1212] outline-none transition focus:border-red-400 focus:ring-2 focus:ring-red-200"
                      required
                    />
                  </div>
                )}
                <div>
                  <label className="block text-sm font-medium text-[#2d1212]">Email</label>
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    className="mt-2 w-full rounded-3xl border border-rose-200 bg-white px-4 py-3 text-[#2d1212] outline-none transition focus:border-red-400 focus:ring-2 focus:ring-red-200"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-[#2d1212]">Password</label>
                  <input
                    type="password"
                    name="password"
                    value={formData.password}
                    onChange={handleChange}
                    className="mt-2 w-full rounded-3xl border border-rose-200 bg-white px-4 py-3 text-[#2d1212] outline-none transition focus:border-red-400 focus:ring-2 focus:ring-red-200"
                    required
                  />
                </div>

                <button
                  type="submit"
                  className="w-full rounded-full bg-red-700 px-5 py-3 text-sm font-semibold text-white transition hover:bg-red-800 focus:outline-none focus:ring-2 focus:ring-red-300"
                >
                  {isSignup ? "Create account" : "Login"}
                </button>
              </form>
            )}

            <div className="mt-8 border-t border-slate-700 pt-6 text-center text-sm text-slate-400 space-y-3">
              {!recoveryMode && (
                <>
                  <button
                    type="button"
                    onClick={() => {
                      setIsSignup((prev) => !prev);
                      setError("");
                      setRecoveryMode(false);
                      setRecoveryStep(1);
                      setOtp("");
                      setOtpVerified(false);
                      setNewPassword("");
                      setConfirmPassword("");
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
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default VisitorLogin;
