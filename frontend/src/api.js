import axios from "axios";

const api = axios.create({ baseURL: "http://127.0.0.1:8000/api" });

// Send the login token with every request
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Turn backend errors into readable text
export const errorText = (err) => {
  const d = err.response?.data?.detail;
  if (typeof d === "string") return d;
  if (Array.isArray(d)) return d.map((x) => x.msg).join(", ");
  return err.response
    ? "Something went wrong"
    : "Cannot reach the server. Is the backend running?";
};

export default api;