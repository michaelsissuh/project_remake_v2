import React from "react";

const AccountRecoveryPanel = ({
  currentStep,
  email,
  setEmail,
  otp,
  setOtp,
  newPassword,
  setNewPassword,
  confirmPassword,
  setConfirmPassword,
  loading,
  error,
  success,
  onSendOtp,
  onVerifyOtp,
  onReset,
  title = "Account recovery",
  description = "We’ll help you regain access securely.",
  emailLabel = "Email address",
  otpLabel = "OTP code",
  newPasswordLabel = "New password",
  confirmPasswordLabel = "Confirm password",
  sendButtonLabel = "Send OTP",
  verifyButtonLabel = "Verify OTP",
  resetButtonLabel = "Reset password & sign in",
}) => {
  const renderContent = () => {
    if (currentStep === "email") {
      return (
        <form onSubmit={onSendOtp} className="space-y-3">
          <div>
            <label className="mb-2 block text-sm font-medium text-[#2d1212]">{emailLabel}</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded-2xl border border-rose-200 bg-white px-4 py-3 text-[#2d1212] outline-none transition focus:border-red-400 focus:ring-2 focus:ring-red-200"
              placeholder="Enter your registered email"
              required
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-full bg-red-700 px-5 py-3 text-sm font-semibold text-white transition hover:bg-red-800 disabled:opacity-50"
          >
            {loading ? "Sending..." : sendButtonLabel}
          </button>
        </form>
      );
    }

    if (currentStep === "otp") {
      return (
        <form onSubmit={onVerifyOtp} className="space-y-3">
          <div>
            <label className="mb-2 block text-sm font-medium text-[#2d1212]">{otpLabel}</label>
            <input
              type="text"
              value={otp}
              onChange={(e) => setOtp(e.target.value)}
              maxLength="6"
              className="w-full rounded-2xl border border-rose-200 bg-white px-4 py-3 text-[#2d1212] outline-none transition focus:border-red-400 focus:ring-2 focus:ring-red-200"
              placeholder="Enter the 6-digit code"
              required
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-full bg-red-700 px-5 py-3 text-sm font-semibold text-white transition hover:bg-red-800 disabled:opacity-50"
          >
            {loading ? "Verifying..." : verifyButtonLabel}
          </button>
        </form>
      );
    }

    return (
      <form onSubmit={onReset} className="space-y-3">
        <div>
          <label className="mb-2 block text-sm font-medium text-[#2d1212]">{newPasswordLabel}</label>
          <input
            type="password"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            className="w-full rounded-2xl border border-rose-200 bg-white px-4 py-3 text-[#2d1212] outline-none transition focus:border-red-400 focus:ring-2 focus:ring-red-200"
            placeholder="Enter a new password"
            required
          />
        </div>

        <div>
          <label className="mb-2 block text-sm font-medium text-[#2d1212]">{confirmPasswordLabel}</label>
          <input
            type="password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            className="w-full rounded-2xl border border-rose-200 bg-white px-4 py-3 text-[#2d1212] outline-none transition focus:border-red-400 focus:ring-2 focus:ring-red-200"
            placeholder="Confirm your new password"
            required
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-full bg-red-700 px-5 py-3 text-sm font-semibold text-white transition hover:bg-red-800 disabled:opacity-50"
        >
          {loading ? "Processing..." : resetButtonLabel}
        </button>
      </form>
    );
  };

  return (
    <div className="rounded-[1.5rem] border border-rose-200 bg-white/95 p-4 shadow-sm shadow-rose-100">
      <div className="mb-4 flex items-start justify-between gap-3">
        <div>
          <p className="font-semibold text-[#2d1212]">{title}</p>
          <p className="mt-1 text-sm text-[#6f4b4b]">{description}</p>
        </div>
        <span className="rounded-full border border-red-200 bg-rose-50 px-2.5 py-1 text-[10px] font-medium uppercase tracking-[0.24em] text-red-700">
          Secure
        </span>
      </div>
      {error && <p className="mb-4 rounded-2xl bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}
      {success && <p className="mb-4 rounded-2xl bg-emerald-50 px-3 py-2 text-sm text-emerald-700">{success}</p>}
      {renderContent()}
    </div>
  );
};

export default AccountRecoveryPanel;
