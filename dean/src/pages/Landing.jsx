import React from "react";
import { useNavigate } from "react-router-dom";

const Landing = () => {
  const navigate = useNavigate();

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gray-900 text-white">
      <div className="text-center mb-12">
        <h1 className="text-4xl font-bold text-indigo-300 mb-4">
          Welcome to the Dean of Students Portal
        </h1>
        <p className="text-lg text-gray-300">
          Choose your login to get started
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Student Button */}
        <button
          onClick={() => navigate("/student/login")}
          className="px-10 py-6 bg-gray-800 rounded-2xl shadow-lg hover:bg-gray-700 text-indigo-300 transition text-xl font-semibold"
        >
          Student Login
        </button>

        {/* Admin Button */}
        <button
          onClick={() => navigate("/admin/login")}
          className="px-10 py-6 bg-gray-800 rounded-2xl shadow-lg hover:bg-gray-700 text-indigo-300 transition text-xl font-semibold"
        >
          Admin Login
        </button>
      </div>
    </div>
  );
};

export default Landing;
