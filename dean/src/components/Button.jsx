import React from "react";

// Reusable Button component to centralize styles for student/admin sides.
// Props:
// - variant: primary | secondary | danger | ghost
// - size: sm | md
// - className: additional classes
// - ...rest: any other button props (onClick, type, etc.)

const VARIANT_CLASSES = {
  primary: "bg-indigo-600 hover:bg-indigo-500 text-white",
  secondary: "bg-gray-700 hover:bg-gray-600 text-white",
  danger: "bg-red-600 hover:bg-red-500 text-white",
  success: "bg-green-600 hover:bg-green-500 text-white",
  warn: "bg-yellow-400 hover:bg-yellow-300 text-black",
  ghost: "bg-transparent hover:bg-gray-700 text-white",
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
