import React, { useState, useEffect, useContext, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { LogOut, Calendar } from "lucide-react";
import { AuthContext } from "../../context/AuthContext";
import api from "../../api/axios";
import Sidebar from "../../components/Sidebar";
import Toast from "../../components/Toast";
import Button from "../../components/Button";
import StatusPill from "../../components/StatusPill";

const Appointments = () => {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();
  const [appointments, setAppointments] = useState([]);
  const [selectedAppt, setSelectedAppt] = useState(null);
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [modalPosition, setModalPosition] = useState({ top: "50%", left: "50%" });
  const [form, setForm] = useState({ date: "", time: "", reason: "" });
  const [successMsg, setSuccessMsg] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const [validationMsg, setValidationMsg] = useState("");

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

  const openDetails = (appt, event) => {
    const rect = event.currentTarget.getBoundingClientRect();
    setSelectedAppt(appt);
    setModalPosition({
      top: `${rect.top + window.scrollY + rect.height / 2}px`,
      left: `${rect.left + window.scrollX + rect.width / 2}px`,
    });
    setDetailsOpen(true);
  };

  // Submit new appointment
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.date || !form.time || !form.reason) {
      setValidationMsg("Please fill all required fields.");
      return;
    }
    setValidationMsg("");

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
      <header className="bg-gray-800 p-4 flex flex-wrap justify-between items-center gap-3 z-20">
        <h1 className="text-xl font-bold text-indigo-400 flex items-center gap-2">
          <Calendar size={20} /> Appointments
        </h1>
        <div className="flex flex-wrap items-center gap-3 sm:gap-4">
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
        <div className="flex flex-col xl:flex-row xl:items-start xl:gap-6">
          <div className="w-full xl:w-[42%] xl:max-w-[520px] xl:flex-shrink-0">
            <form onSubmit={handleSubmit} className="card form-card">
              <h2 className="text-lg font-semibold text-indigo-300 mb-4">
                Request Appointment
              </h2>
              {validationMsg && (
                <p className="text-sm text-yellow-300 mb-2">{validationMsg}</p>
              )}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                <input
                  type="date"
                  value={form.date}
                  onChange={(e) => { setForm({ ...form, date: e.target.value }); setValidationMsg(""); }}
                  className="px-4 py-2 rounded-lg bg-gray-700 text-white"
                />
                <input
                  type="time"
                  value={form.time}
                  onChange={(e) => { setForm({ ...form, time: e.target.value }); setValidationMsg(""); }}
                  className="px-4 py-2 rounded-lg bg-gray-700 text-white"
                />
              </div>
              <textarea
                placeholder="Appointment reason"
                value={form.reason}
                onChange={(e) => { setForm({ ...form, reason: e.target.value }); setValidationMsg(""); }}
                className="w-full px-4 py-2 rounded-lg bg-gray-700 text-white mb-4"
                rows={5}
                maxLength={500}
              />
              <p className="text-sm text-gray-400 mb-4">Max 500 characters.</p>
              <Button type="submit" variant="primary">
                Submit
              </Button>
            </form>
          </div>

          <div className="mt-6 xl:mt-0 w-full xl:flex-1">
            <div className="card">
              <h2 className="text-lg font-semibold text-indigo-300 mb-4">My Appointments</h2>
              {appointments.length === 0 ? (
                <p className="text-gray-400">No appointments yet.</p>
              ) : (
                <ul className="grid gap-3 md:grid-cols-2">
                  {appointments.map((appt) => (
                    <li key={appt.id} className="bg-gray-800 p-4 rounded-lg shadow flex flex-col gap-3">
                      <div>
                        <div className="font-medium">
                          {new Date(appt.date).toLocaleDateString("en-GB")} @ {appt.time}
                        </div>
                        <div className="text-gray-400 text-sm mt-1">{appt.reason}</div>
                        {appt.admin_message && (
                          <div className="mt-2 text-sm text-indigo-300 italic">Admin: {appt.admin_message.length > 80 ? appt.admin_message.slice(0,80) + '...' : appt.admin_message}</div>
                        )}
                      </div>

                      <div className="flex items-center justify-between gap-2">
                        <StatusPill status={appt.status} />
                        <Button
                          size="sm"
                          variant="secondary"
                          className="min-w-[110px] justify-center"
                          onClick={(event) => openDetails(appt, event)}
                        >
                          View details
                        </Button>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </div>
      </main>

      {/* Details modal for selected appointment */}
      {detailsOpen && selectedAppt && (
        <div className="fixed inset-0 z-50 bg-black/50">
          <div
            className="fixed z-[60] w-full max-w-lg rounded-3xl bg-slate-950 p-6 text-white shadow-xl shadow-black/30"
            style={{ top: modalPosition.top, left: modalPosition.left, transform: "translate(-50%, -50%)" }}
          >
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
