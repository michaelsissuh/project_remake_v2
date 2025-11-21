import React from "react";

// Small reusable pill to display status consistently across the app
// props: status (string), className (optional extra classes)
const StatusPill = ({ status = "", className = "" }) => {
  // Make the pill more prominent: stronger padding, min width so short labels are readable,
  // bold white text and subtle shadow/hover to match the provided design.
  const base =
    "inline-flex items-center justify-center px-4 py-1.5 rounded-full text-sm md:text-base font-semibold text-white shadow transition-colors duration-150 ease-in-out";

  // Use gradients for nicer color appearance (Tailwind arbitrary utilities allowed in this project)
  const colorClass =
    status === "Pending"
      ? "bg-gradient-to-r from-yellow-600 to-yellow-500"
      : status === "Resolved"
      ? "bg-gradient-to-r from-green-600 to-green-500"
      : "bg-gradient-to-r from-red-600 to-red-500";

  // Ensure the pill has a minimum width so short values (or icons) still look like a pill
  const minWidthClass = "min-w-[90px] text-center";

  // If status is empty/blank, show a sensible default so the pill isn't empty —
  // treat missing status as 'Dismissed' to match expected visuals from the admin UI.
  const displayText = status && String(status).trim() ? status : "Dismissed";

  return (
    <span className={`${base} ${colorClass} ${minWidthClass} ${className}`}>{displayText}</span>
  );
};

export default StatusPill;
