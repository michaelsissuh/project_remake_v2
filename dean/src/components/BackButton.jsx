import React from "react";
import { useNavigate } from "react-router-dom";

const BackButton = ({ label = "Go back", className = "" }) => {
  const navigate = useNavigate();

  return (
    <button
      type="button"
      onClick={() => navigate(-1)}
      className={`inline-flex items-center gap-2 rounded-full bg-slate-800 px-4 py-2 text-sm font-medium text-white transition hover:bg-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-400 ${className}`}
    >
      <i className="fas fa-arrow-left" />
      {label}
    </button>
  );
};

export default BackButton;
