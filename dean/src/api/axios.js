import axios from "axios";

// If VITE_API_URL is set (direct backend access), use it. Otherwise use relative '/api'
const baseURL = import.meta.env.VITE_API_URL || "";

const api = axios.create({
  baseURL: baseURL ? `${baseURL}/api` : "/api",
  withCredentials: true, // send & receive cookies
});

export default api;
