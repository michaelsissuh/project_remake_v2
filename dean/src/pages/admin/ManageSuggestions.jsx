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

  return (
    <div className="relative min-h-screen bg-slate-950 text-white flex flex-col">
      <Sidebar role="admin" />

      <header className="bg-gray-800 p-4 flex justify-between items-center z-20">
        <h1 className="text-xl font-bold text-indigo-400 flex items-center gap-2">
          <MessageSquare size={20} /> Student Suggestions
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

      <main className="page-main flex-1 app-container">
        <div className="card">
          <div className="flex flex-col gap-4">
            <div>
              <h2 className="text-lg font-semibold text-indigo-300 mb-4">Student Suggestions</h2>
              {error && <p className="text-red-500 mb-4">{error}</p>}
            </div>

            {suggestions.length === 0 ? (
              <p className="text-gray-400">No suggestions submitted yet.</p>
            ) : (
              <ul className="list-grid">
                {suggestions.map((suggestion) => (
                  <li
                    key={suggestion.id}
                    className="bg-gray-800 p-6 rounded-lg shadow flex flex-col gap-3"
                  >
                    <div className="flex flex-col sm:flex-row sm:justify-between sm:items-start gap-2">
                      <div>
                        <p className="text-gray-400 text-sm mb-1">
                          Student: {suggestion.studentIdentifier || suggestion.student_id}
                        </p>
                        <h3 className="text-white font-semibold">{suggestion.title}</h3>
                      </div>
                      <p className="text-gray-500 text-sm">
                        {new Date(suggestion.created_at).toLocaleString()}
                      </p>
                    </div>
                    <p className="text-gray-200 whitespace-pre-wrap">{suggestion.message}</p>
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
