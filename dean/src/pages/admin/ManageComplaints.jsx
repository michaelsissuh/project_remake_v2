// src/pages/admin/ManageComplaints.jsx
import React, { useState, useEffect, useContext } from "react";
import { useNavigate } from "react-router-dom";
import { LogOut, AlertTriangle, CheckCircle, Slash } from "lucide-react";
import { AuthContext } from "../../context/AuthContext";
import api from "../../api/axios"; // 👈 use shared axios instance with cookies
import Sidebar from "../../components/Sidebar";
import NotificationBar from "../../components/NotificationBar";

const ManageComplaints = () => {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();
  const [complaints, setComplaints] = useState([]);
  const [error, setError] = useState("");
  const [replyOpenId, setReplyOpenId] = useState(null);
  const [messageById, setMessageById] = useState({});

  // Fetch all complaints
  useEffect(() => {
    const fetchComplaints = async () => {
      try {
        const res = await api.get("/complaints/admin"); // 👈 cookie sent automatically
        setComplaints(res.data);
      } catch (err) {
        console.error("Error fetching complaints:", err);
        setError(err.response?.data?.message || "Failed to fetch complaints");
      }
    };
    fetchComplaints();
  }, []);

  // Approve / Dismiss
  const handleAction = async (id, status) => {
    try {
      await api.put(`/complaints/${id}`, { status }); // 👈 no headers, cookie used
      setComplaints((prev) =>
        prev.map((c) => (c.id === id ? { ...c, status } : c))
      );
    } catch (err) {
      console.error("Error updating complaint:", err);
      setError(err.response?.data?.message || "Failed to update complaint");
    }
  };

  return (
    <div className="relative min-h-screen bg-gray-900 text-white flex flex-col">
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
  <main className="page-main flex-1 p-6 max-w-4xl mx-auto">
        <h2 className="text-lg font-semibold text-indigo-300 mb-4">
          Student Complaints
        </h2>
        {error && <p className="text-red-500 mb-4">{error}</p>}
        {complaints.length === 0 ? (
          <p className="text-gray-400">No complaints submitted yet.</p>
        ) : (
          <ul className="space-y-4">
            {complaints.map((c) => (
              <li
                key={c.id}
                className="bg-gray-800 p-6 rounded-lg shadow flex flex-col md:flex-row md:justify-between md:items-center"
              >
                <div>
                  <p className="font-semibold text-white">
                    Student ID: {c.student_id}
                  </p>
                  <p className="text-gray-400 italic">"{c.complaint_text}"</p>
                </div>
                <div className="flex gap-3 mt-4 md:mt-0 items-center">
                  <span
                    className={`px-3 py-1 rounded-full text-sm ${
                      c.status === "Pending"
                        ? "bg-yellow-600"
                        : c.status === "Resolved"
                        ? "bg-green-600"
                        : "bg-red-600"
                    }`}
                  >
                    {c.status}
                  </span>
                  <div className="flex items-center gap-2">
                    {/* Reply / Save message UI */}
                    <button
                      onClick={() => {
                        // toggle reply area
                        setReplyOpenId((prev) => (prev === c.id ? null : c.id));
                        setMessageById((prev) => ({
                          ...prev,
                          [c.id]: prev[c.id] ?? c.admin_message ?? "",
                        }));
                      }}
                      className="px-3 py-1 rounded-full bg-indigo-600 hover:bg-indigo-500 transition text-sm"
                    >
                      Reply
                    </button>

                    {replyOpenId === c.id && (
                      <div className="ml-3 flex items-center gap-2">
                        <textarea
                          value={messageById[c.id] ?? ""}
                          onChange={(e) =>
                            setMessageById((prev) => ({ ...prev, [c.id]: e.target.value }))
                          }
                          className="bg-gray-700 text-white p-2 rounded w-64 h-20"
                          placeholder="Write a response to the student..."
                        />
                        <button
                          onClick={async () => {
                            try {
                              const res = await api.put(`/complaints/${c.id}`, {
                                status: c.status,
                                adminMessage: messageById[c.id],
                              });
                              // update local state with returned complaint
                              setComplaints((prev) =>
                                prev.map((it) => (it.id === c.id ? { ...it, ...res.data } : it))
                              );
                              setReplyOpenId(null);
                            } catch (err) {
                              console.error("Error saving message:", err);
                              setError(err.response?.data?.message || "Failed to save message");
                            }
                          }}
                          className="px-3 py-2 bg-green-600 rounded hover:bg-green-500"
                        >
                          Save
                        </button>
                      </div>
                    )}

                    {c.status === "Pending" && (
                    <>
                      <button
                        onClick={() => handleAction(c.id, "Resolved")}
                        className="flex items-center gap-2 bg-green-600 px-4 py-2 rounded-full hover:bg-green-500 transition shadow-md hover:shadow-lg"
                      >
                        <CheckCircle size={18} /> Resolve
                      </button>
                      <button
                        onClick={() => handleAction(c.id, "Dismissed")}
                        className="flex items-center gap-2 bg-yellow-600 px-4 py-2 rounded-full hover:bg-yellow-500 transition shadow-md hover:shadow-lg"
                      >
                        <Slash size={18} /> Dismiss
                      </button>
                    </>
                  )}
                  </div>
                </div>
              </li>
            ))}
          </ul>
        )}
      </main>
    </div>
  );
};

export default ManageComplaints;
