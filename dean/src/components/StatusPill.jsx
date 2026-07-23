import React from "react";

// Small reusable pill to display status consistently across the app
// props: status (string), className (optional extra classes)
const StatusPill = ({ status = "", className = "" }) => {
  // Make the pill more prominent: stronger padding, min width so short labels are readable,
  // bold white text and subtle shadow/hover to match the provided design.
  const base =
    "inline-flex items-center justify-center px-4 py-1.5 rounded-full text-sm md:text-base font-semibold text-white shadow transition-colors duration-150 ease-in-out";

  // Normalize the status string so case / spacing mismatches don't cause the wrong color.
  const normalizedStatus = String(status || "").trim().toLowerCase();

  const colorClass =
    normalizedStatus === "pending" ||
    normalizedStatus === "in progress" ||
    normalizedStatus === "in-progress"
      ? "bg-gradient-to-r from-yellow-400 to-yellow-300 text-yellow-950"
      : normalizedStatus === "approved" || normalizedStatus === "resolved"
      ? "bg-gradient-to-r from-green-600 to-green-500 text-white"
      : normalizedStatus === "rescheduled"
      ? "bg-gradient-to-r from-sky-600 to-sky-500 text-white"
      : normalizedStatus === "declined" || normalizedStatus === "dismissed"
      ? "bg-gradient-to-r from-red-600 to-red-500 text-white"
      : "bg-gradient-to-r from-red-400 to-red-300 text-white";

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
