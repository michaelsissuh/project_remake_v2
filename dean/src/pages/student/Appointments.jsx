import React, { useState, useEffect, useContext, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { LogOut, Calendar } from "lucide-react";
import { AuthContext } from "../../context/AuthContext";
import api from "../../api/axios";
import Sidebar from "../../components/Sidebar";
import Toast from "../../components/Toast";
import Button from "../../components/Button";

const Appointments = () => {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();
  const [appointments, setAppointments] = useState([]);
  const [selectedAppt, setSelectedAppt] = useState(null);
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [form, setForm] = useState({ date: "", time: "", reason: "" });
  const [successMsg, setSuccessMsg] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  // Load student's appointments (extracted so we can call it on events)
  const fetchAppointments = useCallback(async () => {
    try {
      const res = await api.get("/appointments/student/my");
      setAppointments(res.data);
    } catch (err) {
      console.error("Error fetching appointments:", err);
    }
  }, []);

  useEffect(() => {
    fetchAppointments();

    // refresh appointments when a notification arrives (admin action)
    const handler = () => fetchAppointments();
    window.addEventListener("notification:received", handler);
    return () => window.removeEventListener("notification:received", handler);
  }, [fetchAppointments]);

  // Submit new appointment
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.date || !form.time || !form.reason) return;

    try {
      const res = await api.post("/appointments/student", form);
      setAppointments([res.data, ...appointments]); // add new appointment to top
      setForm({ date: "", time: "", reason: "" });
      setSuccessMsg("Appointment requested successfully.");
    } catch (err) {
      console.error("Error submitting appointment:", err);
      setErrorMsg(err?.response?.data?.message || "Error submitting appointment.");
    }
  };

  return (
    <div className="relative min-h-screen bg-slate-950 text-white flex flex-col">
      <Sidebar role="student" />

      {/* Header */}
      <header className="bg-gray-800 p-4 flex justify-between items-center z-20">
        <h1 className="text-xl font-bold text-indigo-400 flex items-center gap-2">
          <Calendar size={20} /> Appointments
        </h1>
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

  {/* Appointment Form */}
  <main className="page-main flex-1 app-container">
        {successMsg && (
          <Toast
            message={successMsg}
            type="success"
            onClose={() => setSuccessMsg("")}
          />
        )}
        {errorMsg && (
          <Toast message={errorMsg} type="error" onClose={() => setErrorMsg("")} />
        )}
        <form onSubmit={handleSubmit} className="card form-card">
          <h2 className="text-lg font-semibold text-indigo-300 mb-4">
            Request Appointment
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
            <input
              type="date"
              value={form.date}
              onChange={(e) => setForm({ ...form, date: e.target.value })}
              className="px-4 py-2 rounded-lg bg-gray-700 text-white"
            />
            <input
              type="time"
              value={form.time}
              onChange={(e) => setForm({ ...form, time: e.target.value })}
              className="px-4 py-2 rounded-lg bg-gray-700 text-white"
            />
            <input
              type="text"
              placeholder="Reason"
              value={form.reason}
              onChange={(e) => setForm({ ...form, reason: e.target.value })}
              className="px-4 py-2 rounded-lg bg-gray-700 text-white"
            />
          </div>
          <Button type="submit" variant="primary">
            Submit
          </Button>
        </form>

        {/* Appointment List */}
        <div className="card">
          <h2 className="text-lg font-semibold text-indigo-300 mb-4">My Appointments</h2>
          {appointments.length === 0 ? (
            <p className="text-gray-400">No appointments yet.</p>
          ) : (
            <ul className="list-grid">
              {appointments.map((appt) => (
                <li key={appt.id} className="bg-gray-800 p-4 rounded-lg shadow flex justify-between items-center">
                  <div className="mr-4 flex-1">
                    <div className="font-medium">
                      {new Date(appt.date).toLocaleDateString("en-GB")} @ {appt.time}
                    </div>
                    <div className="text-gray-400 text-sm">{appt.reason}</div>
                    {appt.admin_message && (
                      <div className="mt-2 text-sm text-indigo-300 italic">Admin: {appt.admin_message.length > 80 ? appt.admin_message.slice(0,80) + '...' : appt.admin_message}</div>
                    )}
                  </div>

                  <div className="flex flex-col items-end gap-2">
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
                    <Button
                      size="sm"
                      variant="secondary"
                      onClick={() => { setSelectedAppt(appt); setDetailsOpen(true); }}
                    >
                      View details
                    </Button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </main>

      {/* Details modal for selected appointment */}
      {detailsOpen && selectedAppt && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-slate-950 text-white rounded-3xl w-full max-w-lg p-6 shadow-xl shadow-black/30">
            <h3 className="text-lg font-semibold mb-2">Appointment details</h3>
            <p className="text-sm text-slate-300 mb-2">{new Date(selectedAppt.date).toLocaleDateString('en-GB')} @ {selectedAppt.time}</p>
            <p className="mb-2"><strong>Reason:</strong> {selectedAppt.reason}</p>
            <p className="mb-2"><strong>Status:</strong> {selectedAppt.status}</p>
            {selectedAppt.admin_message ? (
              <div className="mt-3 p-3 bg-slate-900 rounded-3xl">
                <h4 className="font-semibold mb-1 text-white">Message from admin</h4>
                <p className="text-sm text-slate-300 whitespace-pre-wrap">{selectedAppt.admin_message}</p>
              </div>
            ) : (
              <p className="text-sm text-slate-400">No message from admin.</p>
            )}

            <div className="flex justify-end mt-4">
              <Button variant="primary" onClick={() => { setDetailsOpen(false); setSelectedAppt(null); }}>
                Close
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Appointments;
