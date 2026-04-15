import React, { useEffect, useState, useContext } from "react";
import { Building } from "lucide-react";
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
    <div className="min-h-screen bg-slate-950 text-white">
      <div className="mx-auto max-w-6xl px-6 py-12 sm:px-8 lg:px-12">
        <div className="grid gap-10 lg:grid-cols-[1.2fr_1fr] items-center">
          <div className="space-y-6">
            <div className="inline-flex items-center gap-3 rounded-full border border-slate-800 bg-slate-900/80 px-4 py-2 text-sm text-slate-200">
              <Building className="h-4 w-4 text-pink-300" />
              Hostel Portal
            </div>
            <div>
              <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight text-white">
                Hostel management for campus housing.
              </h1>
              <p className="mt-5 max-w-2xl text-base sm:text-lg text-slate-300 leading-8">
                Sign in with your assigned hostel account to manage complaints, review updates, and coordinate support.
              </p>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="rounded-3xl border border-slate-800 bg-slate-900/80 p-5">
                <p className="text-sm uppercase tracking-[0.28em] text-slate-400">Hostel control</p>
                <p className="mt-3 text-lg font-semibold text-white">Track accommodation issues and respond faster.</p>
              </div>
              <div className="rounded-3xl border border-slate-800 bg-slate-900/80 p-5">
                <p className="text-sm uppercase tracking-[0.28em] text-slate-400">Secure access</p>
                <p className="mt-3 text-lg font-semibold text-white">Login with your hostel credentials in a secure portal.</p>
              </div>
            </div>
          </div>

          <div className="rounded-[2rem] border border-slate-800 bg-slate-900/90 p-8 shadow-xl shadow-black/20">
            <div className="mb-6 flex items-center justify-between gap-4">
              <div>
                <h2 className="text-3xl font-semibold text-white">Hostel manager login</h2>
                <p className="mt-2 text-sm text-slate-400">
                  Pick your hostel and enter your password to continue.
                </p>
              </div>
              <BackButton label="Back" />
            </div>

            {error && <p className="mb-6 rounded-2xl bg-rose-600/20 px-4 py-3 text-sm text-rose-200">{error}</p>}

            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label className="block text-sm font-medium text-slate-300">Hostel account</label>
                <select
                  value={selectedHostel}
                  onChange={(e) => setSelectedHostel(e.target.value)}
                  className="mt-2 w-full rounded-3xl border border-slate-800 bg-slate-950/70 px-4 py-3 text-white outline-none transition focus:border-indigo-400 focus:ring-2 focus:ring-indigo-400/20"
                >
                  {hostels.map((hostel) => (
                    <option key={hostel.id} value={hostel.id}>
                      {hostel.hostel_name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-300">Password</label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="mt-2 w-full rounded-3xl border border-slate-800 bg-slate-950/70 px-4 py-3 text-white outline-none transition focus:border-indigo-400 focus:ring-2 focus:ring-indigo-400/20"
                  placeholder="Enter password"
                  required
                />
              </div>
              <Button type="submit" variant="primary" size="lg" className="w-full" disabled={loading || hostels.length === 0}>
                {loading ? "Logging in..." : "Sign in"}
              </Button>
            </form>

            <div className="mt-8 text-center">
              <Button variant="secondary" size="md" className="w-full" onClick={() => navigate("/")}>Back to portal home</Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default HostelLogin;
