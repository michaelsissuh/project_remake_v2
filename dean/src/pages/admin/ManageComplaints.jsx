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
  const [error, setError] = useState("");
  const [replyOpenId, setReplyOpenId] = useState(null);
  const [messageById, setMessageById] = useState({});

  useEffect(() => {
    const fetchComplaints = async () => {
      try {
        const res = await api.get("/complaints/admin");
        setComplaints(res.data);
      } catch (err) {
        console.error("Error fetching complaints:", err);
        setError(err.response?.data?.message || "Failed to fetch complaints");
      }
    };
    fetchComplaints();
  }, []);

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
    <div className="relative min-h-screen bg-slate-950 text-white flex flex-col">
      <Sidebar role="admin" />

      {/* Header */}
      <header className="bg-gray-800 p-4 flex justify-between items-center z-20">
        <h1 className="text-xl font-bold text-indigo-400 flex items-center gap-2">
          <AlertTriangle size={20} /> Manage Complaints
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

      {/* List */}
      <main className="page-main flex-1 app-container">
        <div className="card">
          <h2 className="text-lg font-semibold text-indigo-300 mb-4">Student Complaints</h2>
          {error && <p className="text-red-500 mb-4">{error}</p>}

          {complaints.length === 0 ? (
            <p className="text-gray-400">No complaints submitted yet.</p>
          ) : (
            <ul className="list-grid">
              {complaints.map((c) => (
                <li key={c.id} className="bg-gray-800 p-6 rounded-lg shadow flex flex-col md:flex-row md:justify-between md:items-center">
                  <div>
                    <p className="font-semibold text-white">Student: {c.studentIdentifier || c.student_id}</p>
                    <p className="text-gray-400 italic">"{c.complaint_text}"</p>
                  </div>

                  <div className="flex gap-3 mt-4 md:mt-0 items-center">
                    <StatusPill status={c.status} />

                    <div className="flex items-center gap-2">
                      {/* Reply / Save message UI */}
                      <Button
                        size="md"
                        variant="primary"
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
                            className="bg-gray-700 text-white p-2 rounded w-64 h-20"
                            placeholder="Write a response to the student..."
                          />
                          <Button
                            size="md"
                            variant="success"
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
