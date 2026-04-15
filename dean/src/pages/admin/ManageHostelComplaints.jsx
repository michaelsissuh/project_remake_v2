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
  const [error, setError] = useState("");
  const [replyOpenId, setReplyOpenId] = useState(null);
  const [responseById, setResponseById] = useState({});

  useEffect(() => {
    const fetchComplaints = async () => {
      try {
        const res = await api.get("/hostels/complaints/admin");
        setComplaints(res.data);
      } catch (err) {
        console.error("Error fetching hostel complaints:", err);
        setError(err.response?.data?.message || "Failed to fetch hostel complaints");
      }
    };

    fetchComplaints();
  }, []);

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
    <div className="relative min-h-screen bg-slate-950 text-white flex flex-col">
      <Sidebar role="admin" />

      <header className="bg-gray-800 p-4 flex justify-between items-center z-20">
        <div>
          <h1 className="text-xl font-bold text-indigo-400 flex items-center gap-2">
            <AlertTriangle size={20} /> Hostel Complaints
          </h1>
          <p className="text-gray-400">Review complaints submitted by hostel accounts.</p>
        </div>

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
          <h2 className="text-lg font-semibold text-indigo-300 mb-4">Hostel Complaints</h2>
          {error && <p className="text-red-500 mb-4">{error}</p>}

          {complaints.length === 0 ? (
            <p className="text-gray-400">No hostel complaints have been submitted yet.</p>
          ) : (
            <ul className="list-grid">
              {complaints.map((complaint) => (
                <li key={complaint.id} className="bg-gray-800 p-6 rounded-lg shadow-sm border border-gray-700">
                  <div className="md:flex md:justify-between md:items-start gap-6">
                    <div className="space-y-2">
                      <p className="font-semibold text-white">Hostel: {complaint.hostelName || complaint.hostel_id || "Unknown"}</p>
                      <p className="text-sm text-gray-400">{new Date(complaint.created_at).toLocaleString()}</p>
                      <p className="text-gray-300">Title: {complaint.title}</p>
                      <p className="text-gray-400 italic">"{complaint.message}"</p>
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

                    <div className="flex flex-col items-start gap-4 sm:items-end mt-4 md:mt-0">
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
                          className="w-full min-h-[120px] rounded-lg border border-gray-700 bg-gray-900 p-4 text-white"
                          placeholder="Write a response to the hostel manager..."
                        />
                        <Button variant="primary" size="md" onClick={() => handleUpdate(complaint.id, complaint.status)}>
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
