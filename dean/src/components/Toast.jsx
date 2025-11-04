import React, { useEffect } from "react";

const CheckIcon = ({ className = "w-6 h-6" }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M5 13l4 4L19 7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const XIcon = ({ className = "w-6 h-6" }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M18 6L6 18M6 6l12 12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const Toast = ({ message = "", type = "success", onClose = () => {}, duration = 5000 }) => {
  useEffect(() => {
    if (!message) return;
    const t = setTimeout(() => {
      onClose();
    }, duration);
    return () => clearTimeout(t);
  }, [message, onClose, duration]);

  if (!message) return null;

  const bg = type === "error" ? "bg-red-600" : "bg-green-600";
  const icon = type === "error" ? <XIcon className="w-6 h-6 text-white" /> : <CheckIcon className="w-6 h-6 text-white" />;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed top-6 left-1/2 transform -translate-x-1/2 z-50 w-[90%] max-w-2xl"
    >
      <div
        className={`mx-auto ${bg} rounded-lg shadow-xl px-5 py-4 flex items-center gap-4 border-2 border-white/10 text-white transition-transform duration-200`}
      >
        <div className="flex-shrink-0">{icon}</div>
        <div className="flex-1 text-center text-lg font-medium">{message}</div>
        <button
          onClick={onClose}
          className="ml-2 text-white/90 hover:text-white font-semibold text-lg"
          aria-label="Close notification"
        >
          ×
        </button>
      </div>
    </div>
  );
};

export default Toast;
