import React, { useState, useEffect, useContext } from "react";
import { useNavigate } from "react-router-dom";
import { LogOut, Calendar } from "lucide-react";
import { AuthContext } from "../../context/AuthContext";
import axios from "axios";
import Sidebar from "../../components/Sidebar";

const Appointments = () => {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();
  const [appointments, setAppointments] = useState([]);
  const [form, setForm] = useState({ date: "", time: "", reason: "" });

  // Load student's appointments
  useEffect(() => {
    const fetchAppointments = async () => {
      try {
        const res = await axios.get(
          "http://localhost:5000/api/appointments/student/my",
          { withCredentials: true }
        );
        setAppointments(res.data);
      } catch (err) {
        console.error("Error fetching appointments:", err);
      }
    };
    fetchAppointments();
  }, []);

  // Submit new appointment
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.date || !form.time || !form.reason) return;

    try {
      const res = await axios.post(
        "http://localhost:5000/api/appointments/student",
        form,
        { withCredentials: true }
      );
      setAppointments([res.data, ...appointments]); // add new appointment to top
      setForm({ date: "", time: "", reason: "" });
    } catch (err) {
      console.error("Error submitting appointment:", err);
    }
  };

  return (
    <div className="relative min-h-screen bg-gray-900 text-white flex flex-col">
      <Sidebar role="student" />

      {/* Header */}
      <header className="bg-gray-800 p-4 flex justify-between items-center z-20">
        <h1 className="text-xl font-bold text-indigo-400 flex items-center gap-2">
          <Calendar size={20} /> Appointments
        </h1>
        <div className="flex items-center gap-4">
          <span className="text-gray-300">ID: {user?.studentId}</span>
          <button
            onClick={() => {
              logout();
              navigate("/");
            }}
            className="flex items-center gap-2 bg-red-600 px-4 py-2 rounded-lg hover:bg-red-500"
          >
            <LogOut size={18} /> Logout
          </button>
        </div>
      </header>

  {/* Appointment Form */}
  <main className="page-main flex-1 p-6 max-w-3xl mx-auto">
        <form
          onSubmit={handleSubmit}
          className="bg-gray-800 p-6 rounded-lg shadow-lg mb-8"
        >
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
          <button
            type="submit"
            className="bg-indigo-600 px-4 py-2 rounded-lg hover:bg-indigo-500"
          >
            Submit
          </button>
        </form>

        {/* Appointment List */}
        <div>
          <h2 className="text-lg font-semibold text-indigo-300 mb-4">
            My Appointments
          </h2>
          {appointments.length === 0 ? (
            <p className="text-gray-400">No appointments yet.</p>
          ) : (
            <ul className="space-y-4">
              {appointments.map((appt) => (
                <li
                  key={appt.id}
                  className="bg-gray-800 p-4 rounded-lg shadow flex justify-between"
                >
                  <span>
                    {/* {appt.date} @ {appt.time} — {appt.reason} */}
                    {new Date(appt.date).toLocaleDateString("en-GB")} @ {appt.time} — {appt.reason}
                  </span>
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
                </li>
              ))}
            </ul>
          )}
        </div>
      </main>
    </div>
  );
};

export default Appointments;
