import React, { useState, useContext, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { LogOut, ClipboardList, CheckCircle, XCircle, FileText } from "lucide-react";
import { AuthContext } from "../../context/AuthContext";
import api from "../../api/axios";
import Sidebar from "../../components/Sidebar";
import NotificationBar from "../../components/NotificationBar";

const ManageVisitorBookings = () => {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();

  const [bookings, setBookings] = useState([]);
  const [filterStatus, setFilterStatus] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [selectedBooking, setSelectedBooking] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [modalAction, setModalAction] = useState(null);
  const [rescheduleDate, setRescheduleDate] = useState("");
  const [rescheduleTime, setRescheduleTime] = useState("");
  const [adminMessage, setAdminMessage] = useState("");

  const fetchBookings = async () => {
    setLoading(true);
    try {
      const qs = filterStatus && filterStatus !== 'All' ? `?status=${encodeURIComponent(filterStatus)}` : '';
      const res = await api.get(`/visitor/bookings/admin${qs}`);
      setBookings(Array.isArray(res.data) ? res.data : []);
    } catch (err) {
      console.error("Error loading booking requests", err);
      setBookings([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBookings();
    const handler = () => fetchBookings();
    window.addEventListener('notification:received', handler);
    return () => window.removeEventListener('notification:received', handler);
  }, [user, filterStatus]);

  const filteredBookings = bookings.filter((booking) => {
    const normalized = searchQuery.trim().toLowerCase();
    if (!normalized) return true;

    const candidateValues = [
      booking.visitor_name,
      booking.visitor_email,
      booking.venue_name,
      booking.purpose,
      booking.status,
      booking.admin_message,
    ];

    return candidateValues.some((value) =>
      value?.toString().toLowerCase().includes(normalized)
    );
  });

  const openActionModal = (booking, action) => {
    setSelectedBooking(booking);
    setModalAction(action);
    setRescheduleDate(booking.date ? new Date(booking.date).toISOString().slice(0, 10) : "");
    setRescheduleTime(booking.time || "");
    setAdminMessage("");
    setModalOpen(true);
  };

  const handleAction = async () => {
    if (!selectedBooking || !modalAction) return;

    try {
      const payload = {
        status: modalAction,
        ...(rescheduleDate ? { rescheduleDate } : {}),
        ...(rescheduleTime ? { rescheduleTime } : {}),
        ...(adminMessage ? { adminMessage } : {}),
      };
      await api.put(`/visitor/bookings/admin/${selectedBooking.id}`, payload);

      setBookings((prev) =>
        prev.map((booking) =>
          booking.id === selectedBooking.id
            ? {
                ...booking,
                status: modalAction,
                date: rescheduleDate || booking.date,
                time: rescheduleTime || booking.time,
              }
            : booking
        )
      );

      setModalOpen(false);
      setSelectedBooking(null);
    } catch (err) {
      console.error("Error updating booking status", err);
    }
  };

  return (
    <div className="relative min-h-screen bg-[var(--page-bg)] text-[var(--text-main)] flex flex-col">
      <Sidebar role="admin" />

      <header className="border-b border-[var(--border-color)] bg-white/80 p-4 shadow-sm backdrop-blur-xl flex flex-wrap justify-between items-center gap-3 z-20">
        <h1 className="text-xl font-bold text-[var(--accent)] flex items-center gap-2">
          <ClipboardList size={20} /> Visitor Booking Requests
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

      <main className="page-main flex-1 app-container">
        <div className="card">
          <h2 className="text-lg font-semibold text-indigo-300 mb-4">Visitor Venue Booking Requests</h2>
          <div className="grid gap-3 sm:grid-cols-[1fr_auto] mb-4">
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by visitor, venue, purpose, status..."
              className="w-full rounded-lg border border-[var(--border-color)] bg-white/90 px-3 py-2 text-[var(--text-main)]"
            />
            <div className="flex items-center gap-3">
              <label className="text-sm text-[var(--text-muted)]">Filter:</label>
              <select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)} className="rounded-lg border border-[var(--border-color)] bg-white/90 px-3 py-2 text-[var(--text-main)]">
                <option>All</option>
                <option>Pending</option>
                <option>Approved</option>
                <option>Declined</option>
                <option>Rescheduled</option>
              </select>
            </div>
          </div>
          {loading ? (
            <p className="text-[var(--text-muted)]">Loading bookings...</p>
          ) : filteredBookings.length === 0 ? (
            <p className="text-[var(--text-muted)]">No booking requests match your search.</p>
          ) : (
            <ul className="list-grid">
              {filteredBookings.map((booking) => (
                <li key={booking.id} className="flex flex-col gap-4 rounded-2xl border border-[var(--border-color)] bg-white/90 p-6 shadow-sm">
                  <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                    <div>
                      <p className="text-sm uppercase tracking-[0.2em] text-[var(--text-muted)]">{booking.venue_name}</p>
                      <h3 className="text-xl font-semibold text-[var(--text-main)]">{booking.visitor_name} ({booking.visitor_email})</h3>
                      <p className="mt-2 text-[var(--text-muted)]">{new Date(booking.date).toLocaleDateString("en-GB")} at {booking.time}</p>
                    </div>
                    <span className={`inline-flex items-center rounded-full px-4 py-2 text-sm font-semibold ${
                      String(booking.status).trim().toLowerCase() === "pending"
                        ? "bg-yellow-600 text-yellow-950"
                        : String(booking.status).trim().toLowerCase() === "approved"
                        ? "bg-green-600 text-white"
                        : String(booking.status).trim().toLowerCase() === "rescheduled"
                        ? "bg-sky-600 text-white"
                        : "bg-red-400 text-white"
                    }`}>
                      {booking.status}
                    </span>
                  </div>
                  <p className="text-[var(--text-muted)]">Purpose: {booking.purpose}</p>
                  {booking.admin_message && <p className="text-[var(--text-muted)]">Admin note: {booking.admin_message}</p>}
                  {booking.attachment_url && (
                    <div className="flex flex-wrap gap-3">
                      <a
                        href={booking.attachment_url}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-2 text-indigo-300 hover:text-indigo-200"
                      >
                        <FileText size={18} /> View uploaded letter
                      </a>
                      <a
                        href={booking.attachment_url}
                        download
                        className="inline-flex items-center gap-2 rounded-full bg-sky-600 px-3 py-2 text-sm font-semibold text-white hover:bg-sky-500 transition"
                      >
                        Download letter
                      </a>
                    </div>
                  )}
                  <div className="flex flex-wrap gap-3 pt-2">
                    <button
                      onClick={() => openActionModal(booking, "Approved")}
                      className="rounded-full bg-green-600 px-4 py-2 text-sm font-semibold text-white hover:bg-green-500 transition"
                    >
                      Approve
                    </button>
                    <button
                      onClick={() => openActionModal(booking, "Declined")}
                      className="rounded-full bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-500 transition"
                    >
                      Decline
                    </button>
                    <button
                      onClick={() => openActionModal(booking, "Rescheduled")}
                      className="rounded-full bg-sky-600 px-4 py-2 text-sm font-semibold text-white hover:bg-sky-500 transition"
                    >
                      Reschedule
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </main>

      {modalOpen && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/60 p-4">
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-3xl border border-[var(--border-color)] bg-white/95 p-6 shadow-2xl shadow-rose-100/60">
            <h3 className="mb-4 text-xl font-semibold text-[var(--text-main)]">{modalAction} booking</h3>
            <p className="mb-4 text-[var(--text-muted)]">Visitor: {selectedBooking?.visitor_name} ({selectedBooking?.visitor_email})</p>
            <div className="grid gap-4 md:grid-cols-2">
              <label className="block text-sm text-slate-300">
                New date
                <input
                  type="date"
                  value={rescheduleDate}
                  onChange={(e) => setRescheduleDate(e.target.value)}
                  className="mt-2 w-full rounded-2xl border border-slate-700 bg-slate-900 px-4 py-3 text-white"
                />
              </label>
              <label className="block text-sm text-slate-300">
                New time
                <input
                  type="time"
                  value={rescheduleTime}
                  onChange={(e) => setRescheduleTime(e.target.value)}
                  className="mt-2 w-full rounded-2xl border border-slate-700 bg-slate-900 px-4 py-3 text-white"
                />
              </label>
            </div>
            <div className="mt-4">
              <label className="block text-sm text-[var(--text-muted)]">Message to visitor</label>
              <textarea
                value={adminMessage}
                onChange={(e) => setAdminMessage(e.target.value)}
                rows={4}
                className="mt-2 w-full rounded-2xl border border-slate-700 bg-slate-900 px-4 py-3 text-white"
                placeholder="Optional note or reasoning"
              />
            </div>
            <div className="mt-6 flex flex-wrap justify-end gap-3">
              <button
                type="button"
                onClick={() => {
                  setModalOpen(false);
                  setSelectedBooking(null);
                }}
                className="rounded-full border border-[var(--border-color)] px-4 py-2 text-sm text-[var(--text-main)] transition hover:bg-rose-50"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleAction}
                      className="rounded-full bg-sky-600 px-4 py-2 text-sm font-semibold text-white hover:bg-sky-500 transition"
              >
                {modalAction}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ManageVisitorBookings;
