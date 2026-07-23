import React, { useState, useContext, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { LogOut, ClipboardList, CheckCircle, XCircle, Calendar } from "lucide-react";
import { AuthContext } from "../../context/AuthContext";
import api from "../../api/axios";
import Sidebar from "../../components/Sidebar";
import NotificationBar from "../../components/NotificationBar";
import StatusPill from "../../components/StatusPill";

const ManageAppointments = () => {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();

  const [appointments, setAppointments] = useState([]);
  const [filterStatus, setFilterStatus] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [loading, setLoading] = useState(true);
  // Modal / reschedule state
  const [modalOpen, setModalOpen] = useState(false);
  const [modalAction, setModalAction] = useState(null); // "Approved" or "Declined"
  const [selectedAppt, setSelectedAppt] = useState(null);
  const [rescheduleDate, setRescheduleDate] = useState("");
  const [rescheduleTime, setRescheduleTime] = useState("");
  const [adminMessage, setAdminMessage] = useState("");

  // Fetch all appointments (admin side)
  const fetchAppointments = async () => {
    setLoading(true);
    try {
      const qs = filterStatus && filterStatus !== 'All' ? `?status=${encodeURIComponent(filterStatus)}` : '';
      const res = await api.get(`/appointments/admin${qs}`);

      setAppointments(Array.isArray(res.data) ? res.data : []);
    } catch (err) {
      console.error("Error fetching appointments:", err);
      setAppointments([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAppointments();

    const handler = () => fetchAppointments();
    window.addEventListener('notification:received', handler);
    return () => window.removeEventListener('notification:received', handler);
  }, [user, filterStatus]);

  const filteredAppointments = appointments.filter((appt) => {
    const normalized = searchQuery.trim().toLowerCase();
    if (!normalized) return true;

    const candidateValues = [
      appt.studentIdentifier,
      appt.student_id,
      appt.reason,
      appt.status,
      appt.date,
      appt.time,
    ];

    return candidateValues.some((value) =>
      value?.toString().toLowerCase().includes(normalized)
    );
  });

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
    <div className="relative min-h-screen bg-[var(--page-bg)] text-[var(--text-main)] flex flex-col">
      <Sidebar role="admin" />

      {/* Header */}
      <header className="border-b border-[var(--border-color)] bg-white/80 p-4 shadow-sm backdrop-blur-xl flex flex-wrap justify-between items-center gap-3 z-20">
        <h1 className="text-xl font-bold text-[var(--accent)] flex items-center gap-2">
          <ClipboardList size={20} /> Manage Appointments
        </h1>
        <div className="flex flex-wrap items-center gap-3 sm:gap-4">
          <NotificationBar placement="header" />
          <span className="text-[var(--text-muted)]">Logged in as: {user?.username}</span>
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
          <div className="grid gap-3 sm:grid-cols-[1fr_auto] mb-4">
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by student, reason, date, time, status..."
              className="w-full rounded-lg border border-[var(--border-color)] bg-white/90 px-3 py-2 text-[var(--text-main)]"
            />
            <div className="flex items-center gap-3">
              <label className="text-sm text-[var(--text-muted)]">Filter:</label>
              <select
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
                className="rounded-lg border border-[var(--border-color)] bg-white/90 px-3 py-2 text-[var(--text-main)]"
              >
                <option>All</option>
                <option>Pending</option>
                <option>Approved</option>
                <option>Declined</option>
                <option>Rescheduled</option>
              </select>
            </div>
          </div>

          {loading ? (
            <p className="text-[var(--text-muted)]">Loading appointments...</p>
          ) : Array.isArray(filteredAppointments) && filteredAppointments.length > 0 ? (
            <ul className="list-grid sm:grid-cols-2 xl:grid-cols-3">
              {filteredAppointments.map((appt) => (
                <li key={appt.id} className="flex min-h-[220px] flex-col justify-between gap-4 rounded-2xl border border-[var(--border-color)] bg-white/90 p-6 shadow-sm">
                  <div className="space-y-2">
                    <p className="font-semibold text-[var(--text-main)]">
                      Student: {appt.studentIdentifier || appt.student_id}
                    </p>
                    <p className="text-[var(--text-muted)]">
                      {new Date(appt.date).toLocaleDateString("en-GB")} @ {appt.time}
                    </p>
                    <p className="mt-3 text-[var(--text-muted)] italic">Reason: {appt.reason}</p>
                  </div>
                  <div className="mt-2 flex flex-wrap items-start justify-between gap-3">
                    <StatusPill status={appt.status} />
                    {appt.status === "Pending" && (
                      <div className="flex flex-wrap gap-2 justify-start sm:justify-end">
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
                          className="flex items-center gap-2 bg-sky-600 px-4 py-2 rounded-full hover:bg-sky-500 transition shadow-md hover:shadow-lg"
                        >
                          <Calendar size={18} /> Reschedule
                        </button>
                      </div>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          ) : appointments.length > 0 ? (
            <p className="text-[var(--text-muted)]">No appointment requests match your search.</p>
          ) : (
            <p className="text-[var(--text-muted)]">No appointment requests yet.</p>
          )}
        </div>
      </main>
        {/* Modal for reschedule / message */}
        {modalOpen && (
          <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/60 p-4">
            <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-3xl border border-[var(--border-color)] bg-white/95 p-6 text-[var(--text-main)] shadow-2xl shadow-rose-100/60">
              <h3 className="mb-2 text-lg font-semibold">{modalAction} appointment</h3>
              <p className="mb-4 text-sm text-[var(--text-muted)]">Student: {selectedAppt?.studentIdentifier || selectedAppt?.student_id}</p>

              <label className="mb-2 block text-sm text-[var(--text-muted)]">New date (optional)</label>
              <input type="date" className="mb-3 w-full rounded-2xl border border-[var(--border-color)] bg-white p-3 text-[var(--text-main)]" value={rescheduleDate} onChange={(e) => setRescheduleDate(e.target.value)} />

              <label className="mb-2 block text-sm text-[var(--text-muted)]">New time (optional)</label>
              <input type="text" placeholder="e.g. 14:00" className="mb-3 w-full rounded-2xl border border-[var(--border-color)] bg-white p-3 text-[var(--text-main)]" value={rescheduleTime} onChange={(e) => setRescheduleTime(e.target.value)} />

              <label className="mb-2 block text-sm text-[var(--text-muted)]">Message to student (optional)</label>
              <textarea className="mb-4 w-full rounded-2xl border border-[var(--border-color)] bg-white p-3 text-[var(--text-main)]" rows={4} value={adminMessage} onChange={(e) => setAdminMessage(e.target.value)} />

              <div className="flex flex-wrap justify-end gap-3">
                <button className="px-4 py-2 text-[var(--text-muted)] transition hover:text-[var(--accent)]" onClick={() => { setModalOpen(false); setSelectedAppt(null); }}>Cancel</button>
                <button className="rounded-full bg-sky-600 px-4 py-2 text-white transition hover:bg-sky-500" onClick={handleAction}>{modalAction}</button>
              </div>
            </div>
          </div>
        )}
    </div>
  );
};

export default ManageAppointments;
