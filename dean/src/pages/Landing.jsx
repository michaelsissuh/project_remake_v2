import React from "react";
import { useNavigate } from "react-router-dom";

const Landing = () => {
  const navigate = useNavigate();

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-red-400 text-black">
      <div className="text-center mb-12">
        <h1 className="text-4xl font-bold text-black mb-4">
          Welcome to the Dean of Students Portal
        </h1>
        <p className="text-lg text-black">
          Choose your login to get started
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Student Button */}
        <button
          onClick={() => navigate("/student/login")}
          className="px-10 py-6 border-black bg-white rounded-2xl shadow-lg hover:bg-blue-300 text-black transition text-xl font-semibold"
        >
          Student Login
        </button>

        {/* Admin Button */}
        <button
          onClick={() => navigate("/admin/login")}
          className="px-10 py-6 border-black bg-white rounded-2xl shadow-lg hover:bg-blue-300  text-black transition text-xl font-semibold"
        >
          Admin Login
        </button>
      </div>
    </div>
  );
};

export default Landing;
