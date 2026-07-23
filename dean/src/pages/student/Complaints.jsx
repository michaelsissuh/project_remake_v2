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
  const [suggestions, setSuggestions] = useState([]);
  const [text, setText] = useState("");
  const [suggestionTitle, setSuggestionTitle] = useState("");
  const [suggestionMessage, setSuggestionMessage] = useState("");
  const [successMsg, setSuccessMsg] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const [suggestionSuccessMsg, setSuggestionSuccessMsg] = useState("");
  const [suggestionErrorMsg, setSuggestionErrorMsg] = useState("");
  const [validationMsg, setValidationMsg] = useState("");
  const [suggestionValidationMsg, setSuggestionValidationMsg] = useState("");
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [selectedComplaint, setSelectedComplaint] = useState(null);
  const [modalPosition, setModalPosition] = useState({ top: "50%", left: "50%" });

  // Fetch complaints and suggestions (extracted so we can call it on events)
  const fetchData = useCallback(async () => {
    try {
      const [complaintRes, suggestionRes] = await Promise.all([
        api.get("/complaints/my"),
        api.get("/suggestions/my"),
      ]);
      setComplaints(complaintRes.data);
      setSuggestions(suggestionRes.data);
    } catch (err) {
      console.error("Error fetching complaints or suggestions:", err);
    }
  }, []);

  useEffect(() => {
    fetchData();

    // listen for notification events (fired by NotificationBar) and refetch
    const handler = () => fetchData();
    window.addEventListener("notification:received", handler);
    return () => window.removeEventListener("notification:received", handler);
  }, [fetchData]);

  const openDetails = (complaint, event) => {
    const rect = event.currentTarget.getBoundingClientRect();
    setSelectedComplaint(complaint);
    setModalPosition({
      top: `${rect.top + window.scrollY + rect.height / 2}px`,
      left: `${rect.left + window.scrollX + rect.width / 2}px`,
    });
    setDetailsOpen(true);
  };

  // Submit complaint
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!text.trim()) {
      setValidationMsg("Please fill all required fields.");
      return;
    }
    setValidationMsg("");

    try {
      const res = await api.post("/complaints", { complaintText: text });
      setComplaints((prev) => [res.data, ...prev].sort((a, b) => new Date(b.created_at || b.updated_at || b.date) - new Date(a.created_at || a.updated_at || a.date)));
      setText("");
      setSuccessMsg("Complaint submitted successfully.");
    } catch (err) {
      console.error("Error submitting complaint:", err);
      setErrorMsg(err?.response?.data?.message || "Error submitting complaint.");
    }
  };

  const handleSubmitSuggestion = async (e) => {
    e.preventDefault();
    if (!suggestionTitle.trim() || !suggestionMessage.trim()) {
      setSuggestionValidationMsg("Please fill all required fields.");
      return;
    }
    setSuggestionValidationMsg("");

    try {
      const res = await api.post("/suggestions", {
        title: suggestionTitle,
        message: suggestionMessage,
      });
      setSuggestions((prev) => [res.data, ...prev].sort((a, b) => new Date(b.created_at || b.updated_at || b.date) - new Date(a.created_at || a.updated_at || a.date)));
      setSuggestionTitle("");
      setSuggestionMessage("");
      setSuggestionSuccessMsg("Suggestion submitted successfully.");
    } catch (err) {
      console.error("Error submitting suggestion:", err);
      setSuggestionErrorMsg(err?.response?.data?.message || "Error submitting suggestion.");
    }
  };

  return (
    <div className="relative min-h-screen bg-slate-950 text-white flex flex-col">
      <Sidebar role="student" />

      {/* Header */}
      <header className="bg-gray-800 p-4 flex flex-wrap justify-between items-center gap-3 z-20">
        <h1 className="text-xl font-bold text-indigo-400 flex items-center gap-2">
          <AlertCircle size={20} /> Complaints
        </h1>
        <div className="flex flex-wrap items-center gap-3 sm:gap-4">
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

    <div className="mb-6 rounded-3xl border border-rose-200 bg-white/80 p-6 shadow-sm shadow-rose-100/70">
      <h2 className="text-xl font-semibold text-rose-600">Submit and track your complaints and suggestions</h2>
      <p className="mt-2 text-sm text-slate-600">
        Use this page to raise issues, give suggestions and keep track of updates from the dean’s office.
      </p>
    </div>

    <div className="flex flex-col xl:flex-row xl:gap-6">
      <div className="w-full xl:w-1/2 xl:max-w-[50%]">
        <form onSubmit={handleSubmit} className="card form-card">
          <h2 className="text-lg font-semibold text-indigo-300 mb-4">Submit Complaint</h2>
          {validationMsg && (
            <p className="text-sm text-yellow-300 mb-2">{validationMsg}</p>
          )}
          <textarea
            placeholder="Write your complaint..."
            value={text}
            onChange={(e) => { setText(e.target.value); setValidationMsg(""); }}
            className="w-full px-4 py-2 rounded-lg bg-gray-700 text-white mb-4"
            rows={5}
            maxLength={500}
          />
          <p className="text-sm text-gray-400 mb-4">Max 500 characters.</p>
          <Button type="submit" variant="primary">
            Submit
          </Button>
        </form>

        <div className="card mt-6">
          <h2 className="text-lg font-semibold text-indigo-300 mb-4">My Complaints</h2>
          {complaints.length === 0 ? (
            <p className="text-gray-400">No complaints yet.</p>
          ) : (
            <ul className="list-grid">
              {[...complaints].sort((a, b) => new Date(b.created_at || b.updated_at || b.date) - new Date(a.created_at || a.updated_at || a.date)).map((c) => (
                <li key={c.id} className="bg-gray-800 p-4 rounded-lg shadow flex flex-col gap-3 sm:flex-row sm:justify-between sm:items-start">
                  <div className="flex-1">
                    <p className="text-gray-900 whitespace-pre-wrap">{c.complaint_text}</p>
                    <p className="mt-2 text-sm text-gray-400">
                      {c.created_at ? new Date(c.created_at).toLocaleString() : "Submitted recently"}
                    </p>
                  </div>

                  <div className="flex flex-col items-start gap-2 sm:items-end">
                    <StatusPill status={c.status === "Dismissed" ? "Dismissed" : c.status} />
                    <Button
                      size="sm"
                      variant="secondary"
                      onClick={(event) => openDetails(c, event)}
                    >
                      View details
                    </Button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      <div className="w-full xl:w-1/2 xl:max-w-[50%] mt-6 xl:mt-0">
        <form onSubmit={handleSubmitSuggestion} className="card form-card">
          <h2 className="text-lg font-semibold text-indigo-300 mb-4">Student Suggestion Box</h2>
          {suggestionValidationMsg && (
            <p className="text-sm text-yellow-300 mb-2">{suggestionValidationMsg}</p>
          )}
          {suggestionSuccessMsg && (
            <Toast
              message={suggestionSuccessMsg}
              type="success"
              onClose={() => setSuggestionSuccessMsg("")}
            />
          )}
          {suggestionErrorMsg && (
            <Toast
              message={suggestionErrorMsg}
              type="error"
              onClose={() => setSuggestionErrorMsg("")}
            />
          )}
          <input
            type="text"
            placeholder="Suggestion title"
            value={suggestionTitle}
            onChange={(e) => { setSuggestionTitle(e.target.value); setSuggestionValidationMsg(""); }}
            className="w-full px-4 py-2 rounded-lg bg-gray-700 text-white mb-4"
            maxLength={100}
          />
          <p className="text-sm text-gray-400 mb-2">Max 100 characters.</p>
          <textarea
            placeholder="Describe your suggestion..."
            value={suggestionMessage}
            onChange={(e) => { setSuggestionMessage(e.target.value); setSuggestionValidationMsg(""); }}
            className="w-full px-4 py-2 rounded-lg bg-gray-950 text-white mb-4"
            rows={5}
            maxLength={500}
          />
          <p className="text-sm text-gray-400 mb-4">Max 500 characters.</p>
          <Button type="submit" variant="secondary">
            Submit Suggestion
          </Button>
        </form>

        <div className="card mt-6">
          <h2 className="text-lg font-semibold text-indigo-300 mb-4">My Suggestions</h2>
          {suggestions.length === 0 ? (
            <p className="text-gray-400">No suggestions yet.</p>
          ) : (
            <ul className="list-grid">
              {[...suggestions].sort((a, b) => new Date(b.created_at || b.updated_at || b.date) - new Date(a.created_at || a.updated_at || a.date)).map((suggestion) => (
                <li key={suggestion.id} className="rounded-2xl border border-slate-300 bg-white p-4 shadow-sm shadow-slate-200">
                  <div className="flex flex-col gap-2">
                    <div className="flex flex-col sm:flex-row sm:justify-between sm:items-start gap-2">
                      <h3 className="font-semibold text-slate-900">{suggestion.title}</h3>
                      <span className="text-slate-600 text-sm">
                        {new Date(suggestion.created_at).toLocaleString()}
                      </span>
                    </div>
                    <p className="whitespace-pre-wrap text-slate-700 leading-relaxed">{suggestion.message}</p>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>

    {detailsOpen && selectedComplaint && (
      <div className="fixed inset-0 z-50 bg-black/50">
        <div
          className="fixed z-[60] w-full max-w-lg rounded-3xl bg-slate-950 p-6 text-white shadow-xl shadow-black/30"
          style={{ top: modalPosition.top, left: modalPosition.left, transform: "translate(-50%, -50%)" }}
        >
          <h3 className="text-lg font-semibold mb-2">Complaint details</h3>
          <p className="text-sm text-slate-300 mb-2">Status: {selectedComplaint.status}</p>
          <p className="mb-2"><strong>Complaint:</strong> {selectedComplaint.complaint_text}</p>
          {selectedComplaint.admin_message ? (
            <div className="mt-3 p-3 bg-slate-900 rounded-3xl">
              <h4 className="font-semibold mb-1 text-white">Response from admin</h4>
              <p className="text-sm text-slate-300 whitespace-pre-wrap">{selectedComplaint.admin_message}</p>
            </div>
          ) : (
            <p className="text-sm text-slate-400">No response from admin.</p>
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
