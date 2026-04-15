import React, { useContext } from "react";
import { useNavigate } from "react-router-dom";
import { AuthContext } from "../../context/AuthContext";
import { MessageCircle, Calendar, AlertCircle, LogOut } from "lucide-react";
import Sidebar from "../../components/Sidebar";
import Button from "../../components/Button";

const Home = () => {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();

  return (
    // make the top-level relative so the absolute sidebar can position without overlapping the header
    <div className="relative min-h-screen bg-slate-950 text-white flex flex-col">
      <Sidebar role="student" />

      {/* Header */}
      <header className="bg-gray-800 shadow-md p-4 flex justify-between items-center z-20">
        <h1 className="text-xl font-bold text-indigo-400">Student Dashboard</h1>
        <div className="flex items-center gap-4">
          <span className="text-gray-300">ID: {user?.studentId}</span>
          <Button
            variant="danger"
            className="flex items-center gap-2"
            onClick={() => {
              logout();
              navigate("/");
            }}
          >
            <LogOut size={18} /> Logout
          </Button>
        </div>
      </header>

  {/* Main Content */}
  <main className="flex-1 flex flex-col items-center justify-center p-6">
        <h2 className="text-3xl font-semibold text-indigo-400 mb-10">
          Welcome, {user?.studentId}!
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 w-full max-w-5xl">
          {/* Chat with Dean */}
          <div
            onClick={() => navigate("/student/chat")}
            className="cursor-pointer bg-gray-800 p-8 rounded-2xl shadow-lg hover:bg-gray-700 transition text-center"
          >
            <MessageCircle className="mx-auto mb-4 text-indigo-400" size={40} />
            <h3 className="text-xl font-bold text-indigo-300 mb-2">
              Chat with Dean
            </h3>
            <p className="text-gray-400">
              Send and receive messages with the Dean’s office.
            </p>
          </div>

          {/* Appointments */}
          <div
            onClick={() => navigate("/student/appointments")}
            className="cursor-pointer bg-gray-800 p-8 rounded-2xl shadow-lg hover:bg-gray-700 transition text-center"
          >
            <Calendar className="mx-auto mb-4 text-indigo-400" size={40} />
            <h3 className="text-xl font-bold text-indigo-300 mb-2">
              Appointments
            </h3>
            <p className="text-gray-400">
              Request and track the status of your appointments.
            </p>
          </div>

          {/* Complaints */}
          <div
            onClick={() => navigate("/student/complaints")}
            className="cursor-pointer bg-gray-800 p-8 rounded-2xl shadow-lg hover:bg-gray-700 transition text-center"
          >
            <AlertCircle className="mx-auto mb-4 text-indigo-400" size={40} />
            <h3 className="text-xl font-bold text-indigo-300 mb-2">
              Complaints
            </h3>
            <p className="text-gray-400">
              Submit and track the progress of your complaints.
            </p>
          </div>
        </div>
      </main>
    </div>
  );
};

export default Home;
