import React, { useEffect, useState, useContext } from "react";
import { useNavigate } from "react-router-dom";
import BackButton from "../../components/BackButton";
import api from "../../api/axios";
import { AuthContext } from "../../context/AuthContext";
import Button from "../../components/Button";

const HostelLogin = () => {
  const { login } = useContext(AuthContext);
  const navigate = useNavigate();
  const [hostels, setHostels] = useState([]);
  const [selectedHostel, setSelectedHostel] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetchHostels = async () => {
      try {
        const res = await api.get("/hostels");
        setHostels(res.data);
        if (res.data.length > 0) {
          setSelectedHostel(res.data[0].id);
        }
      } catch (err) {
        console.error("Error loading hostel list:", err);
        setError(err.response?.data?.message || "Unable to load hostels.");
      }
    };
    fetchHostels();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    if (!selectedHostel) {
      setError("Select a hostel account first.");
      return;
    }
    setLoading(true);

    try {
      const res = await api.post("/auth/hostel/login", {
        hostelId: selectedHostel,
        password,
      });
      login("hostel", { hostelName: res.data.hostelName, id: res.data.hostelId });
      navigate("/hostel/dashboard");
    } catch (err) {
      console.error("Hostel login failed:", err);
      setError(err.response?.data?.message || "Login failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-900 flex items-center justify-center p-4">
      <div className="bg-gray-800 rounded-3xl shadow-2xl p-10 w-full max-w-3xl">
        <div className="mb-6">
          <BackButton label="Back to previous page" />
        </div>
        <div className="text-center mb-8">
          <h1 className="text-3xl md:text-4xl font-bold text-indigo-300 mb-4">
            Hostel Manager Login
          </h1>
          <p className="text-gray-300 text-base md:text-lg max-w-2xl mx-auto">
            Select your hostel account and authenticate with your password to submit and track complaints.
          </p>
        </div>

        <div className="grid gap-8 md:grid-cols-2 mb-8">
          <div className="bg-gray-900 border border-gray-700 p-6 rounded-3xl shadow-lg">
            <h2 className="text-xl font-semibold text-white mb-3">Quick Access</h2>
            <p className="text-gray-400 leading-relaxed">
              Login with the hostel account created by the dean office. No separate registration is required.
            </p>
          </div>
          <div className="bg-gray-900 border border-gray-700 p-6 rounded-3xl shadow-lg">
            <h2 className="text-xl font-semibold text-white mb-3">Why use this portal?</h2>
            <p className="text-gray-400 leading-relaxed">
              Submit accommodation complaints, monitor status updates, and see dean responses in one place.
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          {error && <p className="text-red-400 text-center">{error}</p>}
          <div>
            <label className="block text-gray-300 mb-2">Hostel Name</label>
            <select
              value={selectedHostel}
              onChange={(e) => setSelectedHostel(e.target.value)}
              className="form-input w-full rounded-3xl border border-gray-700 bg-gray-900 px-4 py-3 text-white"
            >
              {hostels.map((hostel) => (
                <option key={hostel.id} value={hostel.id}>
                  {hostel.hostel_name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-gray-300 mb-2">Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="form-input w-full rounded-3xl border border-gray-700 bg-gray-900 px-4 py-3 text-white"
              placeholder="Enter password"
              required
            />
          </div>
          <Button type="submit" variant="primary" size="lg" className="w-full" disabled={loading || hostels.length === 0}>
            {loading ? "Logging in..." : "Sign in"}
          </Button>
        </form>

        <div className="mt-10 text-center">
          <Button variant="secondary" size="md" className="w-full" onClick={() => navigate("/")}>Back to portal home</Button>
        </div>
      </div>
    </div>
  );
};

export default HostelLogin;
