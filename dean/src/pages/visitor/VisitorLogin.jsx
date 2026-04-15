import React from "react";
import { Link } from "react-router-dom";
import BackButton from "../../components/BackButton";

const VisitorLogin = () => {
  return (
    <div className="min-h-screen bg-gray-900 flex items-center justify-center p-4">
      <div className="bg-gray-800 rounded-3xl shadow-2xl p-10 w-full max-w-3xl">
        <div className="mb-6">
          <BackButton label="Back to previous page" />
        </div>
        <div className="text-center mb-8">
          <h1 className="text-3xl md:text-4xl font-bold text-indigo-300 mb-4">
            Visitor & Venue Booking Portal
          </h1>
          <p className="text-gray-300 text-base md:text-lg max-w-2xl mx-auto">
            External visitors and venue guests can use this portal to request access,
            manage bookings, and reach the Dean of Students support team.
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          <div className="bg-gray-900 border border-gray-700 p-6 rounded-3xl shadow-lg">
            <h2 className="text-xl font-semibold text-white mb-3">Visitor Access</h2>
            <p className="text-gray-400 leading-relaxed">
              Use this entry point to start your visitor request, venue booking, or event access workflow.
            </p>
          </div>
          <div className="bg-gray-900 border border-gray-700 p-6 rounded-3xl shadow-lg">
            <h2 className="text-xl font-semibold text-white mb-3">Booking Support</h2>
            <p className="text-gray-400 leading-relaxed">
              The portal is designed to keep external guest access and venue requests organized,
              while preserving campus safety and accountability.
            </p>
          </div>
        </div>

        <div className="mt-10 text-center">
          <Link
            to="/"
            className="inline-flex items-center justify-center rounded-full bg-indigo-600 hover:bg-indigo-500 px-6 py-3 text-white font-medium transition"
          >
            Back to portal home
          </Link>
        </div>
      </div>
    </div>
  );
};

export default VisitorLogin;
