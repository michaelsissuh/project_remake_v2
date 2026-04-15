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
  const [loading, setLoading] = useState(true);
  const [selectedBooking, setSelectedBooking] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [modalAction, setModalAction] = useState(null);
  const [rescheduleDate, setRescheduleDate] = useState("");
  const [rescheduleTime, setRescheduleTime] = useState("");
  const [adminMessage, setAdminMessage] = useState("");

  useEffect(() => {
    const fetchBookings = async () => {
      try {
        const res = await api.get("/visitor/bookings/admin");
        setBookings(Array.isArray(res.data) ? res.data : []);
      } catch (err) {
        console.error("Error loading booking requests", err);
        setBookings([]);
      } finally {
        setLoading(false);
      }
    };

    fetchBookings();
  }, [user]);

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
    <div className="relative min-h-screen bg-slate-950 text-white flex flex-col">
      <Sidebar role="admin" />

      <header className="bg-gray-800 p-4 flex justify-between items-center z-20">
        <h1 className="text-xl font-bold text-indigo-400 flex items-center gap-2">
          <ClipboardList size={20} /> Visitor Booking Requests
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

      <main className="page-main flex-1 app-container">
        <div className="card">
          <h2 className="text-lg font-semibold text-indigo-300 mb-4">Visitor Venue Booking Requests</h2>
          {loading ? (
            <p className="text-gray-400">Loading bookings...</p>
          ) : bookings.length === 0 ? (
            <p className="text-gray-400">No visitor booking requests yet.</p>
          ) : (
            <ul className="list-grid">
              {bookings.map((booking) => (
                <li key={booking.id} className="bg-gray-800 p-6 rounded-lg shadow flex flex-col gap-4">
                  <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                    <div>
                      <p className="text-sm uppercase tracking-[0.2em] text-slate-400">{booking.venue_name}</p>
                      <h3 className="text-xl font-semibold text-white">{booking.visitor_name} ({booking.visitor_email})</h3>
                      <p className="text-slate-300 mt-2">{new Date(booking.date).toLocaleDateString("en-GB")} at {booking.time}</p>
                    </div>
                    <span className={`inline-flex items-center rounded-full px-4 py-2 text-sm font-semibold ${
                      booking.status === "Pending"
                        ? "bg-yellow-600"
                        : booking.status === "Approved"
                        ? "bg-green-600"
                        : booking.status === "Rescheduled"
                        ? "bg-indigo-600"
                        : "bg-red-600"
                    }`}>
                      {booking.status}
                    </span>
                  </div>
                  <p className="text-slate-400">Purpose: {booking.purpose}</p>
                  {booking.admin_message && <p className="text-slate-400">Admin note: {booking.admin_message}</p>}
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
                        className="inline-flex items-center gap-2 rounded-full bg-indigo-600 px-3 py-2 text-sm font-semibold text-white hover:bg-indigo-500 transition"
                      >
                        Download letter
                      </a>
                    </div>
                  )}
                  <div className="flex flex-wrap gap-3 pt-3">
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
                      className="rounded-full bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-500 transition"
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
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="w-full max-w-2xl rounded-3xl bg-slate-950 p-6 shadow-xl">
            <h3 className="text-xl font-semibold text-white mb-4">{modalAction} booking</h3>
            <p className="text-slate-400 mb-4">Visitor: {selectedBooking?.visitor_name} ({selectedBooking?.visitor_email})</p>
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
              <label className="block text-sm text-slate-300">Message to visitor</label>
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
                className="rounded-full border border-slate-700 px-4 py-2 text-sm text-slate-200 hover:bg-slate-800 transition"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleAction}
                className="rounded-full bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-500 transition"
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
