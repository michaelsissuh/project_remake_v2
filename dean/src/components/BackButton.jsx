import React from "react";
import { useNavigate } from "react-router-dom";

const BackButton = ({ label = "Go back", className = "" }) => {
  const navigate = useNavigate();

  return (
    <button
      type="button"
      onClick={() => navigate(-1)}
      className={`inline-flex items-center gap-2 rounded-full border border-rose-200 bg-white px-4 py-2 text-sm font-medium text-red-700 shadow-sm transition hover:bg-rose-50 focus:outline-none focus:ring-2 focus:ring-red-200 ${className}`}
    >
      <i className="fas fa-arrow-left" />
      {label}
    </button>
  );
};

export default BackButton;
