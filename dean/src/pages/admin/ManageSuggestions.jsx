import React, { useState, useEffect, useContext } from "react";
import { useNavigate } from "react-router-dom";
import { LogOut, MessageSquare } from "lucide-react";
import { AuthContext } from "../../context/AuthContext";
import api from "../../api/axios";
import Sidebar from "../../components/Sidebar";
import NotificationBar from "../../components/NotificationBar";
import Button from "../../components/Button";

const ManageSuggestions = () => {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();
  const [suggestions, setSuggestions] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchSuggestions = async () => {
      try {
        const res = await api.get("/suggestions/admin");
        setSuggestions(res.data);
      } catch (err) {
        console.error("Error fetching suggestions:", err);
        setError(err.response?.data?.message || "Failed to fetch suggestions");
      }
    };

    fetchSuggestions();
  }, []);

  const filteredSuggestions = suggestions.filter((suggestion) => {
    const normalized = searchQuery.trim().toLowerCase();
    if (!normalized) return true;

    const candidateValues = [
      suggestion.studentIdentifier,
      suggestion.student_id,
      suggestion.title,
      suggestion.message,
    ];

    return candidateValues.some((value) =>
      value?.toString().toLowerCase().includes(normalized)
    );
  });

  return (
    <div className="relative min-h-screen bg-[var(--page-bg)] text-[var(--text-main)] flex flex-col">
      <Sidebar role="admin" />

      <header className="border-b border-[var(--border-color)] bg-white/80 p-4 shadow-sm backdrop-blur-xl flex flex-wrap justify-between items-center gap-3 z-20">
        <h1 className="text-xl font-bold text-[var(--accent)] flex items-center gap-2">
          <MessageSquare size={20} /> Student Suggestions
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

      <main className="page-main flex-1 app-container">
        <div className="card">
          <div className="flex flex-col gap-4">
            <div className="space-y-4">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h2 className="text-lg font-semibold text-indigo-300 mb-4">Student Suggestions</h2>
                  {error && <p className="text-red-500 mb-4">{error}</p>}
                </div>
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search by student, title, or message..."
                  className="w-full rounded-lg border border-[var(--border-color)] bg-white/90 px-3 py-2 text-[var(--text-main)] sm:w-96"
                />
              </div>
            </div>

            {filteredSuggestions.length === 0 ? (
              <p className="text-[var(--text-muted)]">No suggestions match your search.</p>
            ) : (
              <ul className="list-grid">
                {filteredSuggestions.map((suggestion) => (
                  <li
                    key={suggestion.id}
                    className="flex flex-col gap-3 rounded-2xl border border-[var(--border-color)] bg-white/90 p-6 shadow-sm"
                  >
                    <div className="flex flex-col sm:flex-row sm:justify-between sm:items-start gap-2">
                      <div>
                        <p className="mb-1 text-sm text-[var(--text-muted)]">
                          Student: {suggestion.studentIdentifier || suggestion.student_id}
                        </p>
                        <h3 className="font-semibold text-[var(--text-main)]">{suggestion.title}</h3>
                      </div>
                      <p className="text-sm text-[var(--text-muted)]">
                        {new Date(suggestion.created_at).toLocaleString()}
                      </p>
                    </div>
                    <p className="whitespace-pre-wrap text-[var(--text-main)]">{suggestion.message}</p>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </main>
    </div>
  );
};

export default ManageSuggestions;
