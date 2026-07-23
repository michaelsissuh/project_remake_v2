import React, { useState, useEffect, useContext } from "react";
import { useNavigate } from "react-router-dom";
import { LogOut, AlertTriangle } from "lucide-react";
import { AuthContext } from "../../context/AuthContext";
import api from "../../api/axios";
import Sidebar from "../../components/Sidebar";
import NotificationBar from "../../components/NotificationBar";
import Button from "../../components/Button";
import StatusPill from "../../components/StatusPill";

const ManageHostelComplaints = () => {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();
  const [complaints, setComplaints] = useState([]);
  const [filterStatus, setFilterStatus] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [error, setError] = useState("");
  const [replyOpenId, setReplyOpenId] = useState(null);
  const [responseById, setResponseById] = useState({});

  const fetchComplaints = async () => {
    try {
      const qs = filterStatus && filterStatus !== 'All' ? `?status=${encodeURIComponent(filterStatus)}` : '';
      const res = await api.get(`/hostels/complaints/admin${qs}`);
      setComplaints(res.data);
    } catch (err) {
      console.error("Error fetching hostel complaints:", err);
      setError(err.response?.data?.message || "Failed to fetch hostel complaints");
    }
  };

  useEffect(() => {
    fetchComplaints();
    const handler = () => fetchComplaints();
    window.addEventListener('notification:received', handler);
    return () => window.removeEventListener('notification:received', handler);
  }, [filterStatus]);

  const filteredComplaints = complaints.filter((complaint) => {
    const normalized = searchQuery.trim().toLowerCase();
    if (!normalized) return true;

    const candidateValues = [
      complaint.hostelName,
      complaint.hostel_id,
      complaint.title,
      complaint.message,
      complaint.status,
      complaint.admin_response,
    ];

    return candidateValues.some((value) =>
      value?.toString().toLowerCase().includes(normalized)
    );
  });

  const handleUpdate = async (id, status) => {
    try {
      const res = await api.put(`/hostels/complaints/${id}`, {
        status,
        adminResponse: responseById[id] ?? "",
      });
      setComplaints((prev) => prev.map((item) => (item.id === id ? { ...item, ...res.data } : item)));
      setReplyOpenId(null);
    } catch (err) {
      console.error("Error updating hostel complaint:", err);
      setError(err.response?.data?.message || "Failed to update complaint");
    }
  };

  return (
    <div className="relative min-h-screen bg-[var(--page-bg)] text-[var(--text-main)] flex flex-col">
      <Sidebar role="admin" />

      <header className="border-b border-[var(--border-color)] bg-white/80 p-4 shadow-sm backdrop-blur-xl flex flex-wrap justify-between items-center gap-3 z-20">
        <div>
          <h1 className="text-xl font-bold text-[var(--accent)] flex items-center gap-2">
            <AlertTriangle size={20} /> Hostel Complaints
          </h1>
          <p className="text-[var(--text-muted)]">Review complaints submitted by hostel accounts.</p>
        </div>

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
          <h2 className="text-lg font-semibold text-indigo-300 mb-4">Hostel Complaints</h2>
          <div className="grid gap-3 sm:grid-cols-[1fr_auto] mb-4">
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by hostel, title, message, status..."
              className="w-full rounded-lg border border-[var(--border-color)] bg-white/90 px-3 py-2 text-[var(--text-main)]"
            />
            <div className="flex items-center gap-3">
              <label className="text-sm text-[var(--text-muted)]">Filter:</label>
              <select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)} className="rounded-lg border border-[var(--border-color)] bg-white/90 px-3 py-2 text-[var(--text-main)]">
                <option>All</option>
                <option>Pending</option>
                <option>In Progress</option>
                <option>Resolved</option>
                <option>Dismissed</option>
              </select>
            </div>
          </div>
          {error && <p className="text-red-500 mb-4">{error}</p>}

          {filteredComplaints.length === 0 ? (
            <p className="text-[var(--text-muted)]">No hostel complaints match your search.</p>
          ) : (
            <ul className="list-grid">
              {filteredComplaints.map((complaint) => (
                <li key={complaint.id} className="rounded-2xl border border-[var(--border-color)] bg-white/90 p-6 shadow-sm">
                  <div className="md:flex md:justify-between md:items-start gap-6">
                    <div className="space-y-2">
                      <p className="font-semibold text-[var(--text-main)]">Hostel: {complaint.hostelName || complaint.hostel_id || "Unknown"}</p>
                      <p className="text-sm text-[var(--text-muted)]">{new Date(complaint.created_at).toLocaleString()}</p>
                      <p className="text-[var(--text-main)]">Title: {complaint.title}</p>
                      <p className="text-[var(--text-muted)] italic">"{complaint.message}"</p>
                      {complaint.attachment_url && (
                        <p className="mt-2">
                          <a
                            href={complaint.attachment_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-indigo-300 underline"
                          >
                            View attachment
                          </a>
                        </p>
                      )}
                      {complaint.admin_response && (
                        <p className="text-gray-200 mt-2">
                          <span className="font-semibold">Response:</span> {complaint.admin_response}
                        </p>
                      )}
                    </div>

                    <div className="mt-4 flex flex-col items-start gap-4 sm:items-end md:mt-0">
                      <StatusPill status={complaint.status} />
                      <div className="flex flex-wrap gap-2">
                        <Button size="sm" variant="success" onClick={() => handleUpdate(complaint.id, "Resolved")}>Resolve</Button>
                        <Button size="sm" variant="warn" onClick={() => handleUpdate(complaint.id, "In Progress")}>In Progress</Button>
                        <Button size="sm" variant="danger" onClick={() => handleUpdate(complaint.id, "Dismissed")}>Dismiss</Button>
                      </div>
                    </div>
                  </div>

                  <div className="mt-4">
                    <button
                      className="text-indigo-300 underline"
                      onClick={() => setReplyOpenId((prev) => (prev === complaint.id ? null : complaint.id))}
                    >
                      {replyOpenId === complaint.id ? "Hide response" : "Add response"}
                    </button>

                    {replyOpenId === complaint.id && (
                      <div className="mt-4 space-y-3">
                        <textarea
                          value={responseById[complaint.id] ?? complaint.admin_response ?? ""}
                          onChange={(e) => setResponseById((prev) => ({ ...prev, [complaint.id]: e.target.value }))}
                          className="min-h-[120px] w-full rounded-lg border border-[var(--border-color)] bg-white p-4 text-[var(--text-main)]"
                          placeholder="Write a response to the hostel manager..."
                        />
                        <Button variant="info" size="md" onClick={() => handleUpdate(complaint.id, complaint.status)}>
                          Save Response
                        </Button>
                      </div>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </main>
    </div>
  );
};

export default ManageHostelComplaints;
