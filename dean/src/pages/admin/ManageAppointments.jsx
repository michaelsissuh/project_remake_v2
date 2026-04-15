import React, { useState, useContext, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { LogOut, ClipboardList, CheckCircle, XCircle, Calendar } from "lucide-react";
import { AuthContext } from "../../context/AuthContext";
import api from "../../api/axios";
import Sidebar from "../../components/Sidebar";
import NotificationBar from "../../components/NotificationBar";

const ManageAppointments = () => {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();

  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  // Modal / reschedule state
  const [modalOpen, setModalOpen] = useState(false);
  const [modalAction, setModalAction] = useState(null); // "Approved" or "Declined"
  const [selectedAppt, setSelectedAppt] = useState(null);
  const [rescheduleDate, setRescheduleDate] = useState("");
  const [rescheduleTime, setRescheduleTime] = useState("");
  const [adminMessage, setAdminMessage] = useState("");

  // Fetch all appointments (admin side)
  useEffect(() => {
    const fetchAppointments = async () => {
      try {
        const res = await api.get("/appointments/admin");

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

  // Open modal to approve/decline with optional reschedule and message
  const openActionModal = (appt, action) => {
    setSelectedAppt(appt);
    setModalAction(action);
    setRescheduleDate(appt.date ? new Date(appt.date).toISOString().slice(0, 10) : "");
    setRescheduleTime(appt.time || "");
    setAdminMessage("");
    setModalOpen(true);
  };

  const handleAction = async () => {
    if (!selectedAppt || !modalAction) return;
    try {
      const payload = {
        status: modalAction,
        // only send values if present
        ...(rescheduleDate ? { rescheduleDate } : {}),
        ...(rescheduleTime ? { rescheduleTime } : {}),
        ...(adminMessage ? { adminMessage } : {}),
      };

      await api.put(`/appointments/admin/${selectedAppt.id}`, payload);

      // Update UI after successful request
      setAppointments((prev) =>
        prev.map((appt) =>
          appt.id === selectedAppt.id
            ? {
                ...appt,
                status: modalAction,
                date: rescheduleDate || appt.date,
                time: rescheduleTime || appt.time,
              }
            : appt
        )
      );

      // close modal
      setModalOpen(false);
      setSelectedAppt(null);
    } catch (err) {
      console.error("Error updating status:", err);
    }
  };

  return (
    <div className="relative min-h-screen bg-slate-950 text-white flex flex-col">
      <Sidebar role="admin" />

      {/* Header */}
      <header className="bg-gray-800 p-4 flex justify-between items-center z-20">
        <h1 className="text-xl font-bold text-indigo-400 flex items-center gap-2">
          <ClipboardList size={20} /> Manage Appointments
        </h1>
        <div className="flex items-center gap-4">
          <NotificationBar placement="header" />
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
  <main className="page-main flex-1 app-container">
        <div className="card">
          <h2 className="text-lg font-semibold text-indigo-300 mb-4">Student Appointment Requests</h2>

          {loading ? (
            <p className="text-gray-400">Loading appointments...</p>
          ) : Array.isArray(appointments) && appointments.length > 0 ? (
            <ul className="list-grid">
              {appointments.map((appt) => (
                <li key={appt.id} className="bg-gray-800 p-6 rounded-lg shadow flex flex-col md:flex-row md:justify-between md:items-center">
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
                    className={`inline-flex items-center justify-center px-4 py-2 rounded-full text-sm md:text-base ${
                      appt.status === "Pending"
                        ? "bg-yellow-600"
                        : appt.status === "Approved"
                        ? "bg-green-600"
                        : appt.status === "Rescheduled"
                        ? "bg-indigo-600"
                        : "bg-red-600"
                    }`}
                  >
                    {appt.status}
                  </span>
                  {appt.status === "Pending" && (
                    <>
                      <button
                        onClick={() => openActionModal(appt, "Approved")}
                        className="flex items-center gap-2 bg-green-600 px-4 py-2 rounded-full hover:bg-green-500 transition shadow-md hover:shadow-lg"
                      >
                        <CheckCircle size={18} /> Approve
                      </button>
                      <button
                        onClick={() => openActionModal(appt, "Declined")}
                        className="flex items-center gap-2 bg-red-600 px-4 py-2 rounded-full hover:bg-red-500 transition shadow-md hover:shadow-lg"
                      >
                        <XCircle size={18} /> Decline
                      </button>
                      <button
                        onClick={() => openActionModal(appt, "Rescheduled")}
                        className="flex items-center gap-2 bg-indigo-600 px-4 py-2 rounded-full hover:bg-indigo-500 transition shadow-md hover:shadow-lg"
                      >
                        <Calendar size={18} /> Reschedule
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
        </div>
      </main>
        {/* Modal for reschedule / message */}
        {modalOpen && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-slate-950 text-white rounded-3xl w-full max-w-lg p-6 shadow-xl shadow-black/30">
              <h3 className="text-lg font-semibold mb-2">{modalAction} appointment</h3>
              <p className="text-sm text-slate-300 mb-4">Student: {selectedAppt?.studentIdentifier || selectedAppt?.student_id}</p>

              <label className="block text-sm text-slate-300">New date (optional)</label>
              <input type="date" className="w-full p-2 mb-3 rounded-2xl border border-slate-700 bg-slate-900 text-white" value={rescheduleDate} onChange={(e) => setRescheduleDate(e.target.value)} />

              <label className="block text-sm text-slate-300">New time (optional)</label>
              <input type="text" placeholder="e.g. 14:00" className="w-full p-2 mb-3 rounded-2xl border border-slate-700 bg-slate-900 text-white" value={rescheduleTime} onChange={(e) => setRescheduleTime(e.target.value)} />

              <label className="block text-sm text-slate-300">Message to student (optional)</label>
              <textarea className="w-full p-2 mb-4 rounded-2xl border border-slate-700 bg-slate-900 text-white" rows={4} value={adminMessage} onChange={(e) => setAdminMessage(e.target.value)} />

              <div className="flex justify-end gap-3">
                <button className="px-4 py-2 text-slate-300 hover:text-white transition" onClick={() => { setModalOpen(false); setSelectedAppt(null); }}>Cancel</button>
                <button className="bg-indigo-600 text-white px-4 py-2 rounded-full hover:bg-indigo-500 transition" onClick={handleAction}>{modalAction}</button>
              </div>
            </div>
          </div>
        )}
    </div>
  );
};

export default ManageAppointments;
