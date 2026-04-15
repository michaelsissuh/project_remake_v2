import React, { useState, useEffect, useContext } from "react";
import { useNavigate } from "react-router-dom";
import { LogOut, AlertTriangle, PlusCircle } from "lucide-react";
import { AuthContext } from "../../context/AuthContext";
import api from "../../api/axios";
import Button from "../../components/Button";
import StatusPill from "../../components/StatusPill";

const HostelDashboard = () => {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();
  const [title, setTitle] = useState("");
  const [message, setMessage] = useState("");
  const [attachment, setAttachment] = useState(null);
  const [complaints, setComplaints] = useState([]);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const fetchComplaints = async () => {
    try {
      const res = await api.get("/hostels/complaints/my");
      setComplaints(res.data);
    } catch (err) {
      console.error("Error fetching hostel complaints:", err);
      setError(err.response?.data?.message || "Unable to load complaints");
    }
  };

  useEffect(() => {
    fetchComplaints();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (!title.trim() || !message.trim()) {
      setError("Please provide both title and message.");
      return;
    }

    try {
      const formData = new FormData();
      formData.append("title", title);
      formData.append("message", message);
      if (attachment) {
        formData.append("attachment", attachment);
      }

      const res = await api.post("/hostels/complaints", formData);
      setComplaints((prev) => [res.data, ...prev]);
      setSuccess("Complaint submitted successfully.");
      setTitle("");
      setMessage("");
      setAttachment(null);
    } catch (err) {
      console.error("Error submitting hostel complaint:", err);
      setError(err.response?.data?.message || "Unable to submit complaint");
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-white py-8 px-6 lg:px-10">
      <div className="max-w-6xl mx-auto">
        <header className="flex flex-col md:flex-row md:items-center md:justify-between gap-6 mb-10">
          <div>
            <h1 className="text-3xl font-bold text-indigo-300">Hostel Manager Portal</h1>
            <p className="mt-2 text-gray-400">Submit complaints to the dean and track response status.</p>
            <p className="mt-1 text-gray-400">Hostel: {user?.hostelName || "Unknown"}</p>
          </div>
          <button
            onClick={() => {
              logout();
              navigate("/");
            }}
            className="inline-flex items-center gap-2 rounded-full bg-red-600 px-5 py-3 text-white hover:bg-red-500 transition"
          >
            <LogOut size={18} /> Logout
          </button>
        </header>

        <div className="grid gap-8 lg:grid-cols-[1fr_1.5fr]">
          <section className="rounded-3xl border border-gray-800 bg-gray-800 p-8 shadow-lg">
            <div className="flex items-center gap-3 mb-6">
              <PlusCircle size={24} className="text-indigo-400" />
              <div>
                <h2 className="text-xl font-semibold text-white">Submit New Complaint</h2>
                <p className="text-gray-400">Share accommodation issues with the dean's office.</p>
              </div>
            </div>
            {error && <p className="text-red-400 mb-4">{error}</p>}
            {success && <p className="text-green-400 mb-4">{success}</p>}
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block mb-2 text-gray-300">Title</label>
                <input
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full rounded-3xl border border-gray-700 bg-gray-900 px-4 py-3 text-white"
                  placeholder="Brief issue summary"
                  required
                />
              </div>
              <div>
                <label className="block mb-2 text-gray-300">Message</label>
                <textarea
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  className="w-full min-h-[160px] rounded-3xl border border-gray-700 bg-gray-900 px-4 py-4 text-white"
                  placeholder="Describe the accommodation issue in detail"
                  required
                />
              </div>
              <div>
                <label className="block mb-2 text-gray-300">Attachment</label>
                <input
                  type="file"
                  accept=".pdf,image/jpeg,image/jpg,image/png"
                  onChange={(e) => setAttachment(e.target.files[0] || null)}
                  className="w-full rounded-3xl border border-gray-700 bg-gray-900 px-4 py-3 text-white"
                />
                <p className="text-sm text-gray-500 mt-2">
                  Optional: upload a PDF or image to support your complaint.
                </p>
              </div>
              <Button type="submit" variant="primary" size="lg">
                Submit Complaint
              </Button>
            </form>
          </section>

          <section className="rounded-3xl border border-gray-800 bg-gray-800 p-8 shadow-lg">
            <div className="flex items-center gap-3 mb-6">
              <AlertTriangle size={24} className="text-indigo-400" />
              <div>
                <h2 className="text-xl font-semibold text-white">Complaint Status</h2>
                <p className="text-gray-400">Track your past requests and view responses.</p>
              </div>
            </div>
            {complaints.length === 0 ? (
              <p className="text-gray-400">No complaints submitted yet.</p>
            ) : (
              <ul className="space-y-4">
                {complaints.map((complaint) => (
                  <li key={complaint.id} className="rounded-3xl border border-gray-700 bg-gray-900 p-5">
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                      <div>
                        <p className="font-semibold text-white">{complaint.title}</p>
                        <p className="text-gray-400 text-sm">{new Date(complaint.created_at).toLocaleString()}</p>
                      </div>
                      <StatusPill status={complaint.status} />
                    </div>
                    <p className="mt-3 text-gray-300">{complaint.message}</p>
                    {complaint.attachment_url && (
                      <div className="mt-3">
                        <a
                          href={complaint.attachment_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-indigo-300 underline"
                        >
                          View attachment
                        </a>
                      </div>
                    )}
                    {complaint.admin_response && (
                      <div className="mt-4 rounded-3xl bg-gray-900 p-4 border border-gray-700">
                        <p className="text-gray-400 text-sm">Dean response:</p>
                        <p className="mt-2 text-white">{complaint.admin_response}</p>
                      </div>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      </div>
    </div>
  );
};

export default HostelDashboard;
