// src/pages/admin/ManageComplaints.jsx
import React, { useState, useEffect, useContext } from "react";
import { useNavigate } from "react-router-dom";
import { LogOut, AlertTriangle, CheckCircle, Slash } from "lucide-react";
import { AuthContext } from "../../context/AuthContext";
import api from "../../api/axios"; // shared axios instance with cookies
import Sidebar from "../../components/Sidebar";
import NotificationBar from "../../components/NotificationBar";
import Button from "../../components/Button";
import StatusPill from "../../components/StatusPill";

const ManageComplaints = () => {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();
  const [complaints, setComplaints] = useState([]);
  const [filterStatus, setFilterStatus] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [error, setError] = useState("");
  const [replyOpenId, setReplyOpenId] = useState(null);
  const [messageById, setMessageById] = useState({});

  const fetchComplaints = async () => {
    try {
      const qs = filterStatus && filterStatus !== 'All' ? `?status=${encodeURIComponent(filterStatus)}` : '';
      const res = await api.get(`/complaints/admin${qs}`);
      setComplaints(res.data);
    } catch (err) {
      console.error("Error fetching complaints:", err);
      setError(err.response?.data?.message || "Failed to fetch complaints");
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
      complaint.studentIdentifier,
      complaint.student_id,
      complaint.complaint_text,
      complaint.status,
      complaint.admin_message,
    ];

    return candidateValues.some((value) =>
      value?.toString().toLowerCase().includes(normalized)
    );
  });

  const handleAction = async (id, status) => {
    try {
      await api.put(`/complaints/${id}`, { status });
      setComplaints((prev) => prev.map((c) => (c.id === id ? { ...c, status } : c)));
    } catch (err) {
      console.error("Error updating complaint:", err);
      setError(err.response?.data?.message || "Failed to update complaint");
    }
  };

  return (
    <div className="relative min-h-screen bg-[var(--page-bg)] text-[var(--text-main)] flex flex-col">
      <Sidebar role="admin" />

      {/* Header */}
      <header className="border-b border-[var(--border-color)] bg-white/80 p-4 shadow-sm backdrop-blur-xl flex flex-wrap justify-between items-center gap-3 z-20">
        <h1 className="text-xl font-bold text-[var(--accent)] flex items-center gap-2">
          <AlertTriangle size={20} /> Manage Complaints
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
          <h2 className="text-lg font-semibold text-indigo-300 mb-4">Student Complaints</h2>
          <div className="grid gap-3 sm:grid-cols-[1fr_auto] mb-4">
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by student, complaint, status..."
              className="w-full rounded-lg border border-[var(--border-color)] bg-white/90 px-3 py-2 text-[var(--text-main)]"
            />
            <div className="flex items-center gap-3">
              <label className="text-sm text-[var(--text-muted)]">Filter:</label>
              <select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)} className="rounded-lg border border-[var(--border-color)] bg-white/90 px-3 py-2 text-[var(--text-main)]">
                <option>All</option>
                <option>Pending</option>
                <option>Resolved</option>
                <option>Dismissed</option>
              </select>
            </div>
          </div>
          {error && <p className="text-red-500 mb-4">{error}</p>}

          {filteredComplaints.length === 0 ? (
            <p className="text-[var(--text-muted)]">No complaints match your search.</p>
          ) : (
            <ul className="list-grid">
              {filteredComplaints.map((c) => (
                <li key={c.id} className="flex flex-col gap-4 rounded-2xl border border-[var(--border-color)] bg-white/90 p-6 shadow-sm md:flex-row md:justify-between md:items-start">
                  <div className="space-y-2">
                    <p className="font-semibold text-[var(--text-main)]">Student: {c.studentIdentifier || c.student_id}</p>
                    <p className="text-[var(--text-muted)] italic">"{c.complaint_text}"</p>
                  </div>

                  <div className="mt-2 flex flex-wrap items-start gap-3 md:mt-0">
                    <StatusPill status={c.status} />

                    <div className="flex items-center gap-2">
                      {/* Reply / Save message UI */}
                      <Button
                        size="md"
                        variant="info"
                        onClick={() => {
                          // toggle reply area
                          setReplyOpenId((prev) => (prev === c.id ? null : c.id));
                          setMessageById((prev) => ({ ...prev, [c.id]: prev[c.id] ?? c.admin_message ?? "" }));
                        }}
                      >
                        Reply
                      </Button>

                      {replyOpenId === c.id && (
                        <div className="ml-3 flex items-center gap-2">
                          <textarea
                            value={messageById[c.id] ?? ""}
                            onChange={(e) => setMessageById((prev) => ({ ...prev, [c.id]: e.target.value }))}
                            className="h-20 w-64 rounded-lg border border-[var(--border-color)] bg-white p-2 text-[var(--text-main)]"
                            placeholder="Write a response to the student..."
                          />
                          <Button
                            size="md"
                            variant="info"
                            onClick={async () => {
                              try {
                                const res = await api.put(`/complaints/${c.id}`, {
                                  status: c.status,
                                  adminMessage: messageById[c.id],
                                });
                                // update local state with returned complaint
                                setComplaints((prev) => prev.map((it) => (it.id === c.id ? { ...it, ...res.data } : it)));
                                setReplyOpenId(null);
                              } catch (err) {
                                console.error("Error saving message:", err);
                                setError(err.response?.data?.message || "Failed to save message");
                              }
                            }}
                          >
                            Save
                          </Button>
                        </div>
                      )}

                      {c.status === "Pending" && (
                        <>
                          <Button size="md" variant="success" className="flex items-center gap-2 shadow-md hover:shadow-lg" onClick={() => handleAction(c.id, "Resolved")}>
                            <CheckCircle size={18} /> Resolve
                          </Button>
                          <Button size="md" variant="danger" className="flex items-center gap-2 shadow-md hover:shadow-lg" onClick={() => handleAction(c.id, "Dismissed")}>
                            <Slash size={18} /> Dismiss
                          </Button>
                        </>
                      )}
                    </div>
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

export default ManageComplaints;
