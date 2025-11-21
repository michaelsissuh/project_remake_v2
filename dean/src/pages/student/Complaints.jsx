import React, { useState, useContext, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { LogOut, AlertCircle } from "lucide-react";
import { AuthContext } from "../../context/AuthContext";
import api from "../../api/axios";
import Sidebar from "../../components/Sidebar";
import Toast from "../../components/Toast";
import Button from "../../components/Button";
import StatusPill from "../../components/StatusPill";

const Complaints = () => {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();
  const [complaints, setComplaints] = useState([]);
  const [text, setText] = useState("");
  const [successMsg, setSuccessMsg] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [selectedComplaint, setSelectedComplaint] = useState(null);

  // Fetch complaints (extracted so we can call it on events)
  const fetchComplaints = useCallback(async () => {
    try {
      const res = await api.get("/complaints/my");
      setComplaints(res.data);
    } catch (err) {
      console.error("Error fetching complaints:", err);
    }
  }, []);

  useEffect(() => {
    fetchComplaints();

    // listen for notification events (fired by NotificationBar) and refetch
    const handler = () => fetchComplaints();
    window.addEventListener("notification:received", handler);
    return () => window.removeEventListener("notification:received", handler);
  }, [fetchComplaints]);

  // Submit complaint
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!text.trim()) return;

    try {
      const res = await api.post("/complaints", { complaintText: text });
      setComplaints([...complaints, res.data]);
      setText("");
      setSuccessMsg("Complaint submitted successfully.");
    } catch (err) {
      console.error("Error submitting complaint:", err);
      setErrorMsg(err?.response?.data?.message || "Error submitting complaint.");
    }
  };

  return (
    <div className="relative min-h-screen bg-gray-900 text-white flex flex-col">
      <Sidebar role="student" />

      {/* Header */}
      <header className="bg-gray-800 p-4 flex justify-between items-center z-20">
        <h1 className="text-xl font-bold text-indigo-400 flex items-center gap-2">
          <AlertCircle size={20} /> Complaints
        </h1>
        <div className="flex items-center gap-4">
          <span className="text-gray-300">ID: {user?.studentId}</span>
          <Button
            variant="danger"
            className="flex items-center gap-2"
            onClick={() => {
              logout();
              navigate("/");
            }}
          >
            <LogOut size={18} /> Logout
          </Button>
        </div>
      </header>

  {/* Complaint Form */}
  <main className="page-main flex-1 app-container">
        {successMsg && (
          <Toast
            message={successMsg}
            type="success"
            onClose={() => setSuccessMsg("")}
          />
        )}
        {errorMsg && (
          <Toast message={errorMsg} type="error" onClose={() => setErrorMsg("")} />
        )}
        <form onSubmit={handleSubmit} className="card form-card">
          <h2 className="text-lg font-semibold text-indigo-300 mb-4">
            Submit Complaint
          </h2>
          <textarea
            placeholder="Write your complaint..."
            value={text}
            onChange={(e) => setText(e.target.value)}
            className="w-full px-4 py-2 rounded-lg bg-gray-700 text-white mb-4"
          />
          <Button type="submit" variant="primary">
            Submit
          </Button>
        </form>

        {/* Complaint List */}
        <div className="card">
          <h2 className="text-lg font-semibold text-indigo-300 mb-4">My Complaints</h2>
          {complaints.length === 0 ? (
            <p className="text-gray-400">No complaints yet.</p>
          ) : (
            <ul className="list-grid">
              {complaints.map((c) => (
                  <li key={c.id} className="bg-gray-800 p-4 rounded-lg shadow flex justify-between items-center">
                    <div className="mr-4 flex-1">
                      <span>{c.complaint_text}</span>
                    </div>

                  <div className="flex flex-col items-end gap-2">
                    <StatusPill status={c.status === "Dismissed" ? "Dismissed" : c.status} />
                    <Button
                      size="sm"
                      variant="secondary"
                      onClick={() => { setSelectedComplaint(c); setDetailsOpen(true); }}
                    >
                      View details
                    </Button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      
      {/* Complaint details modal */}
      {detailsOpen && selectedComplaint && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white text-black rounded-lg w-full max-w-lg p-6 shadow-lg">
            <h3 className="text-lg font-semibold mb-2">Complaint details</h3>
            <p className="text-sm text-gray-600 mb-2">Status: {selectedComplaint.status}</p>
            <p className="mb-2"><strong>Complaint:</strong> {selectedComplaint.complaint_text}</p>
            {selectedComplaint.admin_message ? (
              <div className="mt-3 p-3 bg-gray-100 rounded">
                <h4 className="font-semibold mb-1">Response from admin</h4>
                <p className="text-sm text-gray-800 whitespace-pre-wrap">{selectedComplaint.admin_message}</p>
              </div>
            ) : (
              <p className="text-sm text-gray-500">No response from admin.</p>
            )}

            <div className="flex justify-end mt-4">
              <Button variant="primary" onClick={() => { setDetailsOpen(false); setSelectedComplaint(null); }}>
                Close
              </Button>
            </div>
          </div>
        </div>
      )}
      </main>
    </div>
  );
};

export default Complaints;
