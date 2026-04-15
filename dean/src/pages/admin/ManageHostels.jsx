import React, { useState, useEffect, useContext } from "react";
import { useNavigate } from "react-router-dom";
import { LogOut, Home as HomeIcon, Plus, Trash2, Edit3 } from "lucide-react";
import { AuthContext } from "../../context/AuthContext";
import api from "../../api/axios";
import Sidebar from "../../components/Sidebar";
import NotificationBar from "../../components/NotificationBar";
import Button from "../../components/Button";

const ManageHostels = () => {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();
  const [hostels, setHostels] = useState([]);
  const [formData, setFormData] = useState({ hostelName: "", password: "" });
  const [editId, setEditId] = useState(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const buildPassword = () => Math.random().toString(36).slice(-10);

  const generatePassword = () => {
    setFormData((prev) => ({ ...prev, password: buildPassword() }));
  };

  const fetchHostels = async () => {
    try {
      const res = await api.get("/hostels");
      setHostels(res.data);
    } catch (err) {
      console.error("Error fetching hostels:", err);
      setError(err.response?.data?.message || "Unable to load hostels");
    }
  };

  useEffect(() => {
    fetchHostels();
  }, []);

  const resetForm = () => {
    setFormData({ hostelName: "", password: "" });
    setEditId(null);
    setError("");
    setSuccess("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (!formData.hostelName.trim()) {
      setError("Hostel name is required.");
      return;
    }

    try {
      if (editId) {
        await api.put(`/hostels/${editId}`, {
          hostelName: formData.hostelName,
          password: formData.password || undefined,
        });
        setSuccess("Hostel updated successfully.");
      } else {
        const res = await api.post("/hostels", {
          hostelName: formData.hostelName,
          password: formData.password || undefined,
        });
        setSuccess(`Hostel created. Password: ${res.data.password}`);
      }
      fetchHostels();
      resetForm();
    } catch (err) {
      console.error("Hostel submit error:", err);
      setError(err.response?.data?.message || "Unable to save hostel.");
    }
  };

  const handleEdit = (hostel) => {
    setEditId(hostel.id);
    setFormData({ hostelName: hostel.hostel_name, password: "" });
    setError("");
    setSuccess("");
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this hostel account? This will fail if there are unresolved hostel complaints.")) return;
    try {
      await api.delete(`/hostels/${id}`);
      setSuccess("Hostel deleted successfully.");
      fetchHostels();
    } catch (err) {
      console.error("Error deleting hostel:", err);
      setError(err.response?.data?.message || "Unable to delete hostel.");
    }
  };

  return (
    <div className="relative min-h-screen bg-slate-950 text-white flex flex-col">
      <Sidebar role="admin" />

      <header className="bg-gray-800 p-4 flex justify-between items-center z-20">
        <div>
          <h1 className="text-xl font-bold text-indigo-400">Manage Hostels</h1>
          <p className="text-gray-400">Create and maintain hostel manager accounts.</p>
        </div>
        <div className="flex items-center gap-4">
          <NotificationBar placement="header" />
          <span className="text-gray-300">Logged in as: {user?.username}</span>
          <button
            onClick={() => {
              logout();
              navigate("/");
            }}
            className="flex items-center gap-2 bg-red-600 px-4 py-2 rounded-lg hover:bg-red-500 transition"
          >
            <LogOut size={18} /> Logout
          </button>
        </div>
      </header>

      <main className="page-main flex-1 app-container space-y-8 py-8">
        <div className="grid gap-8 lg:grid-cols-[1.2fr_1fr]">
          <section className="card">
            <div className="mb-4 flex items-center justify-between gap-4">
              <div>
                <h2 className="text-lg font-semibold text-white">Create or Edit Hostel</h2>
                <p className="text-gray-400">Set hostel credentials and manage passwords.</p>
              </div>
              <div className="inline-flex items-center gap-2 text-gray-300">
                <Plus size={18} /> {editId ? "Edit mode" : "New hostel"}
              </div>
            </div>
            {success && <p className="text-green-400 mb-4">{success}</p>}
            {error && <p className="text-red-400 mb-4">{error}</p>}
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-gray-300 mb-2">Hostel Name</label>
                <input
                  value={formData.hostelName}
                  onChange={(e) => setFormData((prev) => ({ ...prev, hostelName: e.target.value }))}
                  className="form-input w-full rounded-lg px-4 py-3 bg-gray-900 border border-gray-700 text-white"
                  placeholder="e.g. Star Hostel"
                  required
                />
              </div>
              <div>
                <label className="block text-gray-300 mb-2">Password</label>
                <div className="flex gap-2 items-center mb-2">
                  <input
                    type="text"
                    value={formData.password}
                    onChange={(e) => setFormData((prev) => ({ ...prev, password: e.target.value }))}
                    className="form-input flex-1 rounded-lg px-4 py-3 bg-gray-900 border border-gray-700 text-white"
                    placeholder={
                      editId
                        ? "Leave blank to keep current password or enter a new one"
                        : "Leave blank to auto-generate a secure password"
                    }
                  />
                  <Button type="button" variant="secondary" size="sm" onClick={generatePassword}>
                    Generate
                  </Button>
                </div>
                <p className="text-sm text-gray-400">
                  {editId
                    ? "Leave blank to keep the current password."
                    : "Leave the field blank and the system will generate a password automatically."}
                </p>
              </div>
              <div className="flex flex-wrap gap-3">
                <Button type="submit" variant="primary" size="md">
                  {editId ? "Update Hostel" : "Create Hostel"}
                </Button>
                <Button type="button" variant="secondary" size="md" onClick={resetForm}>
                  Reset
                </Button>
              </div>
            </form>
          </section>

          <section className="card">
            <div className="mb-4 flex items-center justify-between gap-4">
              <div>
                <h2 className="text-lg font-semibold text-white">Existing Hostels</h2>
                <p className="text-gray-400">Hostel accounts created for login and complaint tracking.</p>
              </div>
            </div>
            {hostels.length === 0 ? (
              <p className="text-gray-400">No hostel accounts yet.</p>
            ) : (
              <ul className="space-y-4">
                {hostels.map((hostel) => (
                  <li key={hostel.id} className="bg-gray-800 p-4 rounded-3xl border border-gray-700">
                    <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                      <div>
                        <p className="font-semibold text-white">{hostel.hostel_name}</p>
                        <p className="text-gray-400 text-sm">ID: {hostel.id}</p>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        <Button variant="secondary" size="sm" onClick={() => handleEdit(hostel)}>
                          <Edit3 size={16} /> Edit
                        </Button>
                        <Button variant="danger" size="sm" onClick={() => handleDelete(hostel.id)}>
                          <Trash2 size={16} /> Delete
                        </Button>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      </main>
    </div>
  );
};

export default ManageHostels;
