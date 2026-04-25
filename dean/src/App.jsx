import React from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import PrivateRoute from "./components/PrivateRoute";


// Pages
import Landing from "./pages/Landing";

// Student pages
import StudentLogin from "./pages/student/StudentLogin";
import ForgotPassword from "./pages/student/ForgotPassword";
import Home from "./pages/student/Home";
import ChatWithDean from "./pages/student/ChatWithDean";
import Appointments from "./pages/student/Appointments";
import Complaints from "./pages/student/Complaints";

// Admin pages
import AdminLogin from "./pages/admin/AdminLogin";
import AdminDashboard from "./pages/admin/AdminDashboard";
import ManageAppointments from "./pages/admin/ManageAppointments";
import ManageComplaints from "./pages/admin/ManageComplaints";
import ManageSuggestions from "./pages/admin/ManageSuggestions";
import ManageHostels from "./pages/admin/ManageHostels";
import ManageHostelComplaints from "./pages/admin/ManageHostelComplaints";
import ManageVisitorBookings from "./pages/admin/ManageVisitorBookings";

// Visitor / Hostel pages
import VisitorLogin from "./pages/visitor/VisitorLogin";
import VisitorForgotPassword from "./pages/visitor/ForgotPassword";
import VisitorDashboard from "./pages/visitor/VisitorDashboard";
import HostelLogin from "./pages/hostel/HostelLogin";
import HostelDashboard from "./pages/hostel/HostelDashboard";

function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          {/* Public Routes */}
          <Route path="/" element={<Landing />} />
          <Route path="/student/login" element={<StudentLogin />} />
          <Route path="/student/forgot-password" element={<ForgotPassword />} />
          <Route path="/admin/login" element={<AdminLogin />} />
          <Route path="/visitor/login" element={<VisitorLogin />} />
          <Route path="/visitor/forgot-password" element={<VisitorForgotPassword />} />
          <Route
            path="/visitor/dashboard"
            element={
              <PrivateRoute role="visitor">
                <VisitorDashboard />
              </PrivateRoute>
            }
          />
          <Route path="/hostel/login" element={<HostelLogin />} />

          {/* Student Protected Routes */}
          <Route
            path="/student/home"
            element={
              <PrivateRoute role="student">
                <Home />
              </PrivateRoute>
            }
          />
          <Route
            path="/student/chat"
            element={
              <PrivateRoute role="student">
                <ChatWithDean />
              </PrivateRoute>
            }
          />
          <Route
            path="/student/appointments"
            element={
              <PrivateRoute role="student">
                <Appointments />
              </PrivateRoute>
            }
          />
          <Route
            path="/student/complaints"
            element={
              <PrivateRoute role="student">
                <Complaints />
              </PrivateRoute>
            }
          />

          {/* Admin Protected Routes */}
          <Route
            path="/admin/dashboard"
            element={
              <PrivateRoute role="admin">
                <AdminDashboard />
              </PrivateRoute>
            }
          />
          <Route
            path="/admin/manage-appointments"
            element={
              <PrivateRoute role="admin">
                <ManageAppointments />
              </PrivateRoute>
            }
          />
          <Route
            path="/admin/manage-visitor-bookings"
            element={
              <PrivateRoute role="admin">
                <ManageVisitorBookings />
              </PrivateRoute>
            }
          />
          <Route
            path="/admin/manage-complaints"
            element={
              <PrivateRoute role="admin">
                <ManageComplaints />
              </PrivateRoute>
            }
          />
          <Route
            path="/admin/manage-suggestions"
            element={
              <PrivateRoute role="admin">
                <ManageSuggestions />
              </PrivateRoute>
            }
          />
          <Route
            path="/admin/manage-hostels"
            element={
              <PrivateRoute role="admin">
                <ManageHostels />
              </PrivateRoute>
            }
          />
          <Route
            path="/admin/manage-hostel-complaints"
            element={
              <PrivateRoute role="admin">
                <ManageHostelComplaints />
              </PrivateRoute>
            }
          />
          <Route
            path="/hostel/dashboard"
            element={
              <PrivateRoute role="hostel">
                <HostelDashboard />
              </PrivateRoute>
            }
          />
        </Routes>
      </Router>
    </AuthProvider>
  );
}

export default App;
