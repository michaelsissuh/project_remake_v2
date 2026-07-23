import React, { createContext, useEffect, useState } from "react";
import api from "../api/axios";

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [chatMessages, setChatMessages] = useState([]);

  useEffect(() => {
    let mounted = true;

    const fetchCurrentUser = async () => {
      try {
        const res = await api.get("/auth/me");
        if (mounted) {
          setUser(res.data);
        }
      } catch (err) {
        // 401 is expected when user is not authenticated
        if (err.response?.status !== 401) {
          console.error("Error fetching current user:", err);
        }
        if (mounted) {
          setUser(null);
        }
      } finally {
        if (mounted) {
          setLoading(false);
        }
      }
    };

    fetchCurrentUser();

    return () => {
      mounted = false;
    };
  }, []);

  const login = (role, data) => {
    setUser({ role, ...data });
    setLoading(false);
  };

  const logout = async () => {
    try {
      await api.post("/auth/logout");
    } catch (err) {
      console.warn("Logout request failed:", err);
    }
    setUser(null);
    setChatMessages([]);
    setLoading(false);
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, logout, chatMessages, setChatMessages }}>
      {children}
    </AuthContext.Provider>
  );
};
