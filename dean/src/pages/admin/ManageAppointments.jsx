import React, { useState, useContext, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { LogOut, ClipboardList, CheckCircle, XCircle } from "lucide-react";
import { AuthContext } from "../../context/AuthContext";
import axios from "axios";
import Sidebar from "../../components/Sidebar";

const ManageAppointments = () => {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();

  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);

  // Fetch all appointments (admin side)
  useEffect(() => {
    const fetchAppointments = async () => {
      try {
        const res = await axios.get("http://localhost:5000/api/appointments/admin", {
          withCredentials: true, // or use Authorization if that's how auth is handled
        });

        console.log("Fetched appointments:", res.data);

        setAppointments(Array.isArray(res.data) ? res.data : []);
      } catch (err) {
        console.error("Error fetching appointments:", err);
        setAppointments([]);
      } finally {
        setLoading(false);
      }
    };

    fetchAppointments();
  }, [user]);

  // Approve / Decline appointment
  const handleAction = async (id, action) => {
    try {
      await axios.put(
        `http://localhost:5000/api/appointments/admin/${id}`,
        { status: action },
        { withCredentials: true } // or Authorization header if needed
      );

      // Update UI after successful request
      setAppointments((prev) =>
        prev.map((appt) =>
          appt.id === id ? { ...appt, status: action } : appt
        )
      );
    } catch (err) {
      console.error("Error updating status:", err);
    }
  };

  return (
    <div className="relative min-h-screen bg-gray-900 text-white flex flex-col">
      <Sidebar role="admin" />

      {/* Header */}
      <header className="bg-gray-800 p-4 flex justify-between items-center z-20">
        <h1 className="text-xl font-bold text-indigo-400 flex items-center gap-2">
          <ClipboardList size={20} /> Manage Appointments
        </h1>
        <div className="flex items-center gap-4">
          <span className="text-gray-300">Logged in as: {user?.username}</span>
          <button
            onClick={() => {
              logout();
              navigate("/");
            }}
            className="flex items-center gap-2 bg-red-600 px-4 py-2 rounded-full hover:bg-red-500 transition"
          >
            <LogOut size={18} /> Logout
          </button>
        </div>
      </header>

  {/* List */}
  <main className="page-main flex-1 p-6 max-w-4xl mx-auto">
        <h2 className="text-lg font-semibold text-indigo-300 mb-4">
          Student Appointment Requests
        </h2>

        {loading ? (
          <p className="text-gray-400">Loading appointments...</p>
        ) : Array.isArray(appointments) && appointments.length > 0 ? (
          <ul className="space-y-4">
            {appointments.map((appt) => (
              <li
                key={appt.id}
                className="bg-gray-800 p-6 rounded-lg shadow flex flex-col md:flex-row md:justify-between md:items-center"
              >
                <div>
                  <p className="font-semibold text-white">
                    Student: {appt.studentIdentifier || appt.student_id}
                  </p>
                  <p className="text-gray-300">
                    {/* {appt.date} @ {appt.time} */}
                    {new Date(appt.date).toLocaleDateString("en-GB")} @ {appt.time}
                  </p>
                  <p className="text-gray-400 italic">Reason: {appt.reason}</p>
                </div>
                <div className="flex gap-3 mt-4 md:mt-0 items-center">
                  <span
                    className={`px-3 py-1 rounded-full text-sm ${
                      appt.status === "Pending"
                        ? "bg-yellow-600"
                        : appt.status === "Approved"
                        ? "bg-green-600"
                        : "bg-red-600"
                    }`}
                  >
                    {appt.status}
                  </span>
                  {appt.status === "Pending" && (
                    <>
                      <button
                        onClick={() => handleAction(appt.id, "Approved")}
                        className="flex items-center gap-2 bg-green-600 px-4 py-2 rounded-full hover:bg-green-500 transition shadow-md hover:shadow-lg"
                      >
                        <CheckCircle size={18} /> Approve
                      </button>
                      <button
                        onClick={() => handleAction(appt.id, "Declined")}
                        className="flex items-center gap-2 bg-red-600 px-4 py-2 rounded-full hover:bg-red-500 transition shadow-md hover:shadow-lg"
                      >
                        <XCircle size={18} /> Decline
                      </button>
                    </>
                  )}
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-gray-400">No appointment requests yet.</p>
        )}
      </main>
    </div>
  );
};

export default ManageAppointments;
