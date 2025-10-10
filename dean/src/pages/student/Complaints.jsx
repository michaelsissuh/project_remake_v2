import React, { useState, useContext, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { LogOut, AlertCircle } from "lucide-react";
import { AuthContext } from "../../context/AuthContext";
import axios from "axios";
import Sidebar from "../../components/Sidebar";

const Complaints = () => {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();
  const [complaints, setComplaints] = useState([]);
  const [text, setText] = useState("");

  // Fetch complaints on mount
  useEffect(() => {
    const fetchComplaints = async () => {
      try {
        const res = await axios.get("http://localhost:5000/api/complaints/my", {
          withCredentials: true,
        });
        setComplaints(res.data);
      } catch (err) {
        console.error("Error fetching complaints:", err);
      }
    };
    fetchComplaints();
  }, []);

  // Submit complaint
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!text.trim()) return;

    try {
      const res = await axios.post(
        "http://localhost:5000/api/complaints",
        { complaintText: text },
        { withCredentials: true }
      );
      setComplaints([...complaints, res.data]);
      setText("");
    } catch (err) {
      console.error("Error submitting complaint:", err);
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

  {/* Complaint Form */}
  <main className="page-main flex-1 p-6 max-w-3xl mx-auto">
        <form
          onSubmit={handleSubmit}
          className="bg-gray-800 p-6 rounded-lg shadow-lg mb-8"
        >
          <h2 className="text-lg font-semibold text-indigo-300 mb-4">
            Submit Complaint
          </h2>
          <textarea
            placeholder="Write your complaint..."
            value={text}
            onChange={(e) => setText(e.target.value)}
            className="w-full px-4 py-2 rounded-lg bg-gray-700 text-white mb-4"
          />
          <button
            type="submit"
            className="bg-indigo-600 px-4 py-2 rounded-lg hover:bg-indigo-500"
          >
            Submit
          </button>
        </form>

        {/* Complaint List */}
        <div>
          <h2 className="text-lg font-semibold text-indigo-300 mb-4">
            My Complaints
          </h2>
          {complaints.length === 0 ? (
            <p className="text-gray-400">No complaints yet.</p>
          ) : (
            <ul className="space-y-4">
              {complaints.map((c) => (
                <li
                  key={c.id}
                  className="bg-gray-800 p-4 rounded-lg shadow flex justify-between"
                >
                  <span>{c.complaint_text}</span>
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
                </li>
              ))}
            </ul>
          )}
        </div>
      </main>
    </div>
  );
};

export default Complaints;
