import React from "react";

// Reusable Button component to centralize styles for student/admin sides.
// Props:
// - variant: primary | secondary | danger | ghost
// - size: sm | md
// - className: additional classes
// - ...rest: any other button props (onClick, type, etc.)

const VARIANT_CLASSES = {
  primary: "bg-red-700 hover:bg-red-800 text-white",
  secondary: "bg-white hover:bg-rose-50 text-red-700 border border-red-200",
  danger: "bg-red-700 hover:bg-red-800 text-white",
  success: "bg-emerald-600 hover:bg-emerald-700 text-white",
  warn: "bg-amber-600 hover:bg-amber-500 text-white",
  info: "bg-sky-600 hover:bg-sky-700 text-white",
  ghost: "bg-transparent hover:bg-rose-100 text-red-700",
};

const SIZE_CLASSES = {
  sm: "px-3 py-1 text-sm",
  md: "px-5 py-2 text-base",
  lg: "px-6 py-3 text-lg",
};

const Button = ({ variant = "primary", size = "md", className = "", children, ...rest }) => {
  const v = VARIANT_CLASSES[variant] || VARIANT_CLASSES.primary;
  const s = SIZE_CLASSES[size] || SIZE_CLASSES.md;
  // Use pill-shaped buttons and a subtle shadow for more prominence
  const base = "rounded-full font-medium inline-flex items-center justify-center gap-2 transition shadow-sm";

  return (
    <button className={`${base} ${v} ${s} ${className}`} {...rest}>
      {children}
    </button>
  );
};

export default Button;
