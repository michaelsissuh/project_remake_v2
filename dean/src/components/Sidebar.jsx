import React from "react";
import { useNavigate } from "react-router-dom";
import {
  MessageCircle,
  Calendar,
  AlertCircle,
  Home as HomeIcon,
  ClipboardList,
  AlertTriangle,
  Building,
} from "lucide-react";

const Sidebar = ({ role = "student" }) => {
  const navigate = useNavigate();

  const studentItems = [
    { key: "dashboard", label: "Dashboard", icon: <HomeIcon size={18} />, to: "/student/home" },
    { key: "chat", label: "Chat", icon: <MessageCircle size={18} />, to: "/student/chat" },
    { key: "appointments", label: "Appointments", icon: <Calendar size={18} />, to: "/student/appointments" },
    { key: "complaints", label: "Complaints", icon: <AlertCircle size={18} />, to: "/student/complaints" },
  ];

  const adminItems = [
    { key: "dashboard", label: "Dashboard", icon: <HomeIcon size={18} />, to: "/admin/dashboard" },
    { key: "manage-appointments", label: "Manage Appointments", icon: <ClipboardList size={18} />, to: "/admin/manage-appointments" },
    { key: "manage-visitor-bookings", label: "Visitor Bookings", icon: <ClipboardList size={18} />, to: "/admin/manage-visitor-bookings" },
    { key: "manage-complaints", label: "Manage Complaints", icon: <AlertTriangle size={18} />, to: "/admin/manage-complaints" },
    { key: "manage-hostel-complaints", label: "Hostel Complaints", icon: <AlertCircle size={18} />, to: "/admin/manage-hostel-complaints" },
    { key: "manage-suggestions", label: "Suggestions", icon: <MessageCircle size={18} />, to: "/admin/manage-suggestions" },
    { key: "manage-hostels", label: "Manage Hostels", icon: <Building size={18} />, to: "/admin/manage-hostels" },
  ];

  const items = role === "admin" ? adminItems : studentItems;

  return (
    // Position below the header (top-16 == 4rem) and keep a lower z so it doesn't cover the header
  <div className="sidebar absolute left-0 top-16 bottom-0 z-10">
      <div
        className="h-full flex flex-col items-start bg-gray-800 text-white rounded-r-lg
          w-12 hover:w-56 transition-all duration-200 overflow-hidden shadow-lg"
        title="Open navigation"
      >
        {/* optional brand/icon area */}
        <div className="w-full flex items-center justify-center h-16 border-b border-gray-700 px-2">
          <img
            src="/cu.jpeg"
            alt="CU"
            className="w-8 h-8 rounded-full object-cover"
          />
        </div>

        <nav className="mt-4 w-full">
          <ul>
            {items.map((it) => (
              <li key={it.key} className="w-full">
                <button
                  onClick={() => navigate(it.to)}
                  className="flex items-center gap-3 px-3 py-3 w-full hover:bg-rose-100 transition text-left"
                >
                  <span className="flex-shrink-0 text-red-700">{it.icon}</span>
                  <span className="whitespace-nowrap overflow-hidden text-ellipsis max-w-full text-red-900">
                    {it.label}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </nav>

        <div className="mt-auto w-full border-t border-gray-700">
          {/* <p className="px-3 py-2 text-xs text-gray-400">Hover to expand</p> */}
        </div>
      </div>
    </div>
  );
};

export default Sidebar;
