import React, { useContext } from "react";
import { useNavigate } from "react-router-dom";
import { AuthContext } from "../context/authContext";

const Header = ({ activeTab, setActiveTab }) => {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  return (
    <header className="bg-gray-900 shadow-md">
      <div className="container mx-auto px-4 py-3 flex justify-between items-center">
        <div className="flex items-center">
          <i className="fas fa-university text-indigo-500 text-2xl mr-3"></i>
          <h1 className="text-xl font-bold text-white">Dean of Students Portal</h1>
        </div>

        {user && user.role === "student" && (
          <div className="flex items-center space-x-6">
            {/* Navigation Tabs */}
            <nav>
              <ul className="flex space-x-2">
                <li>
                  <button
                    className={`nav-tab ${activeTab === "home" ? "active" : ""}`}
                    onClick={() => setActiveTab("home")}
                  >
                    Home
                  </button>
                </li>
                <li>
                  <button
                    className={`nav-tab ${activeTab === "chat" ? "active" : ""}`}
                    onClick={() => setActiveTab("chat")}
                  >
                    Chat
                  </button>
                </li>
                <li>
                  <button
                    className={`nav-tab ${activeTab === "appointments" ? "active" : ""}`}
                    onClick={() => setActiveTab("appointments")}
                  >
                    Appointments
                  </button>
                </li>
                <li>
                  <button
                    className={`nav-tab ${activeTab === "complaints" ? "active" : ""}`}
                    onClick={() => setActiveTab("complaints")}
                  >
                    Complaints
                  </button>
                </li>
              </ul>
            </nav>

            {/* Logged in student info */}
            <p className="text-sm text-gray-300">
              Logged in as:{" "}
              <span className="font-semibold text-indigo-400">
                {user.studentId}
              </span>
            </p>

            {/* Logout Button */}
            <button
              onClick={handleLogout}
              className="bg-red-600 hover:bg-red-500 px-4 py-2 rounded-lg font-medium text-white"
            >
              Logout
            </button>
          </div>
        )}
      </div>
    </header>
  );
};

export default Header;
