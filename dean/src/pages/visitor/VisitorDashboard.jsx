import React, { useContext, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { AuthContext } from "../../context/AuthContext";
import api from "../../api/axios";
import BackButton from "../../components/BackButton";

const statusStyles = {
  Pending: "bg-yellow-600",
  Approved: "bg-green-600",
  Declined: "bg-red-600",
  Rescheduled: "bg-sky-600",
};

const VisitorDashboard = () => {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();
  const [venues, setVenues] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [form, setForm] = useState({ venueId: "", date: "", time: "", purpose: "", document: null });
  const [availability, setAvailability] = useState(null);
  const [feedback, setFeedback] = useState({ type: "", text: "" });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [venuesRes, bookingsRes] = await Promise.all([
          api.get("/visitor/venues"),
          api.get("/visitor/bookings/my"),
        ]);
        setVenues(venuesRes.data);
        setBookings(bookingsRes.data);
      } catch (err) {
        console.error("Visitor dashboard load error", err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    setAvailability(null);
    setFeedback({ type: "", text: "" });
  };

  const handleFile = (e) => {
    setForm((prev) => ({ ...prev, document: e.target.files[0] }));
    setFeedback({ type: "", text: "" });
  };

  const handleLogout = async () => {
    await logout();
    navigate("/");
  };

  const refreshBookings = async () => {
    try {
      const res = await api.get("/visitor/bookings/my");
      setBookings(res.data);
    } catch (err) {
      console.error("Refresh bookings error", err);
    }
  };

  const handleCheckAvailability = async () => {
    setFeedback({ type: "", text: "" });

    if (!form.venueId || !form.date || !form.time) {
      setFeedback({ type: "error", text: "Please select venue, date and time to check availability." });
      return;
    }

    try {
      const res = await api.get("/visitor/availability", {
        params: { venueId: form.venueId, date: form.date, time: form.time },
      });
      setAvailability(res.data.available);
      setFeedback({
        type: res.data.available ? "success" : "error",
        text: res.data.available ? "Slot available for booking." : "Slot already booked for this venue and time.",
      });
    } catch (err) {
      setFeedback({ type: "error", text: err.response?.data?.message || "Could not check availability." });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFeedback({ type: "", text: "" });

    if (!form.venueId || !form.date || !form.time || !form.purpose || !form.document) {
      setFeedback({ type: "error", text: "Please complete all booking fields and upload the formal letter." });
      return;
    }

    try {
      const payload = new FormData();
      payload.append("venueId", form.venueId);
      payload.append("date", form.date);
      payload.append("time", form.time);
      payload.append("purpose", form.purpose);
      payload.append("document", form.document);

      const res = await api.post("/visitor/bookings", payload, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      setBookings((prev) => [res.data, ...prev]);
      setFeedback({ type: "success", text: "Booking request submitted successfully." });
      setForm({ venueId: "", date: "", time: "", purpose: "", document: null });
      setAvailability(null);
    } catch (err) {
      setFeedback({ type: "error", text: err.response?.data?.message || "Error submitting booking request." });
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-white">
      <div className="mx-auto max-w-6xl px-6 py-8">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between mb-10">
          <div>
            <h1 className="text-3xl font-bold text-indigo-300">Visitor Booking Dashboard</h1>
            <p className="text-slate-300 mt-2 max-w-2xl">
              Request venue bookings, upload your formal letter to the Dean, and track the status of your visitor requests.
            </p>
          </div>
          <div className="flex flex-wrap gap-3 items-center">
            <span className="rounded-full bg-gray-800 px-4 py-2 text-sm text-slate-300">
              Logged in as {user?.name || user?.email}
            </span>
            <button
              onClick={handleLogout}
              className="rounded-full bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-500 transition"
            >
              Logout
            </button>
          </div>
        </div>

        <div className="mb-6">
          <BackButton label="Back to portal home" />
        </div>

        <div className="grid gap-8 xl:grid-cols-[1.3fr_0.7fr]">
          <section className="rounded-3xl bg-gray-900 border border-slate-800 p-8 shadow-xl">
            <div className="mb-6 flex items-center justify-between gap-4">
              <div>
                <h2 className="text-2xl font-semibold text-white">Request a Venue Booking</h2>
                <p className="text-slate-400 mt-2">Fill in the form below and submit your formal letter as a PDF.</p>
              </div>
            </div>

            {feedback.text && (
              <div
                className={`mb-4 rounded-2xl border px-4 py-3 text-sm font-medium ${
                  feedback.type === "error"
                    ? "border-rose-500/40 bg-rose-200 text-black"
                    : feedback.type === "success"
                    ? "border-emerald-500/40 bg-emerald-200 text-black"
                    : "border-sky-500/40 bg-sky-200 text-black"
                }`}
              >
                {feedback.text}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label className="block text-sm font-medium text-slate-100">Name</label>
                  <input
                    type="text"
                    value={user?.name || ""}
                    disabled
                    className="mt-2 w-full rounded-2xl border border-slate-700 bg-slate-950 px-4 py-3 text-slate-200"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-100">Email</label>
                  <input
                    type="email"
                    value={user?.email || ""}
                    disabled
                    className="mt-2 w-full rounded-2xl border border-slate-700 bg-slate-950 px-4 py-3 text-slate-200"
                  />
                </div>
              </div>

              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label className="block text-sm font-medium text-slate-100">Choose venue</label>
                  <select
                    name="venueId"
                    value={form.venueId}
                    onChange={handleChange}
                    className="mt-2 w-full rounded-2xl border border-slate-700 bg-slate-950 px-4 py-3 text-slate-200"
                    required
                  >
                    <option value="">Select a venue</option>
                    {venues.map((venue) => (
                      <option key={venue.id} value={venue.id}>
                        {venue.name} {venue.location ? `• ${venue.location}` : ""}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-100">Date</label>
                  <input
                    type="date"
                    name="date"
                    value={form.date}
                    onChange={handleChange}
                    className="mt-2 w-full rounded-2xl border border-slate-700 bg-slate-950 px-4 py-3 text-slate-200"
                    required
                  />
                </div>
              </div>

              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label className="block text-sm font-medium text-slate-100">Time</label>
                  <input
                    type="time"
                    name="time"
                    value={form.time}
                    onChange={handleChange}
                    className="mt-2 w-full rounded-2xl border border-slate-700 bg-slate-950 px-4 py-3 text-slate-200"
                    required
                  />
                </div>
                <div className="flex items-end">
                  <button
                    type="button"
                    onClick={handleCheckAvailability}
                    className="w-full rounded-2xl bg-indigo-600 px-4 py-3 text-sm font-semibold text-white hover:bg-indigo-500 transition"
                  >
                    Check availability
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-100">Purpose</label>
                <textarea
                  name="purpose"
                  value={form.purpose}
                  onChange={handleChange}
                  rows={4}
                  className="mt-2 w-full rounded-2xl border border-slate-700 bg-slate-950 px-4 py-3 text-slate-200"
                  placeholder="Explain why you need the venue"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-100">Formal letter (PDF)</label>
                <input
                  type="file"
                  accept="application/pdf"
                  onChange={handleFile}
                  className="mt-2 w-full text-sm text-slate-200"
                  required
                />
              </div>

              <button
                type="submit"
                className="mt-3 inline-flex w-full items-center justify-center rounded-2xl bg-emerald-600 px-5 py-3 text-sm font-semibold text-white hover:bg-emerald-500 transition"
              >
                Submit Booking Request
              </button>
            </form>
          </section>

          <aside className="rounded-3xl bg-gray-900 border border-slate-800 p-8 shadow-xl">
            <h2 className="text-2xl font-semibold text-white mb-4">Available venues</h2>
            {venues.length === 0 ? (
              <p className="text-slate-400">Loading venues...</p>
            ) : (
              <ul className="space-y-4">
                {venues.map((venue) => (
                  <li key={venue.id} className="rounded-2xl border border-slate-700 bg-slate-950 p-4">
                    <p className="font-semibold text-white">{venue.name}</p>
                    <p className="text-slate-400 text-sm">{venue.location || "No location specified"}</p>
                    <p className="mt-2 text-slate-300 text-sm">Capacity: {venue.capacity || "N/A"}</p>
                  </li>
                ))}
              </ul>
            )}
          </aside>
        </div>

        <section className="mt-10 rounded-3xl bg-gray-900 border border-slate-800 p-8 shadow-xl">
          <div className="flex items-center justify-between gap-4 mb-6">
            <div>
              <h2 className="text-2xl font-semibold text-white">My booking requests</h2>
              <p className="text-slate-400">Track the approval status and review uploaded documents.</p>
            </div>
            <button
              onClick={refreshBookings}
              className="rounded-full border border-rose-200 bg-white px-4 py-2 text-sm font-medium text-red-700 shadow-sm transition hover:bg-rose-50"
            >
              Refresh
            </button>
          </div>
          {loading ? (
            <p className="text-slate-400">Loading your booking requests...</p>
          ) : bookings.length === 0 ? (
            <p className="text-slate-400">No booking requests found yet.</p>
          ) : (
            <div className="space-y-4">
              {bookings.map((booking) => (
                <article key={booking.id} className="rounded-3xl border border-slate-700 bg-slate-950 p-5">
                  <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                    <div>
                      <p className="text-sm uppercase tracking-[0.2em] text-slate-400">{booking.venue_name}</p>
                      <h3 className="text-xl font-semibold text-white">{new Date(booking.date).toLocaleDateString("en-GB")} at {booking.time}</h3>
                    </div>
                    <span className={`inline-flex items-center rounded-full px-4 py-2 text-sm font-semibold ${statusStyles[booking.status] || "bg-slate-600"}`}>
                      {booking.status}
                    </span>
                  </div>
                  <p className="mt-3 text-slate-300">Purpose: {booking.purpose}</p>
                  {booking.admin_message && <p className="mt-2 text-slate-400">Admin note: {booking.admin_message}</p>}
                  {booking.attachment_url && (
                    <div className="mt-3 flex flex-wrap items-center gap-3">
                      <a
                        href={booking.attachment_url}
                        target="_blank"
                        rel="noreferrer"
                        className="text-indigo-300 hover:text-indigo-200"
                      >
                        View uploaded document
                      </a>
                      <a
                        href={booking.attachment_url}
                        download
                        className="rounded-full bg-indigo-600 px-3 py-2 text-sm font-semibold text-white hover:bg-indigo-500 transition"
                      >
                        Download
                      </a>
                    </div>
                  )}
                </article>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
};

export default VisitorDashboard;
