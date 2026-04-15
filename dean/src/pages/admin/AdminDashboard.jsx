import React, { useContext } from "react";
import { Link, useNavigate } from "react-router-dom";
import { AuthContext } from "../../context/AuthContext";
import { ClipboardList, AlertTriangle, MessageCircle, LogOut, Home as HomeIcon } from "lucide-react";
import Sidebar from "../../components/Sidebar";
import NotificationBar from "../../components/NotificationBar";

const AdminDashboard = () => {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  return (
    <div className="relative min-h-screen bg-slate-950 text-white flex flex-col">
      <Sidebar role="admin" />

      {/* Header */}
      <header className="bg-gray-800 shadow-md p-4 flex justify-between items-center z-20">
        <h1 className="text-xl font-bold text-indigo-400">Admin Dashboard</h1>
        <div className="flex items-center gap-4">
          <NotificationBar placement="header" />
          {user && (
            <span className="text-gray-300">
              Logged in as:{" "}
              <span className="font-semibold text-indigo-400">
                {user.username || "Admin"}
              </span>
            </span>
          )}
          <button
            onClick={handleLogout}
            className="flex items-center gap-2 bg-red-600 px-4 py-2 rounded-lg hover:bg-red-500 transition"
          >
            <LogOut size={18} /> Logout
          </button>
        </div>
      </header>

  {/* Main */}
  <main className="page-main flex-1 flex flex-col items-center justify-center p-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 w-full max-w-4xl">
          {/* Manage Appointments */}
          <Link
            to="/admin/manage-appointments"
            className="bg-gray-800 p-8 rounded-2xl shadow-lg hover:bg-gray-700 transition text-center"
          >
            <ClipboardList
              className="mx-auto mb-4 text-indigo-400"
              size={40}
            />
            <h3 className="text-xl font-bold text-indigo-300 mb-2">
              Manage Appointments
            </h3>
            <p className="text-gray-400">
              Review, approve, or decline student appointment requests.
            </p>
          </Link>

          {/* Manage Complaints */}
          <Link
            to="/admin/manage-visitor-bookings"
            className="bg-gray-800 p-8 rounded-2xl shadow-lg hover:bg-gray-700 transition text-center"
          >
            <ClipboardList
              className="mx-auto mb-4 text-indigo-400"
              size={40}
            />
            <h3 className="text-xl font-bold text-indigo-300 mb-2">
              Visitor Bookings
            </h3>
            <p className="text-gray-400">
              Review external visitor venue booking requests and uploaded letters.
            </p>
          </Link>

          <Link
            to="/admin/manage-complaints"
            className="bg-gray-800 p-8 rounded-2xl shadow-lg hover:bg-gray-700 transition text-center"
          >
            <AlertTriangle
              className="mx-auto mb-4 text-indigo-400"
              size={40}
            />
            <h3 className="text-xl font-bold text-indigo-300 mb-2">
              Manage Complaints
            </h3>
            <p className="text-gray-400">
              Review and respond to submitted student complaints.
            </p>
          </Link>

          {/* Manage Hostels */}
          <Link
            to="/admin/manage-hostels"
            className="bg-gray-800 p-8 rounded-2xl shadow-lg hover:bg-gray-700 transition text-center"
          >
            <HomeIcon
              className="mx-auto mb-4 text-indigo-400"
              size={40}
            />
            <h3 className="text-xl font-bold text-indigo-300 mb-2">
              Manage Hostels
            </h3>
            <p className="text-gray-400">
              Create hostel accounts and maintain hostel manager credentials.
            </p>
          </Link>

          {/* Hostel Complaints */}
          <Link
            to="/admin/manage-hostel-complaints"
            className="bg-gray-800 p-8 rounded-2xl shadow-lg hover:bg-gray-700 transition text-center"
          >
            <AlertTriangle
              className="mx-auto mb-4 text-indigo-400"
              size={40}
            />
            <h3 className="text-xl font-bold text-indigo-300 mb-2">
              Hostel Complaints
            </h3>
            <p className="text-gray-400">
              Review and respond to complaints submitted by hostel managers.
            </p>
          </Link>

          {/* Manage Suggestions */}
          <Link
            to="/admin/manage-suggestions"
            className="bg-gray-800 p-8 rounded-2xl shadow-lg hover:bg-gray-700 transition text-center"
          >
            <MessageCircle
              className="mx-auto mb-4 text-indigo-400"
              size={40}
            />
            <h3 className="text-xl font-bold text-indigo-300 mb-2">
              Student Suggestions
            </h3>
            <p className="text-gray-400">
              View all student suggestions submitted through the suggestion box.
            </p>
          </Link>
        </div>
      </main>
    </div>
  );
};

export default AdminDashboard;
